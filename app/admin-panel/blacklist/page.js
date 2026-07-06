import { createClient } from '../../../lib/supabase/server';
import { verifySuperAdmin } from '../../../lib/adminCheck';
import BlacklistClient from './BlacklistClient';

export const dynamic = 'force-dynamic';

export default async function BlacklistPage() {
  // 1. Enforce admin authentication
  const { supabase } = await verifySuperAdmin();

  // 2. Retrieve blacklisted domains list
  const { data: domains, error } = await supabase
    .from('blacklisted_domains')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error loading blacklisted domains:', error);
  }

  return <BlacklistClient initialDomains={domains || []} />;
}
