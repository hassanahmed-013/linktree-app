import { getSessionUser } from '../../lib/auth';
import MarketingShell from '../../components/marketing/MarketingShell';
import MarketplaceClient from './MarketplaceClient';

export const dynamic = 'force-dynamic';

export default async function MarketplacePage({ searchParams }) {
  const { isLoggedIn, user, supabase, offline } = await getSessionUser();
  const tab = searchParams?.tab === 'discover' ? 'discover' : 'embeds';

  let profiles = [];
  let profile = null;
  let userLinks = [];

  if (offline || !supabase) {
    return (
      <MarketingShell isLoggedIn={false}>
        <MarketplaceClient profiles={[]} initialTab={tab} isLoggedIn={false} profile={null} initialLinks={[]} />
      </MarketingShell>
    );
  }

  if (isLoggedIn && user) {
    const { data: prof } = await supabase
      .from('profiles')
      .select('id, username, display_name')
      .eq('id', user.id)
      .maybeSingle();
    profile = prof;

    if (prof) {
      const { data: links } = await supabase
        .from('links')
        .select('*')
        .eq('profile_id', prof.id)
        .order('order', { ascending: true });
      userLinks = links || [];
    }
  }

  const { data: rpcData, error: rpcError } = await supabase.rpc('get_marketplace_profiles');

  if (!rpcError && rpcData) {
    profiles = rpcData;
  } else {
    const { data: profilesData, error: profileError } = await supabase
      .from('profiles')
      .select('id, username, display_name, bio, avatar_url, created_at')
      .eq('status', 'active');

    if (!profileError && profilesData) {
      const { data: analyticsData } = await supabase
        .from('analytics')
        .select('username')
        .eq('event_type', 'view');

      const viewsMap = {};
      if (analyticsData) {
        analyticsData.forEach((event) => {
          viewsMap[event.username] = (viewsMap[event.username] || 0) + 1;
        });
      }

      profiles = profilesData
        .map((p) => ({
          ...p,
          views: Number(viewsMap[p.username] || 0),
        }))
        .sort((a, b) => b.views - a.views)
        .slice(0, 12);
    }
  }

  return (
    <MarketingShell isLoggedIn={isLoggedIn}>
      <MarketplaceClient
        profiles={profiles ?? []}
        initialTab={tab}
        isLoggedIn={isLoggedIn}
        profile={profile}
        initialLinks={userLinks}
      />
    </MarketingShell>
  );
}
