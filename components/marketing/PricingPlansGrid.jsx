'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { PRICING_PLANS } from '../../lib/pricing-plans';

export default function PricingPlansGrid({ compact = false, showHeading = false }) {
  const [annual, setAnnual] = useState(true);

  return (
    <div className={compact ? '' : 'pb-8'}>
      {showHeading && (
        <div className="max-w-2xl mx-auto text-center mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-purple-400 mb-2">Pricing</p>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white">Pick the plan that fits you</h2>
          <p className="text-slate-400 text-sm mt-2">Start free. Upgrade anytime.</p>
        </div>
      )}

      <div className="flex justify-center mb-8">
        <div className="inline-flex bg-slate-900 border border-slate-800 rounded-full p-1">
          <button
            type="button"
            onClick={() => setAnnual(false)}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
              !annual ? 'bg-white text-slate-900' : 'text-slate-400 hover:text-white'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setAnnual(true)}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
              annual ? 'bg-white text-slate-900' : 'text-slate-400 hover:text-white'
            }`}
          >
            Annual <span className="text-purple-500">−20%</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-5 max-w-6xl mx-auto items-stretch">
        {PRICING_PLANS.map((plan) => {
          const price = annual ? plan.annual : plan.monthly;
          const isHighlight = plan.highlighted;

          return (
            <article
              key={plan.id}
              className={`relative flex flex-col rounded-2xl border p-5 md:p-6 transition-all ${
                isHighlight
                  ? 'border-purple-500/60 bg-gradient-to-b from-purple-950/80 to-slate-900 shadow-lg shadow-purple-900/20 xl:scale-[1.02] z-10'
                  : 'border-slate-800 bg-slate-900/80 hover:border-slate-700'
              }`}
            >
              {plan.badge && (
                <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-purple-500 text-white text-[10px] font-bold px-3 py-0.5 rounded-full whitespace-nowrap">
                  {plan.badge}
                </span>
              )}

              <header className="mb-4 pt-1">
                <h3 className="text-lg font-bold text-white">{plan.name}</h3>
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">{plan.tagline}</p>
              </header>

              <div className="mb-4">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl md:text-4xl font-extrabold text-white tabular-nums">
                    ${price}
                  </span>
                  {price > 0 && <span className="text-sm text-slate-500">/mo</span>}
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  {price === 0 ? plan.annualNote : annual ? plan.annualNote : 'Billed monthly'}
                </p>
              </div>

              <ul className="space-y-2.5 flex-1 mb-6">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-xs text-slate-300 leading-snug">
                    <Check
                      size={14}
                      className={`shrink-0 mt-0.5 ${isHighlight ? 'text-purple-300' : 'text-purple-400'}`}
                    />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <Link
                href={plan.href}
                className={`block w-full text-center text-sm font-bold py-2.5 rounded-xl transition-colors ${
                  isHighlight
                    ? 'bg-purple-600 hover:bg-purple-500 text-white'
                    : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
                }`}
              >
                {plan.cta}
              </Link>
            </article>
          );
        })}
      </div>
    </div>
  );
}
