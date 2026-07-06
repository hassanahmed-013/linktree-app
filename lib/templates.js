import { resolveStoredThemeName } from './platform-templates';
import { TABLES } from './database/tables';

export const PREMIUM_UPGRADE_MESSAGE =
  'This template is premium. Upgrade your account to unlock premium themes.';

export const PREMIUM_UPGRADE_PATH = '/pricing';

/** Map is_premium boolean to template type label. */
export function getTemplateType(isPremium) {
  return isPremium ? 'premium' : 'free';
}

/** Client-safe premium check using loaded platform_templates. */
export function isThemePremiumSync(themeKey, platformTemplates = []) {
  const resolved = resolveStoredThemeName(themeKey) || themeKey;
  if (!resolved || resolved === 'custom') return false;
  if (typeof resolved === 'string' && resolved.trim().startsWith('{')) return false;

  const tpl = platformTemplates.find((t) => t.name === resolved);
  return tpl?.is_premium === true || tpl?.type === 'premium';
}

/** Server-side premium check against the database. */
export async function isPremiumTheme(supabase, themeKey) {
  const resolved = resolveStoredThemeName(themeKey) || themeKey;
  if (!resolved) return false;
  if (typeof resolved === 'string' && resolved.trim().startsWith('{')) return false;

  const { data } = await supabase
    .from(TABLES.themes)
    .select('premium, is_enabled')
    .eq('name', resolved)
    .eq('is_enabled', true)
    .maybeSingle();

  return data?.premium === true;
}

/**
 * Validate whether a user may activate a theme.
 * Returns { allowed, message?, code? }
 */
export async function validateThemeActivation(supabase, userId, themeKey) {
  const requiresPremium = await isPremiumTheme(supabase, themeKey);
  if (!requiresPremium) {
    return { allowed: true };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('is_premium')
    .eq('id', userId)
    .maybeSingle();

  if (profile?.is_premium) {
    return { allowed: true };
  }

  return {
    allowed: false,
    message: PREMIUM_UPGRADE_MESSAGE,
    code: 'PREMIUM_REQUIRED',
  };
}
