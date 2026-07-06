'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

const BADGE_STYLES = {
  'Core Feature': 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  Realtime: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  Premium: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Popular: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  Secure: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  New: 'bg-pink-500/15 text-pink-300 border-pink-500/30',
  Business: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  Admin: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
  Fast: 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30',
};

export default function FeatureCard({ feature, index = 0 }) {
  const Icon = feature.icon;
  const badgeClass =
    BADGE_STYLES[feature.badge] || 'bg-purple-500/15 text-purple-300 border-purple-500/30';

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-48px' }}
      transition={{ duration: 0.5, ease: 'easeOut', delay: index * 0.05 }}
      whileHover={{ y: -5, scale: 1.05 }}
      className="group relative flex flex-col h-full bg-[#13132b] border border-purple-500/20 rounded-2xl p-6 md:p-7 shadow-lg shadow-purple-950/20 hover:border-purple-500/50 hover:shadow-purple-500/20 hover:shadow-xl transition-[border-color,box-shadow] duration-300"
    >
      <span
        className={`absolute top-4 right-4 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${badgeClass}`}
      >
        {feature.badge}
      </span>

      <div
        className="w-12 h-12 mb-5 rounded-xl bg-purple-900/40 border border-purple-500/20 flex items-center justify-center text-purple-400 group-hover:rotate-6 group-hover:scale-110 transition-transform duration-300"
        aria-hidden="true"
      >
        <Icon size={22} strokeWidth={2} />
      </div>

      <h3 className="text-white font-bold text-base md:text-lg mb-2 pr-16 leading-snug">
        {feature.title}
      </h3>

      <p className="text-slate-400 text-sm leading-relaxed flex-1 mb-3">
        {feature.description}
      </p>

      {feature.footnote && (
        <p className="text-[11px] text-purple-400/80 font-medium mb-4">{feature.footnote}</p>
      )}

      <Link
        href={feature.href}
        className="inline-flex items-center gap-1.5 text-purple-400 text-xs font-semibold mt-auto group/link focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#13132b] rounded-md"
        aria-label={`Learn more about ${feature.title}`}
      >
        Learn more
        <ArrowRight
          size={14}
          className="transition-transform duration-300 group-hover/link:translate-x-1"
          aria-hidden="true"
        />
      </Link>
    </motion.article>
  );
}
