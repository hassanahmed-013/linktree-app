import { notFound } from 'next/navigation';
import { createClient } from '../../lib/supabase/server';
import { sanitizePublicProfile } from '../../lib/profile-public';
import { filterPublicLinks } from '../../lib/links';
import { resolveStoredThemeName } from '../../lib/platform-templates';
import { themeRowToLegacy } from '../../lib/database/theme-mapper';
import { loadSocialProfiles } from '../../lib/social-profiles';
import { TABLES } from '../../lib/database/tables';
import ProfileClient from './ProfileClient';
import { AlertCircle } from 'lucide-react';

export const dynamic = 'force-dynamic';

function getSiteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
}

async function getProfileData(username) {
  const supabase = createClient();

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', username)
    .maybeSingle();

  if (!profile || profile.status === 'shadow_banned') {
    return null;
  }

  let activeTemplate = null;
  const resolvedThemeName = profile.theme?.trim().startsWith('{')
    ? null
    : resolveStoredThemeName(profile.theme);

  if (resolvedThemeName) {
    try {
      const { data: templ } = await supabase
        .from(TABLES.themes)
        .select('*')
        .eq('name', resolvedThemeName)
        .eq('is_enabled', true)
        .maybeSingle();
      activeTemplate = templ ? themeRowToLegacy(templ) : null;
    } catch (err) {
      console.error('Failed to look up platform template:', err);
    }
  }

  // If profile is suspended, skip loading links and return early
  if (profile.status === 'suspended') {
    return { profile, links: [], socialLinks: [], activeTemplate: null };
  }

  const { data: links } = await supabase
    .from('links')
    .select('*')
    .eq('profile_id', profile.id)
    .eq('is_active', true)
    .order('order', { ascending: true });

  const socialLinks = (await loadSocialProfiles(supabase, profile.id)).filter(
    (s) => s.url && s.url.trim() !== ''
  );

  return {
    profile,
    links: filterPublicLinks(links || []),
    socialLinks: socialLinks || [],
    activeTemplate,
  };
}

export async function generateMetadata({ params }) {
  const { username } = params;
  const supabase = createClient();
  const siteUrl = getSiteUrl();

  const { data: profile } = await supabase
    .from('profiles')
    .select('display_name, bio, avatar_url, status')
    .eq('username', username)
    .maybeSingle();

  if (!profile || profile.status === 'suspended' || profile.status === 'shadow_banned') {
    return {
      title: 'Profile Suspended / Not Found',
    };
  }

  const name = profile.display_name || `@${username}`;
  const description = profile.bio || `Check out ${name}'s links, videos, and social channels.`;
  const imageUrl = profile.avatar_url || `${siteUrl}/og-default.png`;
  const pageUrl = `${siteUrl}/${username}`;

  return {
    title: `${name} | Linktree`,
    description,
    metadataBase: new URL(siteUrl),
    openGraph: {
      type: 'profile',
      url: pageUrl,
      title: `${name} on Linktree`,
      description,
      images: [{ url: imageUrl, width: 1200, height: 630, alt: name }],
      siteName: 'Linktree',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${name} on Linktree`,
      description,
      images: [imageUrl],
    },
  };
}

export default async function ProfilePage({ params }) {
  const data = await getProfileData(params.username);

  if (!data) {
    notFound();
  }

  // Display a suspension warning page if the user is suspended
  if (data.profile.status === 'suspended') {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white p-6">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-4 shadow-2xl">
          <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center mx-auto">
            <AlertCircle size={24} />
          </div>
          <h1 className="text-base font-bold text-slate-100">Account Suspended</h1>
          <p className="text-slate-400 text-xs leading-relaxed">
            This account has been suspended for violating platform guidelines.
          </p>
          <div className="pt-2">
            <a
              href="/"
              className="inline-flex items-center justify-center bg-slate-800 hover:bg-slate-750 text-slate-350 hover:text-white font-bold text-xs px-4 py-2 rounded-xl transition-colors btn-polish"
            >
              Back to Homepage
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ProfileClient
      profile={sanitizePublicProfile(data.profile)}
      profileId={data.profile.id}
      links={data.links}
      socialLinks={data.socialLinks}
      activeTemplate={data.activeTemplate}
      trackViews={data.profile.status === 'active'}
    />
  );
}
