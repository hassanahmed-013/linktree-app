import { createClient } from '../../../lib/supabase/server';
import { verifySuperAdmin } from '../../../lib/adminCheck';
import ReportsClient from './ReportsClient';

export const dynamic = 'force-dynamic';

export default async function ReportsPage() {
  // 1. Enforce super admin check
  const { supabase } = await verifySuperAdmin();

  // 2. Fetch pending reports from database
  const { data: reports, error } = await supabase
    .from('profile_reports')
    .select('*')
    .eq('status', 'pending')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error loading profile reports:', error);
  }

  return <ReportsClient initialReports={reports || []} />;
}
