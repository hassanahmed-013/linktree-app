import { NextResponse } from 'next/server';
import { createRouteHandlerClient } from '../../../../lib/supabase/route-handler';
import { parseJsonBody } from '../../../../lib/api/validate-request';
import { apiError } from '../../../../lib/api/error-response';
import { registerSchema } from '../../../../lib/validation/schemas';

export async function POST(request) {
  try {
    const parsed = await parseJsonBody(request, registerSchema);
    if (parsed.error) return parsed.error;

    const { email, password } = parsed.data;

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
    let response = NextResponse.json({ success: true, needsEmailConfirmation: false });

    const supabase = createRouteHandlerClient(request, response);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${siteUrl}/auth/callback?next=/dashboard`,
      },
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    if (data?.session) {
      const redirectResponse = NextResponse.redirect(new URL('/dashboard', request.url));
      response.cookies.getAll().forEach((cookie) => {
        redirectResponse.cookies.set(cookie);
      });
      return redirectResponse;
    }

    if (data?.user) {
      return NextResponse.json({
        success: true,
        needsEmailConfirmation: true,
        message:
          "Account created! Check your email to confirm, then sign in — you'll land on your dashboard.",
      });
    }

    return NextResponse.json(
      { error: 'Registration could not be completed. Please try again.' },
      { status: 400 }
    );
  } catch {
    return apiError('Internal Server Error', 500);
  }
}
