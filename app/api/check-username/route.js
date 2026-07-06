import { NextResponse } from 'next/server';
import { createClient } from '../../../lib/supabase/server';
import { parseSearchParams } from '../../../lib/api/validate-request';
import { apiError, rateLimitResponse } from '../../../lib/api/error-response';
import { checkRateLimit, rateLimitKey } from '../../../lib/security/rate-limit';
import { checkUsernameQuerySchema } from '../../../lib/validation/schemas';

const RATE_LIMIT = { limit: 40, windowMs: 60_000 };

export async function GET(request) {
  try {
    const rl = checkRateLimit(rateLimitKey(request, 'check-username'), RATE_LIMIT);
    if (!rl.allowed) return rateLimitResponse(rl.retryAfterMs);

    const url = new URL(request.url);
    const parsed = parseSearchParams(url, checkUsernameQuerySchema);
    if (parsed.error) return parsed.error;

    const { username } = parsed.data;

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data: existing, error } = await supabase
      .from('profiles')
      .select('id')
      .eq('username', username)
      .maybeSingle();

    if (error) {
      return apiError('Failed to check username', 500);
    }

    if (!existing) {
      return NextResponse.json({ available: true });
    }

    if (user && existing.id === user.id) {
      return NextResponse.json({ available: true, ownUsername: true });
    }

    return NextResponse.json({ available: false });
  } catch {
    return apiError('Internal Server Error', 500);
  }
}
