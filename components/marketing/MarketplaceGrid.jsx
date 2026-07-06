'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { MARKETPLACE_APPS } from '../../lib/marketing-data';

const ICON_MAP = {
  youtube: '▶',
  instagram: '◎',
  tiktok: '♪',
  spotify: '♫',
  twitter: '𝕏',
  linkedin: 'in',
  discord: '◆',
  twitch: '◉',
  github: '⌘',
  pinterest: 'P',
};

export default function MarketplaceGrid({ compact = false }) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return MARKETPLACE_APPS;
    return MARKETPLACE_APPS.filter(
      (app) =>
        app.name.toLowerCase().includes(q) ||
        app.description.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div>
      <div className={`relative max-w-xl ${compact ? 'mx-auto mb-8' : 'mb-10'}`}>
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search Link Apps and integrations..."
          className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-full text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 shadow-sm"
        />
      </div>

      <div className={`grid gap-5 ${compact ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'}`}>
        {filtered.map((app) => (
          <div
            key={app.id}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-purple-500/50 transition-all hover:shadow-lg hover:shadow-purple-900/20"
          >
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg mb-4"
              style={{ backgroundColor: app.color }}
            >
              {ICON_MAP[app.icon] || app.name[0]}
            </div>
            <h3 className="font-bold text-white mb-1">{app.name}</h3>
            <p className="text-sm text-slate-400 mb-4 leading-relaxed">{app.description}</p>
            <Link
              href="/dashboard#social-links"
              className="inline-block text-sm font-semibold text-purple-400 hover:text-purple-300 border border-purple-500/40 hover:border-purple-400 px-4 py-2 rounded-full transition-all"
            >
              Add
            </Link>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="text-center text-slate-500 py-8">No apps match your search.</p>
      )}
    </div>
  );
}
