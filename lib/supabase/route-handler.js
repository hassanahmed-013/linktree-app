import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';

/**
 * Create a Supabase client for Route Handlers that writes auth cookies onto `response`.
 */
export function createRouteHandlerClient(request, response) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error('Missing Supabase environment variables');
  }

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });
}

export function copySupabaseCookies(from, to) {
  from.cookies.getAll().forEach((cookie) => {
    to.cookies.set(cookie);
  });
}
