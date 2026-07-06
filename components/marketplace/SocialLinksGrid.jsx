'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Loader2, X, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import LinkIcon from '../LinkIcon';

export default function SocialLinksGrid({
  presets = [],
  isLoggedIn,
  onAdd,
  adding = false,
}) {
  const [pending, setPending] = useState(null);
  const [url, setUrl] = useState('');

  if (!presets.length) return null;

  const openPreset = (preset) => {
    if (!isLoggedIn) return;
    setPending(preset);
    setUrl('');
  };

  const closeModal = () => {
    if (adding) return;
    setPending(null);
    setUrl('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) {
      toast.error('Please enter your profile URL.');
      return;
    }
    const ok = await onAdd(pending, trimmed);
    if (ok) closeModal();
  };

  return (
    <>
      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 md:p-8">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-white">Add more links</h2>
          <p className="text-sm text-slate-400 mt-1">
            Social profiles, portfolios, stores, and more — add any platform as a button on your page.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-3">
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              disabled={adding}
              onClick={() => {
                if (!isLoggedIn) {
                  window.location.href = '/login?next=/marketplace';
                  return;
                }
                openPreset(preset);
              }}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border border-slate-800 bg-slate-950 hover:border-indigo-500/40 hover:bg-slate-900 transition-colors disabled:opacity-50 text-center group"
            >
              <LinkIcon name={preset.icon} size={22} className="text-indigo-400 group-hover:scale-110 transition-transform" />
              <span className="text-[11px] font-semibold text-slate-300 truncate w-full">{preset.name}</span>
            </button>
          ))}
        </div>

        {!isLoggedIn && (
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 pt-6 border-t border-slate-800">
            <p className="text-sm text-slate-500">Sign in to add links directly from Marketplace.</p>
            <Link
              href="/login?next=/marketplace"
              className="inline-flex items-center gap-2 text-sm font-bold text-purple-400 hover:text-purple-300"
            >
              Sign in <ArrowRight size={14} />
            </Link>
          </div>
        )}
      </div>

      {pending && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <LinkIcon name={pending.icon} size={20} className="text-indigo-400" />
                <h3 className="font-bold text-white">Add {pending.name}</h3>
              </div>
              <button type="button" onClick={closeModal} disabled={adding} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder={`Your ${pending.name} URL`}
                autoFocus
                disabled={adding}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white"
              />
              <button
                type="submit"
                disabled={adding}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold disabled:opacity-50"
              >
                {adding ? <Loader2 size={16} className="animate-spin" /> : null}
                Add to my profile
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
