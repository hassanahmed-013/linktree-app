"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '../../../lib/supabase/client';
import { Globe, Plus, Trash2, Calendar, ShieldAlert, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function BlacklistClient({ initialDomains }) {
  const router = useRouter();
  const [domains, setDomains] = useState(initialDomains);
  const [newDomain, setNewDomain] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const supabase = createClient();

  const handleAddDomain = async (e) => {
    e.preventDefault();

    // 1. Normalize domain name (strip protocols and lower-case)
    const cleanDomain = newDomain
      .trim()
      .toLowerCase()
      .replace(/^(https?:\/\/)?(www\.)?/, '');

    if (!cleanDomain) {
      toast.error('Please enter a valid domain name.');
      return;
    }

    // 2. Validate domain regex format
    const domainRegex = /^[a-zA-Z0-9][a-zA-Z0-9-]{0,61}[a-zA-Z0-9]?\.[a-zA-Z]{2,}$/;
    if (!domainRegex.test(cleanDomain)) {
      toast.error('Invalid domain format. Example: spamwebsite.com');
      return;
    }

    // 3. Avoid duplicates in current state list
    if (domains.some((d) => d.domain === cleanDomain)) {
      toast.error('This domain is already on the blacklist.');
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await supabase
        .from('blacklisted_domains')
        .insert({ domain: cleanDomain })
        .select()
        .single();

      if (error) {
        if (error.code === '23505') {
          throw new Error('This domain has already been blacklisted in the system database.');
        }
        throw error;
      }

      setDomains([data, ...domains]);
      setNewDomain('');
      toast.success(`Domain ${cleanDomain} added to blocklist.`);
      router.refresh();
    } catch (err) {
      toast.error(err.message || 'Failed to blacklist domain.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteDomain = async (domainId, domainName) => {
    if (!confirm(`Are you sure you want to remove ${domainName} from the blacklist?`)) {
      return;
    }

    setDeletingId(domainId);
    try {
      const { error } = await supabase
        .from('blacklisted_domains')
        .delete()
        .eq('id', domainId);

      if (error) throw error;

      setDomains(domains.filter((d) => d.id !== domainId));
      toast.success(`Removed ${domainName} from blocklist.`);
      router.refresh();
    } catch (err) {
      toast.error(err.message || 'Failed to remove domain.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="p-6 sm:p-8 space-y-8 flex-1 text-white max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight flex items-center gap-2">
          <Globe size={22} className="text-indigo-400" />
          Domain Blacklist Settings
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Prevent creators from adding suspicious, spam, or phishing URLs to their profile links.
        </p>
      </div>

      {/* Main Grid: Form + List */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Form Block */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4 h-fit">
          <h2 className="text-sm font-bold text-slate-200">Blacklist New Domain</h2>
          <form onSubmit={handleAddDomain} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">Domain Name</label>
              <input
                type="text"
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value)}
                placeholder="e.g. malicious-site.ru"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-650 input-polish outline-none"
                required
              />
              <span className="text-[10px] text-slate-500 mt-1 block">
                Protocols (http/https) and "www" prefixes are automatically normalized.
              </span>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2 px-3 rounded-xl bg-indigo-650 hover:bg-indigo-600 text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 btn-polish"
            >
              {submitting ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <>
                  <Plus size={13} />
                  Add Domain
                </>
              )}
            </button>
          </form>
        </div>

        {/* List Block */}
        <div className="md:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
          <h2 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            Currently Blocked Domains
            <span className="text-[10px] bg-slate-850 px-2 py-0.5 rounded-full text-slate-400 font-bold">
              {domains.length}
            </span>
          </h2>

          {domains.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs">
              No domains have been blacklisted yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-800/60 max-h-[450px] overflow-y-auto pr-1">
              {domains.map((d) => (
                <div key={d.id} className="py-3 flex items-center justify-between group first:pt-0 last:pb-0">
                  <div className="space-y-0.5">
                    <span className="text-xs font-semibold text-slate-200 font-mono">{d.domain}</span>
                    <span className="text-[9px] text-slate-500 flex items-center gap-1">
                      <Calendar size={10} />
                      Added: {new Date(d.created_at).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </span>
                  </div>
                  <button
                    onClick={() => handleDeleteDomain(d.id, d.domain)}
                    disabled={deletingId !== null}
                    className="p-2 rounded-lg bg-slate-950 border border-slate-850 text-slate-450 hover:text-red-400 hover:border-red-900/30 transition-all"
                    title="Remove from blacklist"
                  >
                    {deletingId === d.id ? (
                      <Loader2 size={12} className="animate-spin" />
                    ) : (
                      <Trash2 size={12} />
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
