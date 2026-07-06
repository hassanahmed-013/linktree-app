import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '../../lib/supabase/server';
import { getAuthenticatedProfile } from '../../lib/profile';
import { withTimeout } from '../../lib/timeout';
import { loadPublicTemplates } from '../../lib/platform-templates';
import { loadSocialProfiles } from '../../lib/social-profiles';
import { TABLES } from '../../lib/database/tables';
import DashboardClient from './DashboardClient';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const supabase = createClient();

  let authResult;
  try {
    authResult = await withTimeout(
      getAuthenticatedProfile(supabase),
      12000,
      'Dashboard load timed out'
    );
  } catch (err) {
    redirect('/api/auth/signout');
  }

  const { user, profile, profileError } = authResult;

  if (!user) {
    redirect('/login');
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white p-6">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-4">
          <h1 className="text-xl font-bold text-red-400">Profile setup needed</h1>
          <p className="text-slate-400 text-sm">
            You are signed in, but your profile could not be created. Run the Supabase SQL
            migrations in your project&apos;s <code className="text-indigo-400">supabase/migrations</code> folder.
          </p>
          {profileError?.message && (
            <p className="text-xs text-slate-500 bg-slate-950 border border-slate-800 rounded-lg p-3 font-mono break-all">
              {profileError.message}
            </p>
          )}
          <div className="flex flex-col gap-2 pt-2">
            <Link
              href="/api/auth/signout"
              className="text-sm text-red-400 hover:text-red-300"
            >
              Sign out
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

  // Fetch links, social links, analytics, and templates dynamically
  const [linksResult, socialLinks, analyticsResult, platformTemplates, presetsResult] = await Promise.all([
    supabase.from('links').select('*').eq('profile_id', profile.id).order('order', { ascending: true }),
    loadSocialProfiles(supabase, profile.id),
    supabase
      .from(TABLES.analyticsEvents)
      .select('*')
      .eq('profile_id', profile.id)
      .gte('created_at', oneYearAgo.toISOString())
      .order('created_at', { ascending: true }),
    loadPublicTemplates(supabase),
    supabase.from('link_presets').select('*').eq('is_enabled', true).order('sort_order', { ascending: true }),
  ]);

  return (
    <DashboardClient
      profile={profile}
      initialLinks={linksResult.data || []}
      initialSocialLinks={socialLinks || []}
      analyticsData={analyticsResult.data || []}
      platformTemplates={platformTemplates || []}
      linkPresets={presetsResult.data || []}
    />
  );
}
