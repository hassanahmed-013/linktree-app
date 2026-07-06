'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Loader2, Lock } from 'lucide-react';
import { PREMIUM_UPGRADE_MESSAGE, PREMIUM_UPGRADE_PATH } from '../../lib/templates';

const DEFAULT_LOGIN_REDIRECT = '/login?redirect=/templates';

export default function ApplyTemplateButton({
  themeKey,
  isLoggedIn,
  isPremiumTemplate = false,
  userIsPremium = false,
  loginRedirect = DEFAULT_LOGIN_REDIRECT,
  className = '',
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const needsUpgrade = isPremiumTemplate && !userIsPremium;

  const handleApply = async () => {
    if (!isLoggedIn) {
      router.push(loginRedirect);
      return;
    }

    if (needsUpgrade) {
      toast.error(PREMIUM_UPGRADE_MESSAGE);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/apply-template', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ theme: themeKey }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (res.status === 403 && data.code === 'PREMIUM_REQUIRED') {
          toast.error(data.error || PREMIUM_UPGRADE_MESSAGE);
        } else if (res.status === 401) {
          router.push(loginRedirect);
        } else {
          toast.error(data.error || 'Something went wrong, please try again.');
        }
        setLoading(false);
        return;
      }

      toast.success('Template applied! Check your dashboard.');
      router.refresh();
      router.push('/dashboard');
    } catch {
      toast.error('Something went wrong, please try again.');
      setLoading(false);
    }
  };

  if (needsUpgrade) {
    return (
      <div className={`flex flex-col gap-2 w-full ${className}`}>
        <button
          type="button"
          onClick={handleApply}
          className="inline-flex items-center justify-center gap-2 text-sm font-semibold bg-slate-800 text-slate-300 px-4 py-2 rounded-full border border-purple-500/30 w-full"
        >
          <Lock size={14} className="text-purple-400" />
          Premium template
        </button>
        <Link
          href={PREMIUM_UPGRADE_PATH}
          className="inline-flex items-center justify-center text-xs font-semibold text-purple-400 hover:text-purple-300 transition-colors"
        >
          Upgrade to unlock →
        </Link>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleApply}
      disabled={loading}
      className={`inline-flex items-center justify-center gap-2 text-sm font-semibold bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-full btn-polish disabled:opacity-50 ${className}`}
    >
      {loading ? <Loader2 className="animate-spin" size={16} /> : null}
      {loading ? 'Applying...' : 'Use this template'}
    </button>
  );
}
