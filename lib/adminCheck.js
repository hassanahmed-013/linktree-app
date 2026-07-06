import { redirect } from 'next/navigation';
import { createClient } from './supabase/server';

/**
 * Server-side helper to verify if the currently logged-in user is a super admin.
 * If not authenticated, redirects to login.
 * If authenticated but not a super admin, redirects to the user dashboard.
 */
export async function verifySuperAdmin() {
  const supabase = createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/login?reason=sign_in_required&redirect=/admin-panel');
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role, username, display_name')
    .eq('id', user.id)
    .maybeSingle();

  if (profileError || !profile || profile.role !== 'super_admin') {
    redirect('/dashboard?reason=unauthorized');
  }

  return { supabase, user, profile };
}

/**
 * API-safe super admin check (returns status instead of redirecting).
 */
export async function verifySuperAdminApi() {
  const supabase = createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: 'Unauthorized', status: 401 };
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  if (profileError || !profile || profile.role !== 'super_admin') {
    return { error: 'Forbidden', status: 403 };
  }

  return { supabase, user, profile };
}
