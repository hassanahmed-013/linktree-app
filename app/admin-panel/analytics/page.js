import { verifySuperAdmin } from '../../../lib/adminCheck';
import AdminAnalyticsChart from '../../../components/AdminAnalyticsChart';

export const dynamic = 'force-dynamic';

export default async function AdminAnalyticsPage() {
  const { supabase } = await verifySuperAdmin();

  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

  const [
    { data: analytics },
    { count: totalViews },
    { count: totalClicks },
    { data: uniqueRows },
  ] = await Promise.all([
    supabase
      .from('analytics')
      .select('event_type, created_at, visitor_hash')
      .gte('created_at', oneYearAgo.toISOString())
      .order('created_at', { ascending: true }),
    supabase.from('analytics').select('*', { count: 'exact', head: true }).eq('event_type', 'view'),
    supabase.from('analytics').select('*', { count: 'exact', head: true }).eq('event_type', 'click'),
    supabase
      .from('analytics')
      .select('visitor_hash')
      .eq('event_type', 'view')
      .not('visitor_hash', 'is', null),
  ]);

  const uniqueVisitors = new Set((uniqueRows || []).map((r) => r.visitor_hash)).size;

  return (
    <div className="p-6 sm:p-8 space-y-6 flex-1">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">Platform Analytics</h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Aggregate views, visitors, clicks, and CTR across all profiles.
        </p>
      </div>

      <AdminAnalyticsChart
        analytics={analytics || []}
        totalViews={totalViews || 0}
        totalClicks={totalClicks || 0}
        uniqueVisitors={uniqueVisitors}
        visitorHashes={(uniqueRows || []).map((r) => r.visitor_hash)}
      />
    </div>
  );
}
