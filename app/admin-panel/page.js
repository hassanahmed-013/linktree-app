import { verifySuperAdmin } from '../../lib/adminCheck';
import { measureDatabaseHealth } from '../../lib/admin-health';
import AdminDashboardLive from '../../components/admin/AdminDashboardLive';

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  const { supabase } = await verifySuperAdmin();

  const [
    { count: totalUsers },
    { count: totalLinks },
    { count: totalViews },
    { count: totalClicks },
    { data: recentSignups },
    { count: pendingReportsCount },
    { data: uniqueRows },
  ] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('links').select('*', { count: 'exact', head: true }),
    supabase.from('analytics').select('*', { count: 'exact', head: true }).eq('event_type', 'view'),
    supabase.from('analytics').select('*', { count: 'exact', head: true }).eq('event_type', 'click'),
    supabase
      .from('profiles')
      .select('username, display_name, avatar_url, created_at, role')
      .order('created_at', { ascending: false })
      .limit(5),
    supabase.from('profile_reports').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase
      .from('analytics')
      .select('visitor_hash')
      .eq('event_type', 'view')
      .not('visitor_hash', 'is', null),
  ]);

  const uniqueVisitors = new Set((uniqueRows || []).map((r) => r.visitor_hash)).size;
  const initialHealth = await measureDatabaseHealth(supabase);

  return (
    <div className="p-6 sm:p-8 flex-1">
      <AdminDashboardLive
        initialStats={{
          totalUsers: totalUsers || 0,
          totalLinks: totalLinks || 0,
          totalViews: totalViews || 0,
          totalClicks: totalClicks || 0,
          uniqueVisitors,
          visitorHashes: (uniqueRows || []).map((r) => r.visitor_hash),
        }}
        recentSignups={recentSignups || []}
        pendingReportsCount={pendingReportsCount || 0}
        initialHealth={initialHealth}
      />
    </div>
  );
}
