/** Map joined social_profiles + social_platforms row to legacy social_links shape. */
export function socialProfileToLegacy(row) {
  if (!row) return null;
  const platform = row.social_platforms || row.platform;
  return {
    id: row.id,
    profile_id: row.profile_id,
    platform: platform?.slug || row.platform_slug || row.platform,
    url: row.url,
    position: row.position ?? 0,
    username: row.username ?? null,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

/** Supabase select fragment for social profile + platform slug. */
export const SOCIAL_PROFILE_SELECT = '*, social_platforms(slug, name, icon, brand_color)';
