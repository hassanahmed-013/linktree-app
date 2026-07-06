'use client';

import Link from 'next/link';
import { Link2, Share2, BarChart3, Palette, QrCode, ArrowRight } from 'lucide-react';
import { PRODUCT_FEATURES } from '../../lib/marketing-pages';

const ICONS = {
  link: Link2,
  share: Share2,
  chart: BarChart3,
  palette: Palette,
  qr: QrCode,
};

export default function ProductsClient() {
  return (
    <>
      <div className="max-w-3xl mb-12">
        <p className="text-xs font-bold uppercase tracking-widest text-purple-400 mb-3">Products</p>
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white">
          Everything you need in one link
        </h1>
        <p className="text-slate-400 mt-4 text-lg leading-relaxed">
          LinkHub gives creators and brands the tools to share, track, and grow — from a single page in your bio.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {PRODUCT_FEATURES.map((feature) => {
          const Icon = ICONS[feature.icon] || Link2;
          return (
            <div
              key={feature.title}
              className="group bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-purple-500/40 hover:shadow-lg hover:shadow-purple-900/10 transition-all duration-200"
            >
              <div className="w-12 h-12 rounded-xl bg-purple-600/20 text-purple-400 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                <Icon size={22} />
              </div>
              <h2 className="text-lg font-bold text-white mb-2">{feature.title}</h2>
              <p className="text-slate-400 text-sm leading-relaxed">{feature.description}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-16 text-center bg-gradient-to-br from-purple-900/40 to-slate-900 border border-purple-800/30 rounded-3xl p-10 md:p-14">
        <h2 className="text-2xl md:text-3xl font-extrabold text-white">Ready to build your page?</h2>
        <p className="text-slate-400 mt-3 max-w-lg mx-auto">
          Join free in under a minute. No credit card required.
        </p>
        <Link
          href="/register"
          className="inline-flex items-center gap-2 mt-8 bg-purple-600 hover:bg-purple-500 text-white font-bold px-8 py-3.5 rounded-full btn-polish"
        >
          Get Started Free <ArrowRight size={18} />
        </Link>
      </div>
    </>
  );
}
