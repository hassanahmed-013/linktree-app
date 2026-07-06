import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '../../../lib/supabase/server';
import { createServiceClient } from '../../../lib/supabase/service';
import { recordProfileView } from '../../../services/analytics-tracking.service';
import { VISITOR_DEDUP_HOURS } from '../../../lib/analytics';
import { parseJsonBody } from '../../../lib/api/validate-request';
import { apiError, rateLimitResponse } from '../../../lib/api/error-response';
import { checkRateLimit, rateLimitKey } from '../../../lib/security/rate-limit';
import { trackViewSchema } from '../../../lib/validation/schemas';

const RATE_LIMIT = { limit: 30, windowMs: 60_000 };

export async function POST(request) {
  try {
    const rl = checkRateLimit(rateLimitKey(request, 'track-view'), RATE_LIMIT);
    if (!rl.allowed) return rateLimitResponse(rl.retryAfterMs);

    const parsed = await parseJsonBody(request, trackViewSchema);
    if (parsed.error) return parsed.error;

    const { username, fingerprint, visitorId } = parsed.data;

    const supabase = createClient();
    const writeClient = createServiceClient();
    if (!writeClient) {
      return apiError('Analytics service is not configured', 503);
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, username, status')
      .eq('username', username)
      .maybeSingle();

    if (profileError) {
      return apiError('Failed to load profile', 500);
    }

    if (!profile || profile.status === 'shadow_banned') {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    if (profile.status !== 'active') {
      return NextResponse.json({ success: true, counted: false, reason: 'not_published' });
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const cookieStore = cookies();
    const result = await recordProfileView(writeClient, {
      headers: request.headers,
      username,
      fingerprint,
      visitorId,
      profileId: profile.id,
      viewerUserId: user?.id || null,
      cookieStore,
    });

    const response = NextResponse.json({
      success: true,
      counted: result.counted,
      isUnique: result.isUnique ?? false,
      reason: result.reason || null,
    });

    if (result.setCookie && result.cookieName && result.visitorHash) {
      response.cookies.set(result.cookieName, result.visitorHash, {
        maxAge: VISITOR_DEDUP_HOURS * 60 * 60,
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      });
    }

    return response;
  } catch {
    return apiError('Internal Server Error', 500);
  }
}
