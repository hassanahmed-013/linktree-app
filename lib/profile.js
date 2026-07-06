/**
 * Fetch the authenticated user's profile, creating one if the signup trigger missed.
 */
export async function getAuthenticatedProfile(supabase) {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { user: null, profile: null };
  }

  let { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (!profile) {
    const emailPrefix = user.email?.split('@')[0] || 'user';
    const baseUsername = emailPrefix.replace(/[^a-zA-Z0-9-]/g, '') || 'user';
    const finalUsername = `${baseUsername}-${Math.floor(1000 + Math.random() * 9000)}`.toLowerCase();

    const { data: newProfile, error: insertError } = await supabase
      .from('profiles')
      .insert({
        id: user.id,
        username: finalUsername,
        display_name: baseUsername,
        theme: 'default',
        button_style: 'rounded',
      })
      .select('*')
      .maybeSingle();

    if (insertError || !newProfile) {
      return { user, profile: null, profileError: insertError };
    }

    profile = newProfile;
  }

  return { user, profile };
}
