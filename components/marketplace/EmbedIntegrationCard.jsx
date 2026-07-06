'use client';

import { useMemo, useState } from 'react';
import { CheckCircle2, Loader2, ArrowRight, ExternalLink, Trash2 } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import EmbedFrame from '../EmbedFrame';

export default function EmbedIntegrationCard({
  integration,
  isLoggedIn,
  profileUsername,
  existingLinks = [],
  onAdd,
  onRemove,
  adding = false,
  removingId = null,
}) {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');

  const Icon = integration.icon;
  const preview = useMemo(() => integration.getPreview(url), [integration, url]);
  const isValid = integration.validate(url);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) return;
    if (!isValid) {
      toast.error(integration.invalidMessage);
      return;
    }
    const ok = await onAdd({
      type: integration.type,
      title: title.trim() || integration.defaultTitle,
      url: url.trim(),
    });
    if (ok) {
      setTitle('');
      setUrl('');
    }
  };

  return (
    <article
      className={`relative overflow-hidden rounded-3xl border bg-gradient-to-b ${integration.cardGradient} ${integration.borderHover} transition-all duration-300 flex flex-col`}
    >
      <div className="absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-20 pointer-events-none" style={{ background: integration.glowColor }} />

      <div className="p-6 md:p-8 flex-1 flex flex-col gap-5">
        <div className="flex items-start justify-between gap-3">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${integration.iconBg}`}>
            <Icon size={26} className={integration.iconColor} />
          </div>
          {existingLinks.length > 0 && (
            <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${integration.badgeClass}`}>
              {existingLinks.length} live
            </span>
          )}
        </div>

        <div>
          <h2 className="text-xl md:text-2xl font-bold text-white">{integration.title}</h2>
          <p className="text-sm text-slate-400 mt-2 leading-relaxed">{integration.description}</p>
        </div>

        <ul className="space-y-2">
          {integration.bullets.map((bullet) => (
            <li key={bullet} className="flex items-center gap-2 text-xs text-slate-400">
              <CheckCircle2 size={14} className={integration.iconColor} />
              {bullet}
            </li>
          ))}
        </ul>

        {preview && (
          <div className="rounded-xl overflow-hidden border border-white/10 bg-black/40">
            <EmbedFrame type={integration.type} src={preview} title="Preview" />
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-auto space-y-3 pt-4 border-t border-white/10">
          {isLoggedIn ? (
            <>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Link title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={integration.defaultTitle}
                  disabled={adding}
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white input-polish"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Paste URL</label>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder={integration.placeholder}
                  disabled={adding}
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white font-mono input-polish"
                />
              </div>
              <button
                type="submit"
                disabled={adding || !url.trim()}
                className={`w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-colors disabled:opacity-50 ${integration.buttonClass}`}
              >
                {adding ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />}
                Add to my profile
              </button>
              {profileUsername && (
                <Link
                  href={`/${profileUsername}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-300"
                >
                  <ExternalLink size={12} /> View public page
                </Link>
              )}
            </>
          ) : (
            <div className="space-y-3">
              <div className="bg-slate-950/80 rounded-xl p-3 border border-slate-800 font-mono text-[11px] text-slate-500">
                {integration.placeholder}
              </div>
              <Link
                href="/login?next=/marketplace"
                className={`w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold ${integration.buttonClass}`}
              >
                Sign in to add <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </form>

        {existingLinks.length > 0 && (
          <div className="space-y-2 pt-2">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">On your profile</p>
            {existingLinks.map((link) => (
              <div
                key={link.id}
                className="flex items-center justify-between gap-2 bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">{link.title}</p>
                  <p className="text-[10px] text-slate-500 truncate">{link.url}</p>
                </div>
                {isLoggedIn && onRemove && (
                  <button
                    type="button"
                    onClick={() => onRemove(link.id)}
                    disabled={removingId === link.id}
                    className="shrink-0 p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 disabled:opacity-50"
                    title="Remove"
                  >
                    {removingId === link.id ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Trash2 size={14} />
                    )}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
