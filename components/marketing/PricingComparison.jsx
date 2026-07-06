'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, Minus } from 'lucide-react';
import { PRICING_PLANS, PRICING_FEATURE_CATEGORIES } from '../../lib/marketing-data';

const PLAN_KEYS = ['free', 'starter', 'pro', 'premium'];

function CellValue({ value }) {
  if (value === true) {
    return <Check size={18} className="text-purple-600 mx-auto" />;
  }
  if (value === false) {
    return <Minus size={16} className="text-slate-300 mx-auto" />;
  }
  return <span className="text-sm font-medium text-slate-700">{value}</span>;
}

export default function PricingComparison() {
  const [annual, setAnnual] = useState(true);
  const [activeCategory, setActiveCategory] = useState(PRICING_FEATURE_CATEGORIES[0].id);

  const category = PRICING_FEATURE_CATEGORIES.find((c) => c.id === activeCategory) || PRICING_FEATURE_CATEGORIES[0];

  return (
    <div>
      <div className="flex justify-center mb-10">
        <div className="inline-flex bg-slate-100 border border-slate-200 rounded-full p-1">
          <button
            type="button"
            onClick={() => setAnnual(false)}
            className={`px-5 py-2 rounded-full text-sm font-semibold transition-all btn-polish ${
              !annual ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setAnnual(true)}
            className={`px-5 py-2 rounded-full text-sm font-semibold transition-all btn-polish ${
              annual ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
            }`}
          >
            Annually <span className="text-purple-600 text-xs">(save 20%)</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        {PRICING_PLANS.map((plan) => {
          const price = annual ? plan.annual : plan.monthly;
          const isPro = plan.highlighted;
          return (
            <div
              key={plan.id}
              className={`rounded-3xl p-6 text-center ${
                isPro
                  ? 'bg-purple-700 text-white shadow-xl shadow-purple-900/20 scale-[1.02] relative'
                  : 'bg-white border border-slate-200'
              }`}
            >
              {plan.badge && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-lime-400 text-slate-900 text-[10px] font-bold px-3 py-1 rounded-full whitespace-nowrap">
                  7-day free trial
                </span>
              )}
              <p className={`text-sm font-bold ${isPro ? 'text-purple-100' : 'text-slate-500'}`}>{plan.name}</p>
              <p className={`text-3xl font-extrabold mt-2 ${isPro ? 'text-white' : 'text-slate-900'}`}>
                {price === 0 ? '$0' : `$${price}`}
                {price > 0 && <span className={`text-sm font-normal ${isPro ? 'text-purple-200' : 'text-slate-500'}`}>/mo</span>}
              </p>
              <p className={`text-xs mt-1 mb-4 ${isPro ? 'text-purple-200' : 'text-slate-500'}`}>
                {price === 0 ? 'Free, forever' : annual ? plan.annualNote : 'Billed monthly'}
              </p>
              <Link
                href="/register"
                className={`block w-full py-2.5 rounded-full text-sm font-bold btn-polish ${
                  isPro
                    ? 'bg-orange-500 hover:bg-orange-400 text-white'
                    : 'bg-white border border-slate-300 text-slate-900 hover:bg-slate-50'
                }`}
              >
                {isPro ? 'Try Pro for free' : plan.cta}
              </Link>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="lg:w-52 shrink-0">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 px-2">Compare features</p>
          <div className="flex lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0">
            {PRICING_FEATURE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`whitespace-nowrap px-4 py-2.5 rounded-full text-sm font-semibold transition-all btn-polish ${
                  activeCategory === cat.id
                    ? 'bg-purple-700 text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </aside>

        <div className="flex-1 overflow-x-auto bg-white border border-slate-200/80 rounded-[1.75rem] shadow-sm">
          <table className="w-full min-w-[640px] border-collapse">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left py-3 pr-4 text-sm font-bold text-slate-900 w-[40%]">{category.label}</th>
                {PRICING_PLANS.map((plan) => (
                  <th
                    key={plan.id}
                    className={`py-3 px-3 text-center text-sm font-bold ${
                      plan.highlighted ? 'bg-purple-50 text-purple-900' : 'text-slate-700'
                    }`}
                  >
                    {plan.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {category.features.map((feature) => (
                <tr key={feature.name} className="border-b border-slate-100 hover:bg-slate-50/50">
                  <td className="py-3.5 pr-4 text-sm text-slate-700">{feature.name}</td>
                  {PLAN_KEYS.map((key) => (
                    <td
                      key={key}
                      className={`py-3.5 px-3 text-center ${
                        key === 'pro' ? 'bg-purple-50/60' : ''
                      }`}
                    >
                      <CellValue value={feature[key]} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
