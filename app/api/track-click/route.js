import { NextResponse } from 'next/server';
import { createClient } from '../../../lib/supabase/server';
import { createServiceClient } from '../../../lib/supabase/service';
import { recordLinkClick } from '../../../services/analytics-tracking.service';
import { parseJsonBody } from '../../../lib/api/validate-request';
import { apiError, rateLimitResponse } from '../../../lib/api/error-response';
import { checkRateLimit, rateLimitKey } from '../../../lib/security/rate-limit';
import { trackClickSchema } from '../../../lib/validation/schemas';

const RATE_LIMIT = { limit: 60, windowMs: 60_000 };

export async function POST(request) {
  try {
    const rl = checkRateLimit(rateLimitKey(request, 'track-click'), RATE_LIMIT);
    if (!rl.allowed) return rateLimitResponse(rl.retryAfterMs);

    const parsed = await parseJsonBody(request, trackClickSchema);
    if (parsed.error) return parsed.error;

    const { linkId, fingerprint, referrer } = parsed.data;

    const supabase = createClient();
    const writeClient = createServiceClient();
    if (!writeClient) {
      return apiError('Analytics service is not configured', 503);
    }

    const { data: link, error: linkError } = await supabase
      .from('links')
      .select(`
        id,
        is_active,
        profiles (
          username
        )
      `)
      .eq('id', linkId)
      .maybeSingle();

    if (linkError) {
      return apiError('Failed to load link', 500);
    }

    if (!link) {
      return NextResponse.json({ error: 'Link not found' }, { status: 404 });
    }

    if (!link.is_active) {
      return NextResponse.json({ error: 'Link is not active' }, { status: 403 });
    }

    const username = link.profiles?.username;
    if (!username) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    const result = await recordLinkClick(writeClient, {
      headers: request.headers,
      linkId,
      username,
      fingerprint,
      referrer,
    });

    return NextResponse.json({
      success: true,
      counted: result.counted,
      isUnique: result.isUnique ?? false,
    });
  } catch {
    return apiError('Internal Server Error', 500);
  }
}
