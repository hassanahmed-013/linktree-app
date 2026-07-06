'use client';

import PricingPlansGrid from './PricingPlansGrid';

/** Homepage pricing section — 4 tiers, clean grid. */
export default function PricingCards({ compact = false }) {
  return <PricingPlansGrid compact={compact} />;
}
