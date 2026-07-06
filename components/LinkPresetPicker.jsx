'use client';

import { useState } from 'react';
import LinkIcon from './LinkIcon';
import { Sparkles, Loader2, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function LinkPresetPicker({ presets = [], adding = false, onAddPreset }) {
  const [pending, setPending] = useState(null);
  const [url, setUrl] = useState('');

  if (!presets.length) return null;

  const openPreset = (preset) => {
    setPending(preset);
    setUrl('');
  };

  const closeModal = () => {
    if (adding) return;
    setPending(null);
    setUrl('');
  };

  const handleConfirm = (e) => {
    e.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) {
      toast.error('Please enter your profile URL.');
      return;
    }
    if (trimmed === 'https://' || trimmed === 'http://') {
      toast.error('Please enter a complete URL (e.g. github.com/yourname).');
      return;
    }
    onAddPreset(pending, trimmed);
    setPending(null);
    setUrl('');
  };

  const placeholderFor = (preset) => {
    const base = preset?.default_url || 'https://';
    if (base.includes('github.com')) return 'github.com/yourusername';
    if (base.includes('linkedin.com')) return 'linkedin.com/in/yourname';
    if (base.includes('instagram.com')) return 'instagram.com/yourusername';
    if (base.includes('twitter.com')) return 'twitter.com/yourusername';
    if (base.includes('youtube.com')) return 'youtube.com/@yourchannel';
    if (base.includes('wa.me')) return 'wa.me/1234567890';
    if (base.includes('discord.gg')) return 'discord.gg/yourinvite';
    if (base.includes('tiktok.com')) return 'tiktok.com/@yourusername';
    if (base.includes('t.me')) return 't.me/yourusername';
    return 'yoursite.com/page';
  };

  return (
    <>
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <h2 className="text-base font-bold flex items-center gap-2 mb-1">
          <Sparkles size={18} className="text-purple-400" />
          Professional Link Library
        </h2>
        <p className="text-[11px] text-slate-500 mb-4">Pick a platform, then enter your profile URL.</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              disabled={adding}
              onClick={() => openPreset(preset)}
              className="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-slate-800 bg-slate-950 hover:border-indigo-500/40 hover:bg-slate-900 transition-colors disabled:opacity-50 text-center"
            >
              <LinkIcon name={preset.icon} size={18} className="text-indigo-400" />
              <span className="text-[10px] font-semibold text-slate-300 truncate w-full">{preset.name}</span>
            </button>
          ))}
        </div>
      </div>

      {pending && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <LinkIcon name={pending.icon} size={20} className="text-indigo-400" />
                <h3 className="font-bold text-white">Add {pending.name} link</h3>
              </div>
              <button
                type="button"
                onClick={closeModal}
                disabled={adding}
                className="text-slate-400 hover:text-white disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-slate-400">
              Enter the full URL to your {pending.name} profile or page.
            </p>

            <form onSubmit={handleConfirm} className="space-y-4">
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 mb-1 uppercase">Your URL</label>
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder={placeholderFor(pending)}
                  autoFocus
                  disabled={adding}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white input-polish"
                />
              </div>

              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={adding}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={adding}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold disabled:opacity-50"
                >
                  {adding ? <Loader2 size={14} className="animate-spin" /> : null}
                  Add link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
