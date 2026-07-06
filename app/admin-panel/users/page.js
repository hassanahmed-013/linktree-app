import { verifySuperAdmin } from '../../../lib/adminCheck';
import UsersClient from './UsersClient';

export const dynamic = 'force-dynamic';

export default async function UsersAdminPage() {
  // Server-side auth check
  const { supabase } = await verifySuperAdmin();

  // Load the detailed users list using our security-definer RPC function
  const { data: users, error } = await supabase.rpc('get_users_list');

  if (error) {
    console.error('Failed to load user list in admin panel:', error);
  }

  return (
    <UsersClient initialUsers={users || []} />
  );
}
