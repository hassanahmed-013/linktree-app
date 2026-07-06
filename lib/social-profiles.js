import { TABLES } from './database/tables';
import { SOCIAL_PROFILE_SELECT, socialProfileToLegacy } from './database/social-mapper';

/** Load social links in legacy shape `{ platform, url, ... }`. */
export async function loadSocialProfiles(supabase, profileId) {
  const { data, error } = await supabase
    .from(TABLES.socialProfiles)
    .select(SOCIAL_PROFILE_SELECT)
    .eq('profile_id', profileId)
    .order('position', { ascending: true });

  if (error) throw error;
  return (data || []).map(socialProfileToLegacy);
}

/** Resolve platform slug to id. */
async function getPlatformId(supabase, platformSlug) {
  const { data, error } = await supabase
    .from(TABLES.socialPlatforms)
    .select('id')
    .eq('slug', platformSlug)
    .maybeSingle();

  if (error) throw error;
  return data?.id ?? null;
}

/** Create or update a social profile by platform slug. */
export async function upsertSocialProfile(supabase, profileId, platformSlug, url) {
  const platformId = await getPlatformId(supabase, platformSlug);
  if (!platformId) {
    throw new Error(`Unknown platform: ${platformSlug}`);
  }

  const { data: existing } = await supabase
    .from(TABLES.socialProfiles)
    .select('id')
    .eq('profile_id', profileId)
    .eq('platform_id', platformId)
    .maybeSingle();

  if (existing?.id) {
    const { data, error } = await supabase
      .from(TABLES.socialProfiles)
      .update({ url })
      .eq('id', existing.id)
      .select(SOCIAL_PROFILE_SELECT)
      .single();
    if (error) throw error;
    return socialProfileToLegacy(data);
  }

  const { data, error } = await supabase
    .from(TABLES.socialProfiles)
    .insert({
      profile_id: profileId,
      platform_id: platformId,
      url,
      position: 0,
    })
    .select(SOCIAL_PROFILE_SELECT)
    .single();

  if (error) throw error;
  return socialProfileToLegacy(data);
}

/** Delete a social profile row. */
export async function deleteSocialProfile(supabase, id) {
  const { error } = await supabase.from(TABLES.socialProfiles).delete().eq('id', id);
  if (error) throw error;
}
