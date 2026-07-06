import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { signInAndPersistCookies } from '../../../../lib/supabase/auth';
import { loginSchema } from '../../../../lib/validation/schemas';

function createLoginSupabaseClient() {
  const cookieStore = cookies();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error('Missing Supabase environment variables');
  }

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          cookieStore.set(name, value, options);
        });
      },
    },
  });
}

export async function POST(request) {
  try {
    const contentType = request.headers.get('content-type') || '';
    let raw;

    if (contentType.includes('application/json')) {
      raw = await request.json();
    } else {
      const formData = await request.formData();
      raw = {
        email: formData.get('email'),
        password: formData.get('password'),
      };
    }

    const parsed = loginSchema.safeParse({
      email: raw?.email != null ? String(raw.email) : '',
      password: raw?.password != null ? String(raw.password) : '',
    });

    if (!parsed.success) {
      const url = new URL('/login', request.url);
      url.searchParams.set('error', 'missing_fields');
      return NextResponse.redirect(url);
    }

    const { email, password } = parsed.data;
    const supabase = createLoginSupabaseClient();

    await signInAndPersistCookies(supabase, { email, password });

    return NextResponse.redirect(new URL('/dashboard', request.url));
  } catch (err) {
    const loginUrl = new URL('/login', request.url);

    if (err.message === 'EMAIL_NOT_CONFIRMED') {
      loginUrl.searchParams.set('error', 'email_not_confirmed');
      return NextResponse.redirect(loginUrl);
    }

    loginUrl.searchParams.set('error', 'Login failed');
    return NextResponse.redirect(loginUrl);
  }
}
