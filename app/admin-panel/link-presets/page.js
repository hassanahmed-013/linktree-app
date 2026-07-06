import { createClient } from '../../../lib/supabase/server';
import { verifySuperAdmin } from '../../../lib/adminCheck';
import LinkPresetsAdminClient from './LinkPresetsAdminClient';

export const dynamic = 'force-dynamic';

export default async function LinkPresetsAdminPage() {
  await verifySuperAdmin();
  const supabase = createClient();

  const { data: presets } = await supabase
    .from('link_presets')
    .select('*')
    .order('sort_order', { ascending: true });

  return <LinkPresetsAdminClient initialPresets={presets || []} />;
}
