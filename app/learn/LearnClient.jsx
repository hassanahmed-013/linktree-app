'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ChevronDown, BookOpen, Sparkles, Users, ArrowRight } from 'lucide-react';
import { LEARN_GUIDES } from '../../lib/marketing-pages';
import { SUCCESS_STORIES } from '../../lib/marketing-data';

const SECTION_NAV = [
  { id: 'resources', label: 'Resources', icon: BookOpen },
  { id: 'success-stories', label: 'Success Stories', icon: Users },
  { id: 'how-to', label: 'How-to Guides', icon: Sparkles },
];

const RESOURCE_ARTICLES = [
  {
    title: 'Growth strategies for creators',
    summary: 'Tips to turn one link into traffic across every platform.',
    href: '/learn#guide-audience',
  },
  {
    title: 'Analytics that actually matter',
    summary: 'Profile views, clicks, and CTR explained in plain language.',
    href: '/learn#guide-analytics',
  },
  {
    title: 'Theme & branding guide',
    summary: 'Pick a look that matches your audience and brand.',
    href: '/learn#guide-themes',
  },
];

function scrollToHash(hash) {
  if (!hash || typeof window === 'undefined') return;
  const id = hash.replace('#', '');
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

export default function LearnClient() {
  const [openId, setOpenId] = useState(LEARN_GUIDES[0]?.id ?? null);
  const [activeSection, setActiveSection] = useState('resources');

  const applyHash = useCallback(() => {
    const hash = window.location.hash.replace('#', '');
    if (!hash) return;

    const scroll = () => scrollToHash(hash);

    if (hash === 'resources' || hash === 'success-stories' || hash === 'how-to') {
      setActiveSection(hash);
      requestAnimationFrame(() => setTimeout(scroll, 50));
      return;
    }

    if (hash.startsWith('guide-')) {
      const guideId = hash.replace('guide-', '');
      setActiveSection('how-to');
      setOpenId(guideId);
      requestAnimationFrame(() => setTimeout(scroll, 150));
    }
  }, []);

  useEffect(() => {
    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, [applyHash]);

  const jumpTo = (sectionId) => {
    setActiveSection(sectionId);
    window.history.replaceState(null, '', `#${sectionId}`);
    scrollToHash(sectionId);
  };

  return (
    <>
      <div className="max-w-3xl mb-10">
        <p className="text-xs font-bold uppercase tracking-widest text-purple-400 mb-3">Learn</p>
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white">Help center</h1>
        <p className="text-slate-400 mt-4 text-lg leading-relaxed">
          Guides, success stories, and tips to get the most from your link in bio.
        </p>
      </div>

      <nav className="flex flex-wrap gap-2 mb-10">
        {SECTION_NAV.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => jumpTo(id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold border transition-colors ${
              activeSection === id
                ? 'bg-purple-600/20 border-purple-500/50 text-purple-300'
                : 'border-slate-800 text-slate-400 hover:border-slate-700 hover:text-white'
            }`}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </nav>

      <section id="resources" className="scroll-mt-24 mb-16">
        <h2 className="text-xl font-bold text-white mb-2">Resources</h2>
        <p className="text-sm text-slate-400 mb-6">Read our blog-style guides — free, no account required.</p>
        <div className="grid gap-4">
          {RESOURCE_ARTICLES.map((article) => (
            <Link
              key={article.title}
              href={article.href}
              className="block bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-purple-500/40 transition-colors group"
            >
              <p className="font-bold text-white group-hover:text-purple-300 transition-colors">{article.title}</p>
              <p className="text-sm text-slate-500 mt-1">{article.summary}</p>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-purple-400 mt-3">
                Read guide <ArrowRight size={12} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section id="success-stories" className="scroll-mt-24 mb-16">
        <h2 className="text-xl font-bold text-white mb-2">Success Stories</h2>
        <p className="text-sm text-slate-400 mb-6">Real creators using LinkHub to grow their audience.</p>
        <div className="grid gap-4 md:grid-cols-3">
          {SUCCESS_STORIES.map((story) => (
            <blockquote
              key={story.author}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col"
            >
              <p className="text-sm text-slate-300 leading-relaxed flex-1">&ldquo;{story.quote}&rdquo;</p>
              <footer className="mt-4 pt-4 border-t border-slate-800">
                <p className="font-bold text-white text-sm">{story.author}</p>
                <p className="text-xs text-purple-400">{story.role}</p>
              </footer>
            </blockquote>
          ))}
        </div>
        <div className="mt-6">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm px-5 py-2.5 rounded-xl"
          >
            Start your story <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      <section id="how-to" className="scroll-mt-24">
        <h2 className="text-xl font-bold text-white mb-2">How-to Guides</h2>
        <p className="text-sm text-slate-400 mb-6">Step-by-step help for setting up and growing your page.</p>
        <div className="max-w-3xl space-y-3">
          {LEARN_GUIDES.map((guide) => {
            const isOpen = openId === guide.id;
            return (
              <div
                key={guide.id}
                id={`guide-${guide.id}`}
                className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden scroll-mt-28"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : guide.id)}
                  className="w-full flex items-center justify-between gap-4 p-5 text-left hover:bg-slate-800/50 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <BookOpen size={20} className="text-purple-400 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-bold text-white">{guide.title}</h3>
                      <p className="text-sm text-slate-500 mt-0.5">{guide.summary}</p>
                    </div>
                  </div>
                  <ChevronDown
                    size={20}
                    className={`text-slate-500 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pl-12 border-t border-slate-800">
                    <p className="text-slate-400 text-sm leading-relaxed pt-4">{guide.content}</p>
                    {guide.id === 'first-link' && (
                      <Link href="/dashboard#links" className="inline-flex items-center gap-1 text-xs font-bold text-purple-400 mt-4 hover:text-purple-300">
                        Open link manager <ArrowRight size={12} />
                      </Link>
                    )}
                    {guide.id === 'analytics' && (
                      <Link href="/dashboard#analytics" className="inline-flex items-center gap-1 text-xs font-bold text-purple-400 mt-4 hover:text-purple-300">
                        View analytics <ArrowRight size={12} />
                      </Link>
                    )}
                    {guide.id === 'themes' && (
                      <Link href="/templates" className="inline-flex items-center gap-1 text-xs font-bold text-purple-400 mt-4 hover:text-purple-300">
                        Browse templates <ArrowRight size={12} />
                      </Link>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
