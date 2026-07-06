'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronRight,
  LayoutGrid,
  Lightbulb,
  Link2,
  Instagram,
  Video,
  DollarSign,
  BarChart3,
  Share2,
  Wallet,
  Sparkles,
} from 'lucide-react';
import {
  PRODUCTS_MEGA_MENU,
  PRODUCTS_FEATURED,
  LEARN_MEGA_MENU,
  LEARN_FEATURED,
  TEMPLATE_CATEGORIES,
  MARKETPLACE_SECTIONS,
  MARKETPLACE_APPS,
} from '../../lib/marketing-data';
import TemplatePhonePreview from './TemplatePhonePreview';

const PRODUCT_ICONS = {
  'link-bio': Link2,
  social: Share2,
  grow: BarChart3,
  monetize: Wallet,
  insights: Sparkles,
};

function ProductsPanel() {
  const [activeId, setActiveId] = useState(PRODUCTS_MEGA_MENU[0].id);
  const active = PRODUCTS_MEGA_MENU.find((c) => c.id === activeId) || PRODUCTS_MEGA_MENU[0];

  return (
    <div className="grid grid-cols-1 md:grid-cols-[220px_1fr_280px] min-h-[340px]">
      <div className="border-b md:border-b-0 md:border-r border-slate-800/80 py-3 md:py-4 bg-slate-950/30 md:rounded-l-3xl">
        {PRODUCTS_MEGA_MENU.map((cat) => {
          const Icon = PRODUCT_ICONS[cat.id] || Link2;
          return (
            <button
              key={cat.id}
              type="button"
              onMouseEnter={() => setActiveId(cat.id)}
              onFocus={() => setActiveId(cat.id)}
              className={`w-full flex items-center gap-2.5 px-4 py-3 text-left text-[13px] font-semibold transition-colors ${
                activeId === cat.id ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:bg-slate-800/30'
              }`}
            >
              <Icon size={15} className="shrink-0 opacity-70" />
              <span className="flex-1 leading-snug">{cat.label}</span>
              <ChevronRight size={14} className="opacity-40 shrink-0" />
            </button>
          );
        })}
      </div>

      <div className="py-6 px-6 md:px-8 space-y-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeId}
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.15 }}
            className="space-y-5"
          >
            {active.links.map((link) => (
              <Link key={link.title} href={link.href} className="block group">
                <p className="font-bold text-white group-hover:text-purple-400 transition-colors">{link.title}</p>
                <p className="text-sm text-slate-400 mt-0.5 leading-relaxed">{link.description}</p>
              </Link>
            ))}
            {active.platforms && (
              <div className="pt-4 border-t border-slate-800/85">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">
                  LinkHub for every social platform
                </p>
                <div className="flex flex-wrap gap-2">
                  {active.platforms.map((p) => (
                    <span key={p} className="text-xs font-semibold text-slate-350 bg-slate-800/70 px-3 py-1.5 rounded-full">
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="bg-gradient-to-br from-slate-900 to-purple-950/40 border-t md:border-t-0 md:border-l border-slate-800/80 p-6 md:rounded-r-3xl flex flex-col justify-center">
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">{PRODUCTS_FEATURED.title}</p>
        <p className="text-sm text-slate-400 leading-relaxed mb-5">{PRODUCTS_FEATURED.description}</p>
        <Link
          href={PRODUCTS_FEATURED.href}
          className="inline-flex items-center justify-center text-sm font-bold bg-purple-650 hover:bg-purple-600 text-white px-5 py-2.5 rounded-full btn-polish w-fit"
        >
          {PRODUCTS_FEATURED.cta}
        </Link>
      </div>
    </div>
  );
}

function TemplatesPanel() {
  const [previews, setPreviews] = useState([]);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { createClient } = await import('../../lib/supabase/client');
        const { publicTemplatesQuery, templateToGalleryPreset } = await import(
          '../../lib/platform-templates'
        );
        const supabase = createClient();
        const { data } = await publicTemplatesQuery(supabase);
        if (cancelled) return;
        const rows = data || [];
        setTotalCount(rows.length);
        setPreviews(rows.slice(0, 3).map((tpl) => templateToGalleryPreset(tpl)));
      } catch {
        if (!cancelled) {
          setPreviews([]);
          setTotalCount(0);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[200px_1fr] gap-6 p-6">
      <div className="space-y-1.5">
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 px-2">Browse by category</p>
        {TEMPLATE_CATEGORIES.slice(0, 7).map((cat, i) => (
          <Link
            key={cat}
            href={`/templates${cat === 'All templates' ? '' : `?category=${encodeURIComponent(cat)}`}`}
            className={`block px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
              i === 0 ? 'bg-purple-650 text-white shadow-lg shadow-purple-650/15' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
            }`}
          >
            {cat}
          </Link>
        ))}
        <Link href="/templates" className="block px-4 py-2 text-sm font-bold text-purple-400 hover:text-purple-300 mt-3">
          View all {totalCount > 0 ? totalCount : ''} templates →
        </Link>
      </div>
      <div className="grid grid-cols-3 gap-6">
        {previews.length === 0 ? (
          <p className="col-span-3 text-sm text-slate-500 text-center py-8">
            Admin templates will appear here once published.
          </p>
        ) : (
          previews.map((preset) => (
            <Link key={preset.key} href="/templates" className="group text-center block">
              <div className="group-hover:scale-[1.03] transition-transform duration-200">
                <TemplatePhonePreview template={preset.preview} compact />
              </div>
              <p className="text-sm font-bold text-white mt-3">{preset.name}</p>
              <p className="text-xs text-slate-400">{preset.tagline}</p>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}

const SECTION_ICONS = { grow: Instagram, monetize: DollarSign, share: Video };

// Helper map for apps section
function MarketplacePanel() {
  return (
    <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-8">
      {MARKETPLACE_SECTIONS.map((section) => {
        const apps = MARKETPLACE_APPS.filter((a) => a.section === section.id).slice(0, 3);
        const Icon = SECTION_ICONS[section.id] || Link2;
        return (
          <div key={section.id} className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0">
                <Icon size={17} />
              </div>
              <div>
                <p className="font-bold text-white text-sm leading-tight">{section.title}</p>
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">{section.description}</p>
              </div>
            </div>
            <div className="space-y-1">
              {apps.map((app) => (
                <Link
                  key={app.id}
                  href={`/marketplace?tab=embeds`}
                  className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-800/40 transition-colors"
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0"
                    style={{ backgroundColor: app.color }}
                  >
                    {app.name[0]}
                  </div>
                  <p className="text-sm font-semibold text-slate-200 truncate">{app.name}</p>
                </Link>
              ))}
            </div>
            <Link href={`/marketplace?tab=embeds`} className="inline-block text-xs font-bold text-purple-400 hover:text-purple-300">
              See all {section.seeAllCount} apps →
            </Link>
          </div>
        );
      })}
    </div>
  );
}

function LearnPanel() {
  const [activeId, setActiveId] = useState(LEARN_MEGA_MENU[0].id);
  const active = LEARN_MEGA_MENU.find((c) => c.id === activeId) || LEARN_MEGA_MENU[0];

  return (
    <div className="grid grid-cols-1 md:grid-cols-[200px_1fr_260px] min-h-[320px]">
      <div className="border-b md:border-b-0 md:border-r border-slate-800/80 py-3 bg-slate-950/30 md:rounded-l-3xl">
        {LEARN_MEGA_MENU.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onMouseEnter={() => setActiveId(cat.id)}
            className={`w-full flex items-center gap-2.5 px-4 py-3 text-left text-sm font-semibold transition-colors ${
              activeId === cat.id ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-450 hover:bg-slate-800/30'
            }`}
          >
            {cat.id === 'resources' ? <LayoutGrid size={16} /> : <Lightbulb size={16} />}
            <span className="flex-1 leading-snug">{cat.label}</span>
            <ChevronRight size={14} className="opacity-45" />
          </button>
        ))}
      </div>

      <div className="py-6 px-6 md:px-8 space-y-5">
        {active.links.map((link) => (
          <Link key={link.title} href={link.href} className="block group">
            <p className="font-bold text-white group-hover:text-purple-400 transition-colors">{link.title}</p>
            <p className="text-sm text-slate-450 mt-0.5">{link.description}</p>
          </Link>
        ))}
      </div>

      <div className="bg-gradient-to-br from-emerald-900 to-emerald-950/80 p-6 text-white md:rounded-r-3xl flex flex-col justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-300/80 mb-3">Learn with LinkHub</p>
          <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
            <div className="aspect-[4/3] rounded-xl bg-emerald-800/40 mb-3 flex items-center justify-center text-4xl">🌸</div>
            <p className="font-bold text-sm">{LEARN_FEATURED.courseName}</p>
            <p className="text-emerald-300 text-sm">{LEARN_FEATURED.price}</p>
          </div>
        </div>
        <Link
          href={LEARN_FEATURED.href}
          className="mt-4 inline-flex items-center justify-center w-full text-sm font-bold bg-white text-emerald-900 py-2.5 rounded-full hover:bg-emerald-50 transition-colors btn-polish"
        >
          {LEARN_FEATURED.cta}
        </Link>
      </div>
    </div>
  );
}

const PANELS = {
  products: ProductsPanel,
  templates: TemplatesPanel,
  marketplace: MarketplacePanel,
  learn: LearnPanel,
};

export default function NavMegaMenu({ type }) {
  const Panel = PANELS[type];
  if (!Panel) return null;

  return (
    <div className="w-full">
      <div className="bg-slate-900/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-slate-800/90 ring-1 ring-white/5">
        <Panel />
      </div>
    </div>
  );
}
