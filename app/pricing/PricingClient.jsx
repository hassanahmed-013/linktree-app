'use client';

import PricingPlansGrid from '../../components/marketing/PricingPlansGrid';

export default function PricingClient() {
  return (
    <>
      <div className="max-w-2xl mx-auto text-center mb-4">
        <p className="text-xs font-bold uppercase tracking-widest text-purple-400 mb-3">Pricing</p>
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white">
          Simple, honest pricing
        </h1>
        <p className="text-slate-400 mt-4 text-base md:text-lg">
          Four plans from free to premium. No hidden fees.
        </p>
      </div>

      <PricingPlansGrid showHeading={false} />

      <p className="text-center text-xs text-slate-500 mt-10 max-w-lg mx-auto">
        All paid plans include a 7-day trial. Cancel anytime from your account settings.
      </p>
    </>
  );
}
