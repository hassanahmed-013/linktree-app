import { getSessionUser } from '../../lib/auth';
import MarketingShell from '../../components/marketing/MarketingShell';
import ProductsClient from './ProductsClient';

export const dynamic = 'force-dynamic';

export default async function ProductsPage() {
  const { isLoggedIn } = await getSessionUser();

  return (
    <MarketingShell isLoggedIn={isLoggedIn}>
      <ProductsClient />
    </MarketingShell>
  );
}
