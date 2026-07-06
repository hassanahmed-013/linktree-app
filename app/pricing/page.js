import { getSessionUser } from '../../lib/auth';
import MarketingShell from '../../components/marketing/MarketingShell';
import PricingClient from './PricingClient';

export const dynamic = 'force-dynamic';

export default async function PricingPage() {
  const { isLoggedIn } = await getSessionUser();

  return (
    <MarketingShell isLoggedIn={isLoggedIn}>
      <PricingClient />
    </MarketingShell>
  );
}
