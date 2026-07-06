'use server';

import { createClient } from '../lib/supabase/server';
import { reportProfileSchema } from '../lib/validation/schemas';
import { submitProfileReport } from '../services/report.service';

/**
 * Server action: submit a profile abuse report with Zod validation.
 */
export async function submitReportAction(input) {
  const parsed = reportProfileSchema.safeParse(input);
  if (!parsed.success) {
    const message = Object.values(parsed.error.flatten().fieldErrors).flat()[0] || 'Validation failed';
    return { ok: false, error: message };
  }

  const supabase = createClient();
  return submitProfileReport(supabase, parsed.data);
}
