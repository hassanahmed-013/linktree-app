import { sanitizeText } from '../lib/security/sanitize';

/**
 * Submit a profile abuse report (used by API route).
 */
export async function submitProfileReport(supabase, { reported_username, reason, details }) {
  const { data: profile } = await supabase
    .from('profiles')
    .select('username')
    .eq('username', reported_username)
    .maybeSingle();

  if (!profile) {
    return { ok: false, status: 404, error: 'Profile not found' };
  }

  const { error } = await supabase.from('profile_reports').insert({
    reported_username,
    reason,
    details: sanitizeText(details, 2000),
    status: 'pending',
  });

  if (error) {
    return { ok: false, status: 500, error: 'Failed to submit report' };
  }

  return { ok: true };
}
