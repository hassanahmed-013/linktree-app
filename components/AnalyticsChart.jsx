'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { createClient } from '../lib/supabase/client';
import {
  BarChart3,
  MousePointerClick,
  RefreshCw,
  Eye,
  Users,
  Percent,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  Legend,
  ComposedChart,
} from 'recharts';
import {
  buildAnalyticsTimeSeries,
  computePeriodTotals,
  computeCTR,
} from '../lib/analytics-charts';

const PERIODS = [
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
];

const tooltipStyle = {
  contentStyle: {
    backgroundColor: '#0f172a',
    borderColor: '#334155',
    borderRadius: '10px',
    fontSize: '11px',
  },
  labelStyle: { color: '#94a3b8' },
};

export default function AnalyticsChart({
  profile,
  links: initialLinks,
  analytics = [],
  viewCount = 0,
  uniqueVisitorCount = 0,
  clickCount = 0,
}) {
  const supabase = createClient();
  const [links, setLinks] = useState(initialLinks);
  const [period, setPeriod] = useState('daily');
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [isLive, setIsLive] = useState(false);

  const refreshLinks = useCallback(async () => {
    const { data } = await supabase
      .from('links')
      .select('*')
      .eq('profile_id', profile.id)
      .order('order', { ascending: true });
    if (data) setLinks(data);
  }, [profile.id, supabase]);

  useEffect(() => {
    const profileChannel = supabase
      .channel(`analytics-profile-${profile.id}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'profiles', filter: `id=eq.${profile.id}` },
        () => setLastUpdated(new Date())
      )
      .subscribe((status) => setIsLive(status === 'SUBSCRIBED'));

    const linksChannel = supabase
      .channel(`analytics-links-${profile.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'links', filter: `profile_id=eq.${profile.id}` },
        () => {
          refreshLinks();
          setLastUpdated(new Date());
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(profileChannel);
      supabase.removeChannel(linksChannel);
    };
  }, [profile.id, refreshLinks, supabase]);

  useEffect(() => {
    setLastUpdated(new Date());
  }, [analytics.length]);

  const chartData = useMemo(
    () => buildAnalyticsTimeSeries(analytics, period),
    [analytics, period]
  );

  const periodTotals = useMemo(
    () => computePeriodTotals(analytics, period),
    [analytics, period]
  );

  const allTimeCtr = computeCTR(viewCount, clickCount);
  const sortedLinks = [...links].sort((a, b) => (b.clicks || 0) - (a.clicks || 0));
  const hasChartData = chartData.some((d) => d.views > 0 || d.clicks > 0);

  const formatTime = (d) =>
    d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  const periodLabel = PERIODS.find((p) => p.id === period)?.label || 'Daily';

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <BarChart3 size={20} className="text-indigo-400" />
            Analytics Dashboard
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Views, visitors, clicks, and CTR — {periodLabel.toLowerCase()} breakdown.
          </p>
        </div>
        <div className="flex flex-col items-end gap-2 shrink-0">
          <div className="flex bg-slate-950 border border-slate-800 rounded-xl p-1 gap-1">
            {PERIODS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriod(p.id)}
                className={`px-3 py-1.5 text-[10px] font-bold rounded-lg transition-colors uppercase tracking-wide ${
                  period === p.id
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <div
              className={`flex items-center gap-1.5 text-[10px] font-semibold px-2 py-1 rounded-full border ${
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
            <span className="text-[10px] text-slate-600 flex items-center gap-1">
              <RefreshCw size={9} /> {formatTime(lastUpdated)}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          icon={Eye}
          label="Views"
          value={periodTotals.views}
          sub={`${viewCount.toLocaleString()} all time`}
          color="text-indigo-400"
        />
        <StatCard
          icon={Users}
          label="Unique Visitors"
          value={periodTotals.uniqueVisitors}
          sub={`${uniqueVisitorCount.toLocaleString()} all time`}
          color="text-sky-400"
        />
        <StatCard
          icon={MousePointerClick}
          label="Clicks"
          value={periodTotals.clicks}
          sub={`${clickCount.toLocaleString()} all time`}
          color="text-amber-400"
        />
        <StatCard
          icon={Percent}
          label="CTR"
          value={`${periodTotals.ctr}%`}
          sub={`${allTimeCtr}% all time`}
          color="text-emerald-400"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <ChartPanel title={`Views & Unique Visitors — ${periodLabel}`}>
          {!hasChartData ? (
            <EmptyChart username={profile.username} />
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="label" stroke="#475569" fontSize={9} tickLine={false} axisLine={false} />
                  <YAxis stroke="#475569" fontSize={9} tickLine={false} axisLine={false} allowDecimals={false} width={28} />
                  <Tooltip {...tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '10px' }} />
                  <Line type="monotone" dataKey="views" name="Views" stroke="#6366f1" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="uniqueVisitors" name="Unique Visitors" stroke="#38bdf8" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartPanel>

        <ChartPanel title={`Link Clicks — ${periodLabel}`}>
          {!hasChartData ? (
            <EmptyChart username={profile.username} />
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} barSize={period === 'daily' ? 10 : 18}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="label" stroke="#475569" fontSize={9} tickLine={false} axisLine={false} />
                  <YAxis stroke="#475569" fontSize={9} tickLine={false} axisLine={false} allowDecimals={false} width={28} />
                  <Tooltip {...tooltipStyle} />
                  <Bar dataKey="clicks" name="Clicks" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartPanel>
      </div>

      <ChartPanel title={`Click-Through Rate (CTR) — ${periodLabel}`}>
        {!hasChartData ? (
          <EmptyChart username={profile.username} />
        ) : (
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="label" stroke="#475569" fontSize={9} tickLine={false} axisLine={false} />
                <YAxis stroke="#475569" fontSize={9} tickLine={false} axisLine={false} unit="%" width={32} />
                <Tooltip {...tooltipStyle} formatter={(v) => [`${v}%`, 'CTR']} />
                <Line type="monotone" dataKey="ctr" name="CTR" stroke="#34d399" strokeWidth={2} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}
      </ChartPanel>

      <div>
        <h3 className="text-sm font-bold text-slate-300 mb-3">Per-Link Clicks</h3>
        {sortedLinks.length === 0 ? (
          <div className="text-center py-8 bg-slate-950 border border-slate-800 rounded-xl text-slate-500 text-sm">
            Add links to start tracking clicks.
          </div>
        ) : (
          <div className="space-y-2">
            {sortedLinks.map((link, idx) => {
              const maxClicks = sortedLinks[0]?.clicks || 1;
              const pct = maxClicks > 0 ? Math.round(((link.clicks || 0) / maxClicks) * 100) : 0;
              const active = link.is_active !== false;
              return (
                <div
                  key={link.id}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 space-y-2"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-sm text-white truncate flex items-center gap-2">
                        {idx === 0 && clickCount > 0 && (
                          <span className="text-[9px] px-1.5 py-0.5 bg-amber-900/40 text-amber-400 border border-amber-900/50 rounded-full font-bold uppercase">
                            Top
                          </span>
                        )}
                        {link.title}
                      </div>
                      <div className="text-[11px] text-slate-600 truncate">{link.url}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase ${
                          active
                            ? 'bg-green-950/40 text-green-400 border border-green-900/40'
                            : 'bg-slate-900 text-slate-500 border border-slate-800'
                        }`}
                      >
                        {active ? 'Active' : 'Hidden'}
                      </span>
                      <span className="flex items-center gap-1 text-sm font-bold text-indigo-400 tabular-nums min-w-[2.5rem] justify-end">
                        <MousePointerClick size={13} />
                        {link.clicks || 0}
                      </span>
                    </div>
                  </div>
                  <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full transition-all duration-700"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, sub, color }) {
  return (
    <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
      <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-500 uppercase tracking-wide mb-1">
        <Icon size={11} className={color} />
        {label}
      </div>
      <div className={`text-2xl sm:text-3xl font-extrabold tabular-nums ${color}`}>{value}</div>
      <div className="text-[10px] text-slate-600 mt-1">{sub}</div>
    </div>
  );
}

function ChartPanel({ title, children }) {
  return (
    <div>
      <h3 className="text-sm font-bold text-slate-300 mb-3">{title}</h3>
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">{children}</div>
    </div>
  );
}

function EmptyChart({ username }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 gap-2">
      <Eye size={24} className="text-slate-700" />
      <p className="text-slate-500 text-sm text-center">No traffic in this period yet.</p>
      <p className="text-xs text-slate-600">
        Share <span className="text-indigo-400">/{username}</span> to see charts here.
      </p>
    </div>
  );
}
