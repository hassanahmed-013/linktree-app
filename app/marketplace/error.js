'use client';

import MarketingError from '../../components/marketing/MarketingError';

export default function MarketplaceError({ error, reset }) {
  return <MarketingError error={error} reset={reset} title="Could not load marketplace" />;
}
