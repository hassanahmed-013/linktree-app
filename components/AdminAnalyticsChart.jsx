'use client';

import { useMemo, useState, useEffect } from 'react';
import {
  BarChart3,
  Eye,
  Users,
  MousePointerClick,
  Percent,
  RefreshCw,
} from 'lucide-react';
import { createClient } from '../lib/supabase/client';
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

export default function AdminAnalyticsChart({
  analytics: initialAnalytics = [],
  totalViews: initialTotalViews = 0,
  totalClicks: initialTotalClicks = 0,
  uniqueVisitors: initialUniqueVisitors = 0,
  visitorHashes = [],
}) {
  const supabase = createClient();
  const [period, setPeriod] = useState('daily');
  const [analytics, setAnalytics] = useState(initialAnalytics);
  const [totalViews, setTotalViews] = useState(initialTotalViews);
  const [totalClicks, setTotalClicks] = useState(initialTotalClicks);
  const [uniqueVisitors, setUniqueVisitors] = useState(initialUniqueVisitors);
  const [knownHashes, setKnownHashes] = useState(() => new Set(visitorHashes));
  const [isLive, setIsLive] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(() => new Date());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const channel = supabase
      .channel('admin-platform-analytics-chart')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'analytics' },
        (payload) => {
          if (!payload.new) return;
          setAnalytics((prev) => [...prev, payload.new]);
          setLastUpdated(new Date());

          if (payload.new.event_type === 'view') {
            setTotalViews((prev) => prev + 1);
            if (payload.new.is_unique && payload.new.visitor_hash) {
              setKnownHashes((prev) => {
                if (prev.has(payload.new.visitor_hash)) return prev;
                const next = new Set(prev);
                next.add(payload.new.visitor_hash);
                setUniqueVisitors(next.size);
                return next;
              });
            }
          }

          if (payload.new.event_type === 'click') {
            setTotalClicks((prev) => prev + 1);
          }
        }
      )
      .subscribe((status) => setIsLive(status === 'SUBSCRIBED'));

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  const chartData = useMemo(
    () => buildAnalyticsTimeSeries(analytics, period),
    [analytics, period]
  );

  const periodTotals = useMemo(
    () => computePeriodTotals(analytics, period),
    [analytics, period]
  );

  const allTimeCtr = computeCTR(totalViews, totalClicks);
  const hasChartData = chartData.some((d) => d.views > 0 || d.clicks > 0);
  const periodLabel = PERIODS.find((p) => p.id === period)?.label || 'Daily';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <BarChart3 size={18} className="text-indigo-400" />
          Platform Analytics
        </h2>
        <div className="flex flex-wrap items-center gap-2">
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
          <span className="text-[10px] text-slate-600 flex items-center gap-1" suppressHydrationWarning>
            <RefreshCw size={9} />
            {mounted
              ? lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
              : '—'}
          </span>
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
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Kpi icon={Eye} label="Views" value={periodTotals.views} sub={`${totalViews.toLocaleString()} all time`} color="text-sky-400" />
        <Kpi icon={Users} label="Unique Visitors" value={periodTotals.uniqueVisitors} sub={`${uniqueVisitors.toLocaleString()} all time`} color="text-indigo-400" />
        <Kpi icon={MousePointerClick} label="Clicks" value={periodTotals.clicks} sub={`${totalClicks.toLocaleString()} all time`} color="text-amber-400" />
        <Kpi icon={Percent} label="CTR" value={`${periodTotals.ctr}%`} sub={`${allTimeCtr}% all time`} color="text-emerald-400" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Panel title={`Views & Visitors — ${periodLabel}`}>
          {!hasChartData ? (
            <p className="text-sm text-slate-500 text-center py-12">No platform traffic recorded yet.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="label" stroke="#475569" fontSize={9} tickLine={false} axisLine={false} />
                  <YAxis stroke="#475569" fontSize={9} tickLine={false} axisLine={false} allowDecimals={false} width={32} />
                  <Tooltip {...tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '10px' }} />
                  <Line type="monotone" dataKey="views" name="Views" stroke="#38bdf8" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="uniqueVisitors" name="Unique Visitors" stroke="#818cf8" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </Panel>

        <Panel title={`Clicks — ${periodLabel}`}>
          {!hasChartData ? (
            <p className="text-sm text-slate-500 text-center py-12">No click data yet.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="label" stroke="#475569" fontSize={9} tickLine={false} axisLine={false} />
                  <YAxis stroke="#475569" fontSize={9} tickLine={false} axisLine={false} allowDecimals={false} width={32} />
                  <Tooltip {...tooltipStyle} />
                  <Bar dataKey="clicks" name="Clicks" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Panel>
      </div>

      <Panel title={`CTR — ${periodLabel}`}>
        {!hasChartData ? (
          <p className="text-sm text-slate-500 text-center py-10">CTR will appear once views are recorded.</p>
        ) : (
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="label" stroke="#475569" fontSize={9} tickLine={false} axisLine={false} />
                <YAxis stroke="#475569" fontSize={9} tickLine={false} axisLine={false} unit="%" width={36} />
                <Tooltip {...tooltipStyle} formatter={(v) => [`${v}%`, 'CTR']} />
                <Line type="monotone" dataKey="ctr" name="CTR" stroke="#34d399" strokeWidth={2} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}
      </Panel>
    </div>
  );
}

function Kpi({ icon: Icon, label, value, sub, color }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
      <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-500 uppercase tracking-wide mb-1">
        <Icon size={11} className={color} />
        {label}
      </div>
      <div className={`text-2xl font-extrabold tabular-nums ${color}`}>{value}</div>
      <div className="text-[10px] text-slate-600 mt-1">{sub}</div>
    </div>
  );
}

function Panel({ title, children }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
      <h3 className="text-sm font-bold text-slate-300 mb-4">{title}</h3>
      {children}
    </div>
  );
}
