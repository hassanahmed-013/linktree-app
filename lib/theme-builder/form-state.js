import { slugifyName } from '../database/theme-mapper';
import { backgroundConfigFromForm, compileBackground, parseBackground } from './background';

export const BORDER_RADIUS_PRESETS = [
  { label: 'Square', value: 0 },
  { label: 'Soft', value: 8 },
  { label: 'Rounded', value: 12 },
  { label: 'Large', value: 20 },
  { label: 'Pill', value: 999 },
];

export const THEME_STATUS_OPTIONS = [
  { value: 'draft', label: 'Draft' },
  { value: 'published', label: 'Published' },
  { value: 'archived', label: 'Archived' },
];

export function borderRadiusToStorage(px) {
  const n = Number(px);
  if (n >= 999) return '9999px';
  return `${Math.max(0, n)}px`;
}

export function borderRadiusFromStorage(value) {
  if (!value) return 999;
  if (value === 'rounded-none') return 0;
  if (value === 'rounded-xl') return 12;
  if (value === 'rounded-full') return 999;
  if (String(value).endsWith('px')) {
    const n = parseInt(value, 10);
    return n >= 9999 ? 999 : n;
  }
  return 999;
}

export function borderRadiusStyle(value) {
  const storage = borderRadiusToStorage(
    typeof value === 'number' ? value : borderRadiusFromStorage(value)
  );
  return { borderRadius: storage };
}

/** Tailwind class fallback for public profile (legacy) */
export function borderRadiusClass(value) {
  const px = typeof value === 'number' ? value : borderRadiusFromStorage(value);
  if (px <= 0) return 'rounded-none';
  if (px >= 999) return 'rounded-full';
  if (px <= 8) return 'rounded-lg';
  if (px <= 12) return 'rounded-xl';
  return 'rounded-2xl';
}

export function createEmptyThemeForm() {
  return {
    name: '',
    slug: '',
    description: '',
    status: 'draft',
    isPremium: false,
    sortOrder: 0,
    backgroundType: 'solid',
    solid: '#ffffff',
    gradientFrom: '#0f172a',
    gradientTo: '#1e3a8a',
    gradientAngle: 135,
    textColor: '#111111',
    buttonColor: '#000000',
    buttonTextColor: '#ffffff',
    borderRadiusPx: 999,
    isGlass: false,
    isNeon: false,
  };
}

export function themeRowToForm(row) {
  if (!row) return createEmptyThemeForm();
  const bg = parseBackground(row.background_color, row.background_type, row.background_config);
  return {
    name: row.name || '',
    slug: row.slug || slugifyName(row.name),
    description: row.description || '',
    status: row.status || (row.is_enabled === false ? 'draft' : 'published'),
    isPremium: row.premium === true || row.is_premium === true,
    sortOrder: row.sort_order ?? 0,
    backgroundType: bg.type,
    solid: bg.solid,
    gradientFrom: bg.gradientFrom,
    gradientTo: bg.gradientTo,
    gradientAngle: bg.gradientAngle,
    textColor: row.text_color || '#111111',
    buttonColor: row.button_bg || row.button_color || '#000000',
    buttonTextColor: row.button_text || row.button_text_color || '#ffffff',
    borderRadiusPx: borderRadiusFromStorage(row.border_radius || row.button_class),
    isGlass: row.glass_effect === true || row.is_glass === true,
    isNeon: row.neon_effect === true || row.is_neon === true,
  };
}

export function legacyTemplateToForm(tpl) {
  if (!tpl) return createEmptyThemeForm();
  const bg = parseBackground(tpl.background_css);
  return {
    name: tpl.name || '',
    slug: slugifyName(tpl.name),
    description: tpl.description || '',
    status: tpl.status || (tpl.is_enabled === false ? 'draft' : 'published'),
    isPremium: tpl.is_premium === true,
    sortOrder: tpl.sort_order ?? 0,
    backgroundType: bg.type,
    solid: bg.solid,
    gradientFrom: bg.gradientFrom,
    gradientTo: bg.gradientTo,
    gradientAngle: bg.gradientAngle,
    textColor: tpl.text_color || '#111111',
    buttonColor: tpl.button_color || '#000000',
    buttonTextColor: tpl.button_text_color || '#ffffff',
    borderRadiusPx: borderRadiusFromStorage(tpl.button_class),
    isGlass: tpl.is_glass === true,
    isNeon: tpl.is_neon === true,
  };
}

export function formToThemePayload(form) {
  const bgConfig = {
    type: form.backgroundType,
    solid: form.solid,
    gradientFrom: form.gradientFrom,
    gradientTo: form.gradientTo,
    gradientAngle: form.gradientAngle,
  };
  const backgroundColor = compileBackground(bgConfig);
  const published = form.status === 'published';

  return {
    name: form.name.trim(),
    slug: (form.slug || slugifyName(form.name)).trim(),
    description: form.description?.trim() || null,
    status: form.status,
    background_type: form.backgroundType,
    background_config: backgroundConfigFromForm(bgConfig),
    background_color: backgroundColor,
    text_color: form.textColor,
    button_bg: form.buttonColor,
    button_text: form.buttonTextColor,
    border_radius: borderRadiusToStorage(form.borderRadiusPx),
    glass_effect: form.isGlass,
    neon_effect: form.isNeon,
    premium: form.isPremium,
    is_enabled: published,
    sort_order: Number(form.sortOrder) || 0,
  };
}

export function formToPreviewTemplate(form) {
  const bg = compileBackground({
    type: form.backgroundType,
    solid: form.solid,
    gradientFrom: form.gradientFrom,
    gradientTo: form.gradientTo,
    gradientAngle: form.gradientAngle,
  });
  const radiusStorage = borderRadiusToStorage(form.borderRadiusPx);

  return {
    id: 'draft',
    themeKey: form.name || 'Preview',
    name: form.name || 'Preview',
    displayName: form.name || 'Your Name',
    bio: form.description || 'Your bio appears here',
    bg,
    text: form.textColor,
    button: form.buttonColor,
    buttonText: form.buttonTextColor,
    button_class: borderRadiusClass(form.borderRadiusPx),
    border_radius: radiusStorage,
    isGlass: form.isGlass,
    isNeon: form.isNeon,
    isPremium: form.isPremium,
    links: ['Visit Website', 'Latest Video', 'Shop'],
  };
}

export function validateThemeForm(form, existingNames = [], editingId = null) {
  const errors = [];
  const cleanName = form.name?.trim();
  if (!cleanName) errors.push('Theme name is required.');

  const cleanSlug = (form.slug || slugifyName(form.name)).trim();
  if (!cleanSlug) errors.push('Slug is required.');

  const hexRegex = /^#([a-fA-F0-9]{3}|[a-fA-F0-9]{6})$/;
  if (!hexRegex.test(form.textColor)) errors.push('Text color must be a valid hex code.');

  const duplicate = existingNames.some((t) => {
    if (t.id === editingId) return false;
    const nameMatch = t.name?.toLowerCase() === cleanName?.toLowerCase();
    const slugMatch =
      (t.slug || slugifyName(t.name))?.toLowerCase() === cleanSlug?.toLowerCase();
    return nameMatch || slugMatch;
  });
  if (duplicate) errors.push('A theme with this name or slug already exists.');

  return errors;
}
