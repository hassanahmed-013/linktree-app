'use server';

import { createClient } from '../../utils/supabase/server';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';

/**
 * Server Action to login with email and password.
 * The server-side client handles token validation and cookie storage.
 */
export async function loginAction(email, password) {
  const supabase = createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: error.message };
  }

  return { success: true, user: data.user };
}

/**
 * Server Action to logout.
 * Revokes session tokens on the database and clears the cookies.
 */
export async function logoutAction() {
  const supabase = createClient();
  await supabase.auth.signOut();

  // Clear cookie jars explicitly
  const cookieStore = cookies();
  cookieStore.getAll().forEach((cookie) => {
    if (cookie.name.startsWith('sb-')) {
      cookieStore.set(cookie.name, '', { maxAge: -1, path: '/' });
    }
  });

  redirect('/');
}
