'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Link2,
  Share2,
  BarChart3,
  Wallet,
  Sparkles,
  ArrowRight,
  Check,
} from 'lucide-react';
import { PRODUCTS_MEGA_MENU, PRODUCTS_FEATURED } from '../../lib/marketing-data';

const ICONS = {
  'link-bio': Link2,
  social: Share2,
  grow: BarChart3,
  monetize: Wallet,
  insights: Sparkles,
};

const ACCENTS = {
  'link-bio': 'from-purple-500 to-indigo-600',
  social: 'from-pink-500 to-rose-600',
  grow: 'from-emerald-500 to-teal-600',
  monetize: 'from-amber-500 to-orange-600',
  insights: 'from-violet-500 to-purple-600',
};

export default function ProductsPageClient() {
  const [activeId, setActiveId] = useState(PRODUCTS_MEGA_MENU[0].id);
  const active = PRODUCTS_MEGA_MENU.find((c) => c.id === activeId) || PRODUCTS_MEGA_MENU[0];
  const Icon = ICONS[activeId] || Link2;

  return (
    <div className="grid lg:grid-cols-[260px_1fr] gap-8 lg:gap-12">
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 px-2 hidden lg:block">
          Product categories
        </p>
        <div className="flex lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0">
          {PRODUCTS_MEGA_MENU.map((section) => {
            const SIcon = ICONS[section.id] || Link2;
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => setActiveId(section.id)}
                className={`whitespace-nowrap flex items-center gap-2.5 px-4 py-3 rounded-2xl text-sm font-semibold transition-all duration-200 btn-polish text-left ${
                  activeId === section.id
                    ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20'
                    : 'bg-white text-slate-700 border border-slate-200 hover:border-purple-200 hover:shadow-md'
                }`}
              >
                <SIcon size={16} className="shrink-0" />
                {section.label}
              </button>
            );
          })}
        </div>
      </aside>

      <div>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeId}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            <div className={`rounded-[2rem] bg-gradient-to-br ${ACCENTS[activeId]} p-8 md:p-10 text-white mb-8 relative overflow-hidden`}>
              <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-2xl" />
              <div className="relative flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
                  <Icon size={24} />
                </div>
                <div>
                  <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">{active.label}</h2>
                  <p className="text-white/80 mt-2 max-w-xl">
                    Powerful tools built for creators, brands, and businesses — all from one link in bio.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              {active.links.map((link, i) => (
                <Link
                  key={link.title}
                  href={link.href}
                  className="group bg-white border border-slate-200/80 rounded-2xl p-6 hover:border-purple-300 hover:shadow-xl hover:shadow-purple-900/5 transition-all duration-200"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[10px] font-bold text-purple-600 uppercase tracking-widest">
                        0{i + 1}
                      </span>
                      <h3 className="font-bold text-lg text-slate-900 mt-1 group-hover:text-purple-700 transition-colors">
                        {link.title}
                      </h3>
                      <p className="text-sm text-slate-500 mt-2 leading-relaxed">{link.description}</p>
                    </div>
                    <ArrowRight size={18} className="text-slate-300 group-hover:text-purple-500 group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                  </div>
                </Link>
              ))}
            </div>

            {active.platforms && (
              <div className="mt-8 bg-white border border-slate-200 rounded-2xl p-6">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">
                  Works with every platform
                </p>
                <div className="flex flex-wrap gap-3">
                  {active.platforms.map((p) => (
                    <span key={p} className="inline-flex items-center gap-1.5 text-sm font-semibold bg-slate-100 text-slate-700 px-4 py-2 rounded-full">
                      <Check size={14} className="text-emerald-500" />
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="mt-16 relative rounded-[2rem] overflow-hidden bg-slate-900 text-white p-10 md:p-14">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-900/40 to-transparent" />
          <div className="relative max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-widest text-purple-300 mb-3">
              {PRODUCTS_FEATURED.title}
            </p>
            <p className="text-xl md:text-2xl font-bold leading-snug">{PRODUCTS_FEATURED.description}</p>
            <Link
              href={PRODUCTS_FEATURED.href}
              className="inline-flex mt-8 items-center gap-2 font-bold bg-white text-slate-900 px-8 py-3.5 rounded-full btn-polish"
            >
              {PRODUCTS_FEATURED.cta} <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
