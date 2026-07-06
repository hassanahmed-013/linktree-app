'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Search, User, Zap, Radio, Loader2, Link2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { createClient } from '../../lib/supabase/client';
import { buildLinkInsertPayload } from '../../lib/links';
import { EMBED_INTEGRATIONS } from '../../lib/marketplace-integrations';
import { isEmbedType } from '../../lib/embed-types';
import EmbedIntegrationCard from '../../components/marketplace/EmbedIntegrationCard';

export default function MarketplaceClient({
  profiles,
  initialTab = 'embeds',
  isLoggedIn = false,
  profile = null,
  initialLinks = [],
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [query, setQuery] = useState('');
  const [allLinks, setAllLinks] = useState(initialLinks);
  const [addingType, setAddingType] = useState(null);
  const [removingId, setRemovingId] = useState(null);

  const supabase = createClient();

  const embedLinks = useMemo(() => allLinks.filter((l) => isEmbedType(l.type)), [allLinks]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return profiles;
    return profiles.filter(
      (p) =>
        p.username?.toLowerCase().includes(q) ||
        p.display_name?.toLowerCase().includes(q) ||
        p.bio?.toLowerCase().includes(q)
    );
  }, [profiles, query]);

  const refreshLinks = useCallback(async () => {
    if (!profile?.id) return;
    const { data } = await supabase
      .from('links')
      .select('*')
      .eq('profile_id', profile.id)
      .order('order', { ascending: true });
    setAllLinks(data || []);
  }, [profile?.id, supabase]);

  useEffect(() => {
    if (!profile?.id) return undefined;

    const channel = supabase
      .channel(`marketplace-links-${profile.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'links',
          filter: `profile_id=eq.${profile.id}`,
        },
        () => {
          refreshLinks();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [profile?.id, refreshLinks, supabase]);

  const linksByType = useMemo(() => {
    const map = {};
    EMBED_INTEGRATIONS.forEach((integration) => {
      map[integration.type] = [];
    });
    embedLinks.forEach((link) => {
      if (map[link.type]) map[link.type].push(link);
    });
    return map;
  }, [embedLinks]);

  const nextOrder = () =>
    allLinks.length > 0 ? Math.max(...allLinks.map((l) => l.order || 0)) + 1 : 0;

  const handleAddEmbed = async ({ type, title, url }) => {
    if (!profile?.id) {
      toast.error('Sign in to add embeds to your profile.');
      return false;
    }

    setAddingType(type);
    try {
      const { data, error } = await supabase
        .from('links')
        .insert(buildLinkInsertPayload(profile.id, { title, url, type }, nextOrder()))
        .select()
        .single();

      if (error) throw error;

      setAllLinks((prev) => [...prev, data]);
      toast.success('Added to your profile — check your public page!');
      return true;
    } catch (err) {
      toast.error(err.message || 'Could not add embed.');
      return false;
    } finally {
      setAddingType(null);
    }
  };

  const handleRemoveEmbed = async (linkId) => {
    if (!confirm('Remove this embed from your profile?')) return;
    setRemovingId(linkId);
    try {
      const { error } = await supabase.from('links').delete().eq('id', linkId);
      if (error) throw error;
      setAllLinks((prev) => prev.filter((l) => l.id !== linkId));
      toast.success('Removed from your profile.');
    } catch (err) {
      toast.error(err.message || 'Could not remove embed.');
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <>
      <div className="max-w-4xl mb-10">
        <p className="text-xs font-bold uppercase tracking-widest text-purple-400 mb-3">
          Marketplace &amp; Integrations
        </p>
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white">
          Power up your link page
        </h1>
        <p className="text-slate-400 mt-4 text-lg leading-relaxed">
          Add social media embeds that play directly on your public profile — videos, music, streams, and posts.
        </p>
        {isLoggedIn && profile?.username && (
          <div className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/25 text-sm">
            <Radio size={14} className="text-purple-400 animate-pulse" />
            <span className="text-slate-300">
              Editing <strong className="text-white">@{profile.username}</strong>
            </span>
            <Link href="/dashboard#links" className="text-purple-400 font-semibold hover:text-purple-300 ml-1">
              Dashboard →
            </Link>
          </div>
        )}
      </div>

      <div className="flex border-b border-slate-800 mb-10 gap-6">
        <button
          type="button"
          onClick={() => setActiveTab('embeds')}
          className={`pb-4 text-sm font-bold border-b-2 transition-all ${
            activeTab === 'embeds' ? 'border-purple-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          App Integrations &amp; Embeds
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('discover')}
          className={`pb-4 text-sm font-bold border-b-2 transition-all ${
            activeTab === 'discover' ? 'border-purple-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Discover Profiles ({profiles.length})
        </button>
      </div>

      {activeTab === 'embeds' && (
        <div className="space-y-10">
          <div>
            <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Zap size={14} className="text-purple-400" /> Social embeds
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
              {EMBED_INTEGRATIONS.map((integration) => (
                <EmbedIntegrationCard
                  key={integration.id}
                  integration={integration}
                  isLoggedIn={isLoggedIn}
                  profileUsername={profile?.username}
                  existingLinks={linksByType[integration.type] || []}
                  onAdd={handleAddEmbed}
                  onRemove={handleRemoveEmbed}
                  adding={addingType === integration.type}
                  removingId={removingId}
                />
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-gradient-to-r from-slate-900 via-purple-950/30 to-slate-900 p-6 md:p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-purple-500/20 flex items-center justify-center text-purple-400 shrink-0">
                  <Link2 size={22} />
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg">How it works</h3>
                  <p className="text-sm text-slate-400 mt-1 max-w-xl">
                    Pick a platform below, paste the URL, preview it live, and publish to your profile instantly.
                  </p>
                </div>
              </div>
              {isLoggedIn ? (
                <Link
                  href={`/${profile?.username || ''}`}
                  target="_blank"
                  className="shrink-0 inline-flex items-center justify-center bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm px-6 py-3 rounded-xl transition-colors"
                >
                  View my live profile
                </Link>
              ) : (
                <Link
                  href="/register"
                  className="shrink-0 inline-flex items-center justify-center bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm px-6 py-3 rounded-xl transition-colors"
                >
                  Create free account
                </Link>
              )}
            </div>
          </div>

          {isLoggedIn && embedLinks.length > 0 && (
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Loader2 size={12} className={addingType ? 'animate-spin text-purple-400' : 'hidden'} />
                {embedLinks.length} active embed{embedLinks.length === 1 ? '' : 's'} on your profile
              </p>
              <p className="text-sm text-slate-400">
                Changes sync to your public page right away. Share{' '}
                <Link href={`/${profile.username}`} className="text-purple-400 hover:underline">
                  /{profile.username}
                </Link>{' '}
                to let visitors watch and listen.
              </p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'discover' && (
        <div className="space-y-6">
          <div className="relative max-w-xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by username or name..."
              className="w-full pl-11 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-full text-white placeholder:text-slate-500 input-polish outline-none"
            />
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-16 bg-slate-900/50 border border-slate-800 rounded-2xl">
              <p className="text-slate-400">
                {profiles.length === 0
                  ? 'No public profiles yet. Be the first to create one!'
                  : 'No profiles match your search.'}
              </p>
              {profiles.length === 0 && (
                <Link href="/register" className="inline-block mt-4 text-purple-400 font-semibold hover:text-purple-300">
                  Create your page →
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((p) => (
                <Link
                  key={p.id}
                  href={`/${p.username}`}
                  className="group bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-purple-500/40 hover:shadow-lg hover:shadow-purple-900/10 transition-all duration-200"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full overflow-hidden bg-slate-850 border border-slate-800 flex items-center justify-center shrink-0">
                      {p.avatar_url ? (
                        <img src={p.avatar_url} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-lg font-bold text-slate-450 uppercase">
                          {(p.display_name || p.username || '?').slice(0, 2)}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-white truncate group-hover:text-purple-300 transition-colors">
                        {p.display_name || `@${p.username}`}
                      </p>
                      <p className="text-sm text-purple-400/80 truncate">@{p.username}</p>
                    </div>
                  </div>
                  {p.bio && (
                    <p className="text-sm text-slate-500 mt-4 line-clamp-2 leading-relaxed">{p.bio}</p>
                  )}
                  <p className="text-xs text-slate-650 mt-3 flex items-center gap-1">
                    <User size={12} />
                    {p.views ?? 0} profile view{(p.views ?? 0) === 1 ? '' : 's'}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
