import { filterUserFacingTemplates } from './builtin-template-names';
import { TABLES } from './database/tables';
import { themeRowToLegacy } from './database/theme-mapper';

/** Maps legacy built-in theme keys to platform_templates names. */
export const LEGACY_THEME_MAP = {
  default: 'Minimalist Pearl',
  midnight: 'Midnight Velvet',
  sunset: 'Amber Sunset',
  forest: 'Emerald Forest',
  ocean: 'Ocean Sapphire',
  glassmorphism: 'Frosted Glass',
  neon: 'Neon Pulse',
};

/**
 * Normalize profiles.theme — legacy keys become admin template names.
 * Custom JSON themes return null (handled separately).
 */
export function resolveStoredThemeName(themeStr) {
  if (!themeStr || typeof themeStr !== 'string') return null;
  const trimmed = themeStr.trim();
  if (trimmed.startsWith('{')) return null;
  return LEGACY_THEME_MAP[trimmed] || trimmed;
}

export function isPremiumTemplate(tpl) {
  return tpl?.is_premium === true || tpl?.type === 'premium';
}

/** Derive button colors from explicit template fields or text contrast. */
export function deriveButtonColors(tpl) {
  if (tpl?.button_color && tpl?.button_text_color) {
    return { button: tpl.button_color, buttonText: tpl.button_text_color };
  }

  const text = tpl?.text_color || '#111111';
  if (text === '#111111' || text === '#000000') {
    return { button: '#000000', buttonText: '#ffffff' };
  }
  if (text === '#f1f5f9' || text === '#ffffff') {
    return { button: '#ffffff', buttonText: '#0f172a' };
  }
  return { button: '#7c3aed', buttonText: '#ffffff' };
}

/** Build phone-preview props from a platform_templates row. */
export function templateToPreview(tpl, overrides = {}) {
  const { button, buttonText } = deriveButtonColors(tpl);
  const name = tpl?.name || 'Template';

  return {
    id: tpl.id,
    themeKey: name,
    name,
    displayName: overrides.displayName || 'Your Name',
    bio: overrides.bio || tpl.description || 'Your bio appears here',
    bg: tpl.background_css,
    text: tpl.text_color,
    button,
    buttonText,
    avatar: button,
    button_class: tpl.button_class || 'rounded-full',
    isGlass: tpl.is_glass === true,
    isNeon: tpl.is_neon === true,
    isPremium: isPremiumTemplate(tpl),
    links: overrides.links || ['My Website', 'Latest Video', 'Shop'],
  };
}

/** Selector grid item for dashboard theme picker. */
export function templateToSelectorItem(tpl) {
  const { button } = deriveButtonColors(tpl);
  return {
    key: tpl.name,
    bg: tpl.background_css,
    button,
    text: tpl.text_color,
    isPremium: isPremiumTemplate(tpl),
  };
}

/** Gallery card for /templates page. */
export function templateToGalleryPreset(tpl) {
  const preview = templateToPreview(tpl);
  const tagline =
    tpl.description ||
    (isPremiumTemplate(tpl) ? 'Premium theme • Curated by admin' : 'Free theme • Curated by admin');

  return {
    key: tpl.name,
    name: tpl.name,
    tagline,
    isPremium: isPremiumTemplate(tpl),
    preview,
  };
}

/** Supabase query shape for public-facing theme lists. */
export function publicTemplatesQuery(supabase) {
  return supabase
    .from(TABLES.themes)
    .select('*')
    .eq('is_enabled', true)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
}

export async function loadPublicTemplates(supabase) {
  const { data, error } = await publicTemplatesQuery(supabase);
  if (error) {
    console.error('Failed to load themes:', error);
    return [];
  }
  return filterUserFacingTemplates((data || []).map(themeRowToLegacy));
}
