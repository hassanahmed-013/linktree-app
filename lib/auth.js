import { redirect } from 'next/navigation';
import { createClient } from './supabase/server';

/** Server-side session helper — use in page.js Server Components */
export async function getSessionUser() {
  try {
    const supabase = createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    return {
      user: user && !error ? user : null,
      supabase,
      isLoggedIn: !!user && !error,
    };
  } catch (err) {
    console.error('[auth] Supabase unreachable:', err?.cause?.code || err?.message || err);
    return {
      user: null,
      supabase: null,
      isLoggedIn: false,
      offline: true,
    };
  }
}

/** Redirect to login if unauthenticated. Returns the user when logged in. */
export async function requireAuth(loginPath = '/login') {
  const { user } = await getSessionUser();
  if (!user) {
    redirect(loginPath);
  }
  return user;
}
