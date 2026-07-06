import { getSessionUser } from '../../lib/auth';
import { createClient } from '../../lib/supabase/server';
import { loadPublicTemplates } from '../../lib/platform-templates';
import MarketingShell from '../../components/marketing/MarketingShell';
import TemplatesClient from './TemplatesClient';

export const dynamic = 'force-dynamic';

export default async function TemplatesPage() {
  const { isLoggedIn, user } = await getSessionUser();
  const supabase = createClient();

  let userIsPremium = false;
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('is_premium')
      .eq('id', user.id)
      .maybeSingle();
    userIsPremium = profile?.is_premium === true;
  }

  const templates = await loadPublicTemplates(supabase);

  return (
    <MarketingShell isLoggedIn={isLoggedIn}>
      <TemplatesClient
        isLoggedIn={isLoggedIn}
        userIsPremium={userIsPremium}
        initialTemplates={templates}
      />
    </MarketingShell>
  );
}
