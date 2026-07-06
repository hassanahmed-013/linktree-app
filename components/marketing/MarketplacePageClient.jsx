'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Search, ArrowRight } from 'lucide-react';
import {
  MARKETPLACE_APPS,
  MARKETPLACE_SECTIONS,
  MARKETPLACE_HERO,
  DEVELOPER_BANNER,
} from '../../lib/marketing-data';

const ICON_MAP = {
  youtube: '▶', instagram: '◎', tiktok: '♪', spotify: '♫', twitter: '𝕏', linkedin: 'in',
  discord: '◆', twitch: '◉', github: '⌘', pinterest: 'P', music: '♫', video: '▶',
  form: '✎', contact: '◎', maps: '📍', amaze: 'A', affiliate: '$', gofundme: '♥',
  coaching: '📅', bonfire: '🔥', bandsintown: '🎵', header: '☰', cameo: '★',
};

const SECTION_GRADIENTS = {
  grow: 'from-emerald-50 to-teal-50/50',
  monetize: 'from-amber-50 to-orange-50/50',
  share: 'from-violet-50 to-purple-50/50',
};

function AppCard({ app, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.3, delay: index * 0.03 }}
      className="group bg-white border border-slate-200/80 rounded-2xl p-6 hover:border-purple-300 hover:shadow-xl hover:shadow-purple-900/5 transition-all duration-300"
    >
      <div
        className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-bold text-xl mb-5 group-hover:scale-105 transition-transform shadow-lg"
        style={{ backgroundColor: app.color }}
      >
        {ICON_MAP[app.icon] || app.name[0]}
      </div>
      <h3 className="font-bold text-slate-900 text-lg mb-1">{app.name}</h3>
      <p className="text-sm text-slate-500 mb-5 leading-relaxed line-clamp-2">{app.description}</p>
      <Link
        href="/dashboard#social-links"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-purple-600 hover:text-purple-700 group/btn"
      >
        Add to profile
        <ArrowRight size={14} className="group-hover/btn:translate-x-0.5 transition-transform" />
      </Link>
    </motion.div>
  );
}

function SectionBlock({ section, query, index }) {
  const apps = useMemo(() => {
    const sectionApps = MARKETPLACE_APPS.filter((a) => a.section === section.id);
    const q = query.trim().toLowerCase();
    if (!q) return sectionApps;
    return sectionApps.filter(
      (a) => a.name.toLowerCase().includes(q) || a.description.toLowerCase().includes(q)
    );
  }, [section.id, query]);

  if (apps.length === 0 && query) return null;

  return (
    <section id={section.id} className="scroll-mt-28">
      <div className={`rounded-[2rem] bg-gradient-to-br ${SECTION_GRADIENTS[section.id] || 'from-slate-50 to-white'} border border-slate-200/60 p-8 md:p-10`}>
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <span className="text-[10px] font-bold text-purple-600 uppercase tracking-widest">
              Section {index + 1}
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">{section.title}</h2>
            <p className="text-slate-600 mt-2 leading-relaxed">{section.description}</p>
          </div>
          <span className="inline-flex items-center justify-center text-sm font-bold bg-slate-900 text-white px-5 py-2.5 rounded-full shrink-0">
            {section.seeAllCount} apps
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {apps.map((app, i) => (
            <AppCard key={app.id} app={app} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function MarketplacePageClient() {
  const [query, setQuery] = useState('');

  const globalResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return MARKETPLACE_APPS.filter(
      (a) => a.name.toLowerCase().includes(q) || a.description.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div>
      <div className="relative rounded-[2.5rem] overflow-hidden bg-gradient-to-br from-rose-950 via-rose-900 to-slate-950 text-white px-6 py-16 md:py-24 mb-16 shadow-2xl shadow-rose-900/20">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-10 right-10 w-72 h-72 bg-lime-400 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-10 w-56 h-56 bg-purple-500 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-3xl mx-auto text-center space-y-6">
          <p className="text-xs font-bold uppercase tracking-widest text-rose-200/80">Marketplace</p>
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
            {MARKETPLACE_HERO.title}
          </h1>
          <p className="text-rose-100/90 text-lg max-w-xl mx-auto">{MARKETPLACE_HERO.description}</p>
          <div className="relative max-w-xl mx-auto pt-4">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Link Apps and integrations..."
              className="w-full pl-14 pr-5 py-4 bg-white border-0 rounded-full text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-lime-400 shadow-2xl input-polish text-base"
            />
          </div>
        </div>
      </div>

      {globalResults ? (
        <div className="mb-16">
          <h2 className="text-xl font-bold text-slate-900 mb-6">
            {globalResults.length} result{globalResults.length === 1 ? '' : 's'} for &ldquo;{query}&rdquo;
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {globalResults.map((app, i) => (
              <AppCard key={app.id} app={app} index={i} />
            ))}
          </div>
          {globalResults.length === 0 && (
            <p className="text-center text-slate-500 py-12">No apps match your search.</p>
          )}
        </div>
      ) : (
        <div className="space-y-10 mb-16">
          {MARKETPLACE_SECTIONS.map((section, i) => (
            <SectionBlock key={section.id} section={section} query={query} index={i} />
          ))}
        </div>
      )}

      <div className="relative rounded-[2rem] overflow-hidden bg-gradient-to-r from-violet-400 via-fuchsia-300 to-violet-400 p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="absolute right-0 top-0 w-48 h-48 bg-white/20 rounded-full blur-2xl" />
        <div className="relative max-w-lg">
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">{DEVELOPER_BANNER.title}</h2>
          <p className="text-slate-800/80 mt-2 text-lg">{DEVELOPER_BANNER.description}</p>
        </div>
        <Link
          href={DEVELOPER_BANNER.href}
          className="relative inline-flex items-center justify-center font-bold bg-slate-900 text-white px-8 py-3.5 rounded-full btn-polish shrink-0"
        >
          {DEVELOPER_BANNER.cta}
        </Link>
      </div>
    </div>
  );
}
