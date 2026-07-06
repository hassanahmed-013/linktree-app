'use client';

import { PRODUCT_FEATURES } from '../../data/features';
import FeatureCard from './FeatureCard';

export default function ProductFeatures() {
  return (
    <section
      id="product-features"
      className="relative bg-[#0d0d1a] border-t border-white/5 py-24 md:py-32 overflow-hidden"
      aria-labelledby="product-features-heading"
    >
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(147,51,234,0.08),transparent_65%)] pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-6">
        <header className="text-center max-w-3xl mx-auto mb-14 md:mb-20 space-y-4">
          <h2
            id="product-features-heading"
            className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight text-white"
          >
            Everything you need to grow online
          </h2>
          <p className="text-slate-400 text-sm md:text-base leading-relaxed">
            Manage your links, customize your profile, track analytics, connect social platforms
            and grow your audience—all from one powerful dashboard.
          </p>
        </header>

        <ul
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-5 md:gap-6 list-none p-0 m-0"
          role="list"
        >
          {PRODUCT_FEATURES.map((feature, index) => (
            <li key={feature.id} className="min-w-0">
              <FeatureCard feature={feature} index={index} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
