import { createClient } from '../../../lib/supabase/server';
import { verifySuperAdmin } from '../../../lib/adminCheck';
import { themeRowToLegacy } from '../../../lib/database/theme-mapper';
import { TABLES } from '../../../lib/database/tables';
import TemplatesAdminClient from './TemplatesAdminClient';

export const dynamic = 'force-dynamic';

export default async function TemplatesAdminPage() {
  // 1. Enforce super admin authentication
  const { supabase } = await verifySuperAdmin();

  // 2. Fetch templates from the database
  let templates = [];
  try {
    const { data, error } = await supabase
      .from(TABLES.themes)
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching themes:', error);
    } else {
      templates = (data || []).map(themeRowToLegacy);
    }
  } catch (err) {
    console.error('Failed to query templates table:', err);
  }

  return <TemplatesAdminClient initialTemplates={templates} />;
}
