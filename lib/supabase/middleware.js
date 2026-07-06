import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';
import { copySupabaseCookies } from './route-handler';
import { withTimeout } from '../timeout';

const AUTH_TIMEOUT_MS = 5000;

export async function updateSession(request) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  let user = null;

  try {
    const { data, error } = await withTimeout(
      supabase.auth.getUser(),
      AUTH_TIMEOUT_MS,
      'Auth check timed out'
    );

    if (error) {
      const hasAuthCookies = request.cookies.getAll().some((c) => c.name.includes('auth-token'));
      if (hasAuthCookies) {
        try {
          await supabase.auth.signOut();
        } catch {
          // ignore
        }
      }
    } else {
      user = data.user;
    }
  } catch {
    user = null;
  }

  const { pathname } = request.nextUrl;

  if ((pathname.startsWith('/dashboard') || pathname.startsWith('/settings')) && !user) {
    const redirectUrl = new URL('/login', request.url);
    redirectUrl.searchParams.set('reason', 'sign_in_required');
    const redirectResponse = NextResponse.redirect(redirectUrl);
    copySupabaseCookies(supabaseResponse, redirectResponse);
    return redirectResponse;
  }

  if (pathname === '/api/upload-avatar' && !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  return supabaseResponse;
}
