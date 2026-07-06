/** Slugify theme/template names for database storage. */
export function slugifyName(name) {
  return String(name || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/** Map a `themes` row to the legacy `platform_templates` shape used by UI helpers. */
export function themeRowToLegacy(row) {
  if (!row) return null;
  const published = row.status ? row.status === 'published' : row.is_enabled !== false;
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    status: row.status || (published ? 'published' : 'draft'),
    background_css: row.background_color,
    background_type: row.background_type,
    background_config: row.background_config,
    text_color: row.text_color,
    button_color: row.button_bg,
    button_text_color: row.button_text,
    button_class: row.border_radius,
    border_radius: row.border_radius,
    description: row.description,
    is_premium: row.premium === true,
    type: row.premium ? 'premium' : 'free',
    is_enabled: published,
    sort_order: row.sort_order ?? 0,
    is_glass: row.glass_effect === true,
    is_neon: row.neon_effect === true,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

/** Map admin form / legacy insert payload to a `themes` row. */
export function legacyToThemeRow(payload) {
  const name = String(payload.name || '').trim();
  const status = payload.status || (payload.is_enabled === false ? 'draft' : 'published');
  return {
    name,
    slug: payload.slug || slugifyName(name),
    description: payload.description ?? null,
    category_id: payload.category_id ?? null,
    preview_media_id: payload.preview_media_id ?? null,
    status,
    background_type: payload.background_type || 'solid',
    background_config: payload.background_config || {},
    background_color: payload.background_css ?? payload.background_color ?? '#ffffff',
    text_color: payload.text_color ?? '#111111',
    button_bg: payload.button_color ?? payload.button_bg ?? '#000000',
    button_text: payload.button_text_color ?? payload.button_text ?? '#ffffff',
    button_border: payload.button_border ?? null,
    font: payload.font ?? null,
    border_radius: payload.button_class ?? payload.border_radius ?? 'rounded-full',
    shadow: payload.shadow ?? null,
    animation: payload.animation ?? null,
    glass_effect: payload.is_glass === true || payload.glass_effect === true,
    neon_effect: payload.is_neon === true || payload.neon_effect === true,
    premium: payload.is_premium === true || payload.premium === true,
    is_enabled: status === 'published',
    sort_order: Number(payload.sort_order) || 0,
  };
}
