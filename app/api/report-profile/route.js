import { NextResponse } from 'next/server';
import { createClient } from '../../../lib/supabase/server';
import { parseJsonBody } from '../../../lib/api/validate-request';
import { apiError, rateLimitResponse } from '../../../lib/api/error-response';
import { checkRateLimit, rateLimitKey } from '../../../lib/security/rate-limit';
import { reportProfileSchema } from '../../../lib/validation/schemas';
import { submitProfileReport } from '../../../services/report.service';

const RATE_LIMIT = { limit: 5, windowMs: 60_000 };

export async function POST(request) {
  try {
    const rl = checkRateLimit(rateLimitKey(request, 'report-profile'), RATE_LIMIT);
    if (!rl.allowed) return rateLimitResponse(rl.retryAfterMs);

    const parsed = await parseJsonBody(request, reportProfileSchema);
    if (parsed.error) return parsed.error;

    const supabase = createClient();
    const result = await submitProfileReport(supabase, parsed.data);

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    return NextResponse.json({ success: true });
  } catch {
    return apiError('Internal Server Error', 500);
  }
}
