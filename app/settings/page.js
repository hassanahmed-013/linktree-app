import { redirect } from 'next/navigation';
import { createClient } from '../../lib/supabase/server';
import { getAuthenticatedProfile } from '../../lib/profile';
import SettingsClient from './SettingsClient';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const supabase = createClient();
  const { user, profile } = await getAuthenticatedProfile(supabase);

  if (!user) {
    redirect('/login');
  }

  if (!profile) {
    await supabase.auth.signOut();
    redirect('/login?error=profile_setup_failed');
  }

  return <SettingsClient profile={profile} />;
}
