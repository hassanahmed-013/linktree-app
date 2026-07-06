import { redirect } from 'next/navigation';
import { getSessionUser } from '../../../lib/auth';
import LoginClient from './LoginClient';

export const dynamic = 'force-dynamic';

export default async function LoginPage({ searchParams }) {
  const { user } = await getSessionUser();
  const redirectTo =
    typeof searchParams?.redirect === 'string' ? searchParams.redirect : '/dashboard';
  const safeRedirect =
    redirectTo.startsWith('/') && !redirectTo.startsWith('//') ? redirectTo : '/dashboard';

  if (user) {
    redirect(safeRedirect);
  }

  return <LoginClient />;
}
