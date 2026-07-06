import { createClient } from '@supabase/supabase-js';

let cached = null;

/**
 * Service-role Supabase client for trusted server writes (e.g. analytics).
 * Bypasses RLS — never expose this key to the browser.
 */
export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    return null;
  }

  if (!cached) {
    cached = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }

  return cached;
}
