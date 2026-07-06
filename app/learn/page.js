import { getSessionUser } from '../../lib/auth';
import MarketingShell from '../../components/marketing/MarketingShell';
import LearnClient from './LearnClient';

export const dynamic = 'force-dynamic';

export default async function LearnPage() {
  const { isLoggedIn } = await getSessionUser();

  return (
    <MarketingShell isLoggedIn={isLoggedIn}>
      <LearnClient />
    </MarketingShell>
  );
}
