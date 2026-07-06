'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Users,
  Link2,
  Eye,
  MousePointerClick,
  Percent,
  Calendar,
  UserCheck,
  AlertTriangle,
  RefreshCw,
  Activity,
  Database,
  Radio,
} from 'lucide-react';
import { usePlatformAnalytics } from '../../hooks/usePlatformAnalytics';

function formatTime(date) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export default function AdminDashboardLive({
  initialStats,
  recentSignups = [],
  pendingReportsCount = 0,
  initialHealth,
}) {
  const [mounted, setMounted] = useState(false);
  const {
    totalViews,
    totalClicks,
    totalUsers,
    totalLinks,
    platformCTR,
    isLive,
    lastUpdated,
  } = usePlatformAnalytics(initialStats);

  const [health, setHealth] = useState(initialHealth);
  const [healthLoading, setHealthLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function pollHealth() {
      setHealthLoading(true);
      try {
        const res = await fetch('/api/admin/health', { cache: 'no-store' });
        if (!cancelled && res.ok) {
          const data = await res.json();
          setHealth(data);
        }
      } catch {
        if (!cancelled) {
          setHealth((prev) => ({ ...prev, ok: false, error: 'Health check failed' }));
        }
      } finally {
        if (!cancelled) setHealthLoading(false);
      }
    }

    pollHealth();
    const interval = setInterval(pollHealth, 30_000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  const stats = [
    {
      name: 'Total Registered Users',
      value: totalUsers,
      icon: Users,
      color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
    },
    {
      name: 'Total Links Created',
      value: totalLinks,
      icon: Link2,
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    },
    {
      name: 'Total Profile Views',
      value: totalViews,
      icon: Eye,
      color: 'text-sky-400 bg-sky-500/10 border-sky-500/20',
    },
    {
      name: 'Total Link Clicks',
      value: totalClicks,
      icon: MousePointerClick,
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    },
    {
      name: 'Platform CTR',
      value: `${platformCTR}%`,
      icon: Percent,
      color: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
    },
  ];

  return (
    <div className="space-y-8">
      {pendingReportsCount > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/30 text-amber-400 p-4 rounded-2xl flex items-center justify-between text-xs sm:text-sm font-semibold animate-pulse">
          <div className="flex items-center gap-2">
            <AlertTriangle size={16} className="text-amber-400 shrink-0" />
            <span>
              Action Required: You have {pendingReportsCount} pending profile reports to review.
            </span>
          </div>
          <Link
            href="/admin-panel/reports"
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3 py-1.5 rounded-xl transition-all text-xs shrink-0"
          >
            Review Queue
          </Link>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">Dashboard Overview</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Live platform metrics from your Supabase database.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div
            className={`flex items-center gap-1.5 text-[10px] font-semibold px-2.5 py-1 rounded-full border ${
              isLive
                ? 'text-green-400 border-green-900/50 bg-green-950/30'
                : 'text-slate-500 border-slate-800 bg-slate-950'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${isLive ? 'bg-green-400 animate-pulse' : 'bg-slate-600'}`}
            />
            {isLive ? 'Live' : 'Connecting…'}
          </div>
          <span className="text-[10px] text-slate-600 flex items-center gap-1" suppressHydrationWarning>
            <RefreshCw size={9} /> Updated {mounted ? formatTime(lastUpdated) : '—'}
          </span>
          <Link
            href="/admin-panel/analytics"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors shrink-0"
          >
            <Eye size={14} /> View Analytics Charts
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {stats.map((stat) => (
          <div
            key={stat.name}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex items-center justify-between"
          >
            <div className="space-y-1">
              <span className="text-[10px] sm:text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                {stat.name}
              </span>
              <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight block tabular-nums">
                {typeof stat.value === 'number' ? stat.value.toLocaleString() : stat.value}
              </span>
            </div>
            <div className={`p-3 rounded-xl border flex items-center justify-center shrink-0 ${stat.color}`}>
              <stat.icon size={22} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2 pb-3 border-b border-slate-800">
            <UserCheck size={18} className="text-indigo-400" />
            Recent Platform Registrations
          </h2>

          <div className="divide-y divide-slate-800">
            {recentSignups.length > 0 ? (
              recentSignups.map((user) => (
                <div key={user.username} className="py-4 flex items-center justify-between first:pt-0 last:pb-0">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-xs uppercase text-slate-300">
                      {user.avatar_url ? (
                        <img src={user.avatar_url} alt="avatar" className="w-full h-full object-cover rounded-full" />
                      ) : (
                        (user.display_name || user.username).slice(0, 2)
                      )}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white">
                        {user.display_name || user.username}
                      </div>
                      <a
                        href={`/${user.username}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-indigo-400 hover:underline"
                      >
                        @{user.username}
                      </a>
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <span className="inline-flex items-center gap-1.5 text-[10px] text-slate-400 font-semibold bg-slate-950 border border-slate-850 px-2 py-0.5 rounded-md">
                      <Calendar size={11} />
                      {new Date(user.created_at).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                    {user.role === 'super_admin' && (
                      <span className="block text-[8px] font-bold text-red-400 uppercase tracking-widest mt-0.5">
                        Admin
                      </span>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500 py-6 text-center">No registrants found on this system.</p>
            )}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2 pb-3 border-b border-slate-800">
            <Activity size={18} className="text-emerald-400" />
            System Health
          </h2>
          <div className="space-y-3 text-sm text-slate-300">
            <HealthRow
              label="Realtime Feed"
              icon={Radio}
              value={isLive ? 'Connected' : 'Connecting…'}
              valueClass={isLive ? 'text-green-400' : 'text-amber-400'}
              pulse={isLive}
            />
            <HealthRow
              label="Database"
              icon={Database}
              value={health?.ok ? 'Operational' : 'Unreachable'}
              valueClass={health?.ok ? 'text-green-400' : 'text-red-400'}
            />
            <HealthRow
              label="Query Latency"
              icon={Activity}
              value={
                healthLoading && !health?.latencyMs
                  ? 'Measuring…'
                  : health?.latencyMs != null
                    ? `${health.latencyMs} ms`
                    : '—'
              }
              valueClass={
                health?.latencyMs != null && health.latencyMs < 500
                  ? 'text-emerald-400'
                  : 'text-amber-400'
              }
            />
            {health?.checkedAt && (
              <p className="text-[10px] text-slate-600 pt-1" suppressHydrationWarning>
                Last health check: {mounted ? formatTime(new Date(health.checkedAt)) : '—'}
                {health.error ? ` — ${health.error}` : ''}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function HealthRow({ label, icon: Icon, value, valueClass, pulse }) {
  return (
    <div className="flex justify-between items-center bg-slate-950 border border-slate-850 p-3 rounded-xl">
      <span className="text-slate-400 text-xs flex items-center gap-1.5">
        <Icon size={12} />
        {label}
      </span>
      <span className={`flex items-center gap-1.5 text-xs font-bold uppercase ${valueClass}`}>
        {pulse && <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />}
        {value}
      </span>
    </div>
  );
}
