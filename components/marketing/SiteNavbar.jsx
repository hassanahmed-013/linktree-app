import { createClient } from '../../lib/supabase/server';
import SiteNavbarClient from './SiteNavbarClient';

export default async function SiteNavbar({ isLoggedIn: isLoggedInProp }) {
  let isLoggedIn = isLoggedInProp;
  let profile = null;

  try {
    const supabase = createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    isLoggedIn = !!user && !error;

    if (isLoggedIn) {
      const { data: profileData } = await supabase
        .from('profiles')
        .select('username, display_name, avatar_url, role')
        .eq('id', user.id)
        .single();
      profile = profileData || null;
    }
  } catch (err) {
    console.error('[navbar] Supabase unreachable:', err?.cause?.code || err?.message || err);
    isLoggedIn = false;
    profile = null;
  }

  return <SiteNavbarClient isLoggedIn={isLoggedIn} profile={profile} />;
}
