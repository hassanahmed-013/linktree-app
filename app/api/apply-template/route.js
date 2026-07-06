import { NextResponse } from 'next/server';
import { createClient } from '../../../lib/supabase/server';
import { validateThemeActivation, PREMIUM_UPGRADE_MESSAGE } from '../../../lib/templates';
import { resolveStoredThemeName } from '../../../lib/platform-templates';
import { parseJsonBody } from '../../../lib/api/validate-request';
import { apiError } from '../../../lib/api/error-response';
import { applyTemplateSchema } from '../../../lib/validation/schemas';

export async function POST(request) {
  try {
    const parsed = await parseJsonBody(request, applyTemplateSchema);
    if (parsed.error) return parsed.error;

    const { theme: rawTheme } = parsed.data;
    const theme = resolveStoredThemeName(rawTheme) || rawTheme;

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const validation = await validateThemeActivation(supabase, user.id, theme);
    if (!validation.allowed) {
      return NextResponse.json(
        {
          error: validation.message || PREMIUM_UPGRADE_MESSAGE,
          code: validation.code || 'PREMIUM_REQUIRED',
        },
        { status: 403 }
      );
    }

    const { error } = await supabase.from('profiles').update({ theme }).eq('id', user.id);

    if (error) {
      const isPremiumError = /premium/i.test(error.message);
      return NextResponse.json(
        {
          error: isPremiumError ? PREMIUM_UPGRADE_MESSAGE : 'Failed to apply template',
          code: isPremiumError ? 'PREMIUM_REQUIRED' : 'UPDATE_FAILED',
        },
        { status: isPremiumError ? 403 : 500 }
      );
    }

    return NextResponse.json({ success: true, theme });
  } catch {
    return apiError('Internal Server Error', 500);
  }
}
