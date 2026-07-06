"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { createClient } from '../../lib/supabase/client';
import { getTheme } from '../../lib/themes';
import { isThemePremiumSync, PREMIUM_UPGRADE_MESSAGE } from '../../lib/templates';
import { templateToSelectorItem, resolveStoredThemeName } from '../../lib/platform-templates';
import { buildLinkInsertPayload, buildLinkUpdatePayload, toIsoOrNull } from '../../lib/links';
import { resolveProfileAppearance, parseThemeSettings, AVATAR_RADIUS_OPTIONS } from '../../lib/theme-settings';
import DraggablePreviewLinks from '../../components/dashboard/DraggablePreviewLinks';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  Settings,
  LogOut,
  Share2,
  Globe,
  Smartphone,
  Link2,
  Palette,
  BarChart3,
  Users,
  MousePointerClick,
  Eye,
  AlertCircle,
  Upload,
  Loader2,
  ChevronDown,
  ChevronUp,
  Shield
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { upsertSocialProfile, deleteSocialProfile } from '../../lib/social-profiles';

import AddLinkForm from '../../components/AddLinkForm';
import LinkCard from '../../components/LinkCard';
import LinkPresetPicker from '../../components/LinkPresetPicker';
import ThemeCustomizer from '../../components/ThemeCustomizer';
import SocialIconForm from '../../components/SocialIconForm';
import AnalyticsChart from '../../components/AnalyticsChart';
import ShareModal from '../../components/ShareModal';
import { useProfileAnalytics } from '../../hooks/useProfileAnalytics';

export default function DashboardClient({
  profile,
  initialLinks,
  initialSocialLinks,
  analyticsData,
  platformTemplates = [],
  linkPresets = [],
}) {
  const supabase = createClient();

  const [showShareModal, setShowShareModal] = useState(false);
  const {
    analytics,
    viewCount: totalViews,
    uniqueVisitorCount: uniqueVisitors,
    clickCount: totalClicks,
    uniqueClickCount: uniqueClicks,
  } = useProfileAnalytics(profile, analyticsData);
  const [links, setLinks] = useState(initialLinks);
  const [socialLinks, setSocialLinks] = useState(initialSocialLinks);

  // Profile Edit States
  const [displayName, setDisplayName] = useState(profile.display_name || '');
  const [bio, setBio] = useState(profile.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url || '');
  const [buttonStyle, setButtonStyle] = useState(profile.button_style || 'rounded');
  const [theme, setTheme] = useState(() => {
    if (profile.theme?.trim().startsWith('{')) return 'custom';
    return resolveStoredThemeName(profile.theme) || profile.theme || '';
  });
  
  // Custom Color States
  const [customBg, setCustomBg] = useState(() => {
    if (profile.theme?.trim().startsWith('{')) {
      return getTheme(profile.theme).bg;
    }
    return '#ffffff';
  });
  const [customText, setCustomText] = useState(() => {
    if (profile.theme?.trim().startsWith('{')) {
      return getTheme(profile.theme).text;
    }
    return '#111111';
  });
  const [customButton, setCustomButton] = useState(() => {
    if (profile.theme?.trim().startsWith('{')) {
      return getTheme(profile.theme).button;
    }
    return '#000000';
  });
  const [customButtonText, setCustomButtonText] = useState(() => {
    if (profile.theme?.trim().startsWith('{')) {
      return getTheme(profile.theme).buttonText;
    }
    return '#ffffff';
  });

  const [isCustomTheme, setIsCustomTheme] = useState(() => {
    return !!profile.theme?.trim().startsWith('{');
  });

  const [themeSettings, setThemeSettings] = useState(() => parseThemeSettings(profile.theme_settings));

  // UI state variables
  const [savingProfile, setSavingProfile] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newType, setNewType] = useState('link');
  const [addingLink, setAddingLink] = useState(false);

  const [editingLinkId, setEditingLinkId] = useState(null);
  const [savingLink, setSavingLink] = useState(false);

  const [editingSocialPlatform, setEditingSocialPlatform] = useState(null);
  const [socialInputUrl, setSocialInputUrl] = useState('');
  const [savingSocial, setSavingSocial] = useState(false);

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [recentlyAddedId, setRecentlyAddedId] = useState(null);
  const [deletingLinkId, setDeletingLinkId] = useState(null);

  // Accordion Expand States
  const [showSocialSection, setShowSocialSection] = useState(false);
  const [showAnalyticsSection, setShowAnalyticsSection] = useState(true);

  // Real-time subscription handled by useProfileAnalytics

  // Sync click counts to links array dynamically based on analytics state
  const linksWithClicks = links.map((link) => {
    const clickCount = analytics.filter(
      (e) => e.event_type === 'click' && e.link_id === link.id
    ).length;
    return { ...link, clicks: clickCount };
  });

  const handleLogout = async () => {
    setLoggingOut(true);
    window.location.href = '/api/auth/signout';
  };

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const arrayMove = (array, from, to) => {
    const newArray = array.slice();
    newArray.splice(to < 0 ? newArray.length + to : to, 0, newArray.splice(from, 1)[0]);
    return newArray;
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = links.findIndex((item) => item.id === active.id);
    const newIndex = links.findIndex((item) => item.id === over.id);
    const reordered = arrayMove(links, oldIndex, newIndex);
    setLinks(reordered);
    const updatedLinks = reordered.map((item, index) => ({ ...item, order: index }));
    const { error } = await supabase.from('links').upsert(
      updatedLinks.map(({ id, profile_id, title, url, type, is_active, order }) => ({
        id,
        profile_id,
        title,
        url,
        type,
        is_active,
        order,
      }))
    );
    if (error) {
      toast.error('Reorder failed.');
      setLinks(links);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);

    const savedTheme = isCustomTheme
      ? JSON.stringify({ bg: customBg, text: customText, button: customButton, buttonText: customButtonText })
      : theme;

    if (!isCustomTheme && !profile.is_premium && isThemePremiumSync(savedTheme, platformTemplates)) {
      toast.error(PREMIUM_UPGRADE_MESSAGE);
      setSavingProfile(false);
      return;
    }

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          display_name: displayName.trim(),
          bio: bio.trim(),
          theme: savedTheme,
          button_style: buttonStyle,
          theme_settings: themeSettings,
        })
        .eq('id', profile.id);

      if (error) throw error;
      toast.success('Profile updated successfully!');
    } catch (err) {
      const message = /premium/i.test(err.message || '')
        ? PREMIUM_UPGRADE_MESSAGE
        : (err.message || 'Something went wrong.');
      toast.error(message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddLink = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newUrl.trim()) return;
    setAddingLink(true);
    const order = links.length > 0 ? Math.max(...links.map((l) => l.order || 0)) + 1 : 0;
    let formattedUrl = newUrl.trim();
    if (!/^https?:\/\//i.test(formattedUrl)) formattedUrl = `https://${formattedUrl}`;
    try {
      // Check blacklist before adding
      const { data: blacklist } = await supabase
        .from('blacklisted_domains')
        .select('domain');
      if (blacklist && blacklist.length > 0) {
        const matchesBlacklist = blacklist.some((b) => formattedUrl.toLowerCase().includes(b.domain));
        if (matchesBlacklist) {
          toast.error('This link contains a domain blocked by platform security guidelines.');
          setAddingLink(false);
          return;
        }
      }

      const { data, error } = await supabase
        .from('links')
        .insert(buildLinkInsertPayload(profile.id, {
          title: newTitle.trim(),
          url: formattedUrl,
          type: newType,
        }, order))
        .select()
        .single();
      if (error) throw error;
      setRecentlyAddedId(data.id);
      setLinks([...links, data]);
      setNewTitle('');
      setNewUrl('');
      setNewType('link');
      toast.success('Link added!');
      setTimeout(() => setRecentlyAddedId(null), 400);
    } catch (err) {
      toast.error(err.message || 'Something went wrong.');
    } finally {
      setAddingLink(false);
    }
  };

  const handleAddPreset = async (preset, userUrl) => {
    const trimmed = (userUrl || '').trim();
    if (!trimmed) {
      toast.error('Please enter your profile URL.');
      return;
    }

    setAddingLink(true);
    const order = links.length > 0 ? Math.max(...links.map((l) => l.order || 0)) + 1 : 0;
    let formattedUrl = trimmed;
    if (!/^https?:\/\//i.test(formattedUrl)) formattedUrl = `https://${formattedUrl}`;

    try {
      const { data: blacklist } = await supabase
        .from('blacklisted_domains')
        .select('domain');
      if (blacklist && blacklist.length > 0) {
        const matchesBlacklist = blacklist.some((b) => formattedUrl.toLowerCase().includes(b.domain));
        if (matchesBlacklist) {
          toast.error('This link contains a domain blocked by platform security guidelines.');
          setAddingLink(false);
          return;
        }
      }

      const { data, error } = await supabase
        .from('links')
        .insert(buildLinkInsertPayload(profile.id, {
          title: preset.name,
          url: formattedUrl,
          icon: preset.icon,
          category: preset.category,
          type: 'link',
        }, order))
        .select()
        .single();
      if (error) throw error;
      setRecentlyAddedId(data.id);
      setLinks([...links, data]);
      toast.success(`${preset.name} link added!`);
      setTimeout(() => setRecentlyAddedId(null), 400);
    } catch (err) {
      toast.error(err.message || 'Failed to add preset.');
    } finally {
      setAddingLink(false);
    }
  };

  const handleToggleActive = async (link) => {
    const nextActive = !link.is_active;
    setLinks(links.map((l) => (l.id === link.id ? { ...l, is_active: nextActive } : l)));
    const { error } = await supabase
      .from('links')
      .update({ is_active: nextActive })
      .eq('id', link.id);
    if (error) {
      toast.error('Something went wrong.');
      setLinks(links.map((l) => (l.id === link.id ? { ...l, is_active: link.is_active } : l)));
    }
  };

  const handleDeleteLink = async (linkId) => {
    if (!confirm('Delete this link?')) return;
    if (deletingLinkId) return;
    const prev = links;
    setDeletingLinkId(linkId);
    setLinks(links.filter((l) => l.id !== linkId));
    const { error } = await supabase.from('links').delete().eq('id', linkId);
    if (error) {
      toast.error('Something went wrong.');
      setLinks(prev);
    } else {
      toast.success('Link deleted!');
    }
    setDeletingLinkId(null);
  };

  const startEditingLink = (link) => {
    setEditingLinkId(link.id);
  };

  const handleSaveEditLink = async (e, form) => {
    e.preventDefault();
    if (!form.title?.trim() || !form.url?.trim()) return;
    setSavingLink(true);
    let formattedUrl = form.url.trim();
    if (!/^https?:\/\//i.test(formattedUrl)) formattedUrl = `https://${formattedUrl}`;
    try {
      const { data: blacklist } = await supabase.from('blacklisted_domains').select('domain');
      if (blacklist?.some((b) => formattedUrl.toLowerCase().includes(b.domain))) {
        toast.error('This link contains a domain blocked by platform security guidelines.');
        setSavingLink(false);
        return;
      }

      const payload = buildLinkUpdatePayload({
        ...form,
        url: formattedUrl,
        schedule_start: toIsoOrNull(form.schedule_start),
        schedule_end: toIsoOrNull(form.schedule_end),
        expires_at: toIsoOrNull(form.expires_at),
      });

      const { error } = await supabase.from('links').update(payload).eq('id', editingLinkId);
      if (error) throw error;
      setLinks(links.map((l) => (l.id === editingLinkId ? { ...l, ...payload, url: formattedUrl } : l)));
      setEditingLinkId(null);
      toast.success('Link updated!');
    } catch (err) {
      toast.error(err.message || 'Something went wrong.');
    } finally {
      setSavingLink(false);
    }
  };

  const handlePresetThemeChange = (selectedTheme) => {
    if (!profile.is_premium && isThemePremiumSync(selectedTheme, platformTemplates)) {
      toast.error(PREMIUM_UPGRADE_MESSAGE);
      return;
    }
    setIsCustomTheme(false);
    setTheme(selectedTheme);
  };

  const handleCustomThemeToggle = (checked) => {
    setIsCustomTheme(checked);
    if (checked) {
      setTheme('custom');
    } else {
      setTheme('default');
    }
  };

  const handleSaveSocial = async (platform) => {
    if (!socialInputUrl.trim()) return;
    setSavingSocial(true);
    let formattedUrl = socialInputUrl.trim();
    if (!/^https?:\/\//i.test(formattedUrl)) formattedUrl = `https://${formattedUrl}`;
    try {
      const data = await upsertSocialProfile(supabase, profile.id, platform, formattedUrl);
      const existing = socialLinks.find((s) => s.platform === platform);
      setSocialLinks(
        existing
          ? socialLinks.map((s) => (s.platform === platform ? data : s))
          : [...socialLinks, data]
      );
      setEditingSocialPlatform(null);
      setSocialInputUrl('');
      toast.success('Social link saved!');
    } catch (err) {
      toast.error(err.message || 'Something went wrong.');
    } finally {
      setSavingSocial(false);
    }
  };

  const handleDeleteSocial = async (id, platform) => {
    if (!confirm(`Remove ${platform}?`)) return;
    try {
      await deleteSocialProfile(supabase, id);
      setSocialLinks(socialLinks.filter((s) => s.id !== id));
      toast.success('Removed!');
    } catch {
      toast.error('Something went wrong.');
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image.');
      return;
    }
    setUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload-avatar', { method: 'POST', body: formData });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      if (!data.url) throw new Error('Invalid upload response');
      setAvatarUrl(data.url);
      
      // Update in profiles table as well
      await supabase.from('profiles').update({ avatar_url: data.url }).eq('id', profile.id);
      
      toast.success('Avatar updated!');
    } catch (err) {
      toast.error(err.message || 'Something went wrong.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  // Resolve preview colors dynamically based on state
  const getThemeValues = () => {
    const customColors = isCustomTheme
      ? { bg: customBg, text: customText, button: customButton, buttonText: customButtonText }
      : null;
    const matched = platformTemplates.find(
      (t) => t.name === (resolveStoredThemeName(theme) || theme)
    );

    return resolveProfileAppearance({
      themeStr: isCustomTheme ? JSON.stringify(customColors) : theme,
      activeTemplate: !isCustomTheme ? matched : null,
      customColors,
      themeSettings,
      buttonStyle,
    });
  };

  const previewTheme = getThemeValues();

  const getPreviewBtnClass = () => previewTheme.buttonRadius || 'rounded-full';
  const getPreviewAvatarClass = () => previewTheme.avatarRadius || 'rounded-full';

  const handleLinkPositionsChange = async (linkPositions) => {
    const next = { ...themeSettings, linkPositions, layoutMode: 'free' };
    setThemeSettings(next);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ theme_settings: next })
        .eq('id', profile.id);
      if (error) throw error;
      toast.success('Button position saved', { duration: 1200 });
    } catch {
      toast.error('Could not save layout — click Save Profile Details.');
    }
  };

  const toggleFreeLayout = () => {
    const nextMode = themeSettings.layoutMode === 'free' ? 'stack' : 'free';
    const next = { ...themeSettings, layoutMode: nextMode };
    setThemeSettings(next);
    if (nextMode === 'free') {
      toast.success('Drag mode on — move buttons in the preview', { duration: 2000 });
    }
    supabase.from('profiles').update({ theme_settings: next }).eq('id', profile.id).then(({ error }) => {
      if (error) toast.error('Turn on drag mode, then click Save Profile Details.');
    });
  };

  const setAvatarShape = (avatarRadius) => {
    setThemeSettings((prev) => ({ ...prev, avatarRadius }));
  };

  // Compile daily stats data for chart
  return (
    <div className="min-h-screen bg-slate-950 text-white pb-16">
      {/* Navbar */}
      <nav className="bg-slate-900 border-b border-slate-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-4">
              <Link href="/dashboard" className="flex items-center gap-2 shrink-0 cursor-pointer hover:opacity-80 transition-opacity">
                <div className="bg-indigo-600 p-1.5 rounded-lg text-white flex items-center justify-center">
                  <Share2 size={17} />
                </div>
                <span className="text-base font-bold tracking-tight text-white">Linktree</span>
              </Link>
              <Link href="/" className="text-xs font-semibold text-slate-400 hover:text-white transition-colors py-1 px-2 hover:bg-slate-800 rounded-lg">
                View Site
              </Link>
            </div>

            <div className="flex items-center gap-2">
              {profile.role === 'super_admin' && (
                <Link
                  href="/admin-panel"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-amber-400 hover:text-amber-300 hover:bg-slate-800 transition-colors text-xs font-semibold border border-amber-500/20 bg-amber-500/5 btn-polish cursor-pointer"
                  title="System Admin Panel"
                >
                  <Shield size={14} /> <span className="hidden sm:inline">Admin Panel</span>
                </Link>
              )}
              <button
                onClick={() => setShowShareModal(true)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
              >
                <Globe size={14} /> <span className="hidden sm:inline">Share</span>
              </button>
              <Link
                href="/settings"
                className="inline-flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors text-xs font-medium"
                title="Settings"
              >
                <Settings size={15} /> <span className="hidden sm:inline">Settings</span>
              </Link>
              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="inline-flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors text-xs font-medium disabled:opacity-50"
                title="Log out"
              >
                <LogOut size={15} /> <span className="hidden sm:inline">{loggingOut ? 'Signing out…' : 'Logout'}</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Profile header card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 mb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden bg-slate-800 border-2 border-slate-700 flex items-center justify-center text-lg font-bold uppercase shrink-0">
              {avatarUrl ? (
                <img src={avatarUrl} alt="avatar" className="w-full h-full object-cover" />
              ) : (
                <span className="text-slate-400">
                  {(displayName || profile.username).slice(0, 2).toUpperCase()}
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-white text-sm sm:text-base">{displayName || profile.username}</div>
              <a
                href={`/${profile.username}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-400 text-xs hover:underline"
              >
                /{profile.username}
              </a>
              {bio ? (
                <p className="text-slate-500 text-xs mt-0.5 truncate max-w-xs">{bio}</p>
              ) : (
                <p className="text-slate-600 text-xs mt-0.5 italic">No bio shared yet</p>
              )}
            </div>
            {/* Quick stats */}
            <div className="flex items-center gap-4 sm:gap-5 shrink-0 sm:ml-auto">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-50" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500" />
                  </span>
                  <span className="text-indigo-400 font-extrabold text-xl tabular-nums">{totalViews}</span>
                </div>
                <div className="text-[10px] text-slate-500 flex items-center gap-0.5 mt-0.5"><Eye size={10} /> Views</div>
              </div>
              <div className="w-px h-8 bg-slate-800" />
              <div className="text-center">
                <div className="text-indigo-400 font-extrabold text-xl tabular-nums">{uniqueVisitors}</div>
                <div className="text-[10px] text-slate-500 flex items-center gap-0.5 mt-0.5"><Users size={10} /> Unique</div>
              </div>
              <div className="w-px h-8 bg-slate-800" />
              <div className="text-center">
                <div className="text-indigo-400 font-extrabold text-xl tabular-nums">{totalClicks}</div>
                <div className="text-[10px] text-slate-500 flex items-center gap-0.5 mt-0.5">
                  <MousePointerClick size={10} /> Clicks
                  {uniqueClicks > 0 && (
                    <span className="text-slate-600">({uniqueClicks} unique)</span>
                  )}
                </div>
              </div>
              <div className="w-px h-8 bg-slate-800" />
              <div className="text-center">
                <div className="text-indigo-400 font-extrabold text-xl tabular-nums">
                  {links.filter((l) => l.is_active).length}
                </div>
                <div className="text-[10px] text-slate-500 flex items-center gap-0.5 mt-0.5"><Link2 size={10} /> Active</div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* EDITOR COLUMN (LEFT SIDE) */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-6">
            
            {/* 1. PROFILE UPDATE PANEL */}
            <section id="design" className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-6">
              <h2 className="text-base font-bold flex items-center gap-2 border-b border-slate-800 pb-3">
                <Palette size={18} className="text-indigo-400" />
                Profile Update Panel
              </h2>

              <form onSubmit={handleSaveProfile} className="space-y-4">
                {/* Quick Avatar Upload */}
                <div className="flex items-center gap-4 pb-4 border-b border-slate-800/60">
                  <div className="relative w-16 h-16 rounded-full overflow-hidden bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-lg text-slate-400 uppercase shrink-0">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      (displayName || profile.username).slice(0, 2)
                    )}
                    {uploadingAvatar && (
                      <div className="absolute inset-0 bg-slate-950/70 rounded-full flex items-center justify-center">
                        <Loader2 className="animate-spin text-indigo-400" size={16} />
                      </div>
                    )}
                  </div>
                  <div className="space-y-1 text-left">
                    <div className="text-xs font-bold text-white">Avatar Photo</div>
                    <p className="text-[10px] text-slate-500">Upload a square photo to show on your public profile.</p>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold px-2.5 py-1.5 rounded-lg btn-polish mt-1">
                      <Upload size={11} />
                      <span>Upload Avatar</span>
                      <input type="file" className="hidden" accept="image/*" onChange={handleAvatarUpload} disabled={uploadingAvatar} />
                    </label>
                  </div>
                </div>

                {/* Name & Bio Input Fields */}
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5">Display Name</label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="e.g. Hassan Ahmed"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm input-polish text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5">Bio</label>
                    <textarea
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      rows={3}
                      placeholder="Share a short bio with your audience..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm input-polish text-white resize-none"
                    />
                  </div>
                </div>

                {/* Button Style Selector */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">Button Corner Style</label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { key: 'rounded', label: 'Rounded' },
                      { key: 'soft', label: 'Soft Corners' },
                      { key: 'square', label: 'Square' },
                    ].map((style) => (
                      <button
                        key={style.key}
                        type="button"
                        onClick={() => setButtonStyle(style.key)}
                        className={`py-2 px-3 text-[11px] font-bold border rounded-xl transition-all btn-polish ${
                          buttonStyle === style.key
                            ? 'bg-indigo-600 text-white border-indigo-500 shadow-md'
                            : 'bg-slate-950 text-slate-400 border-slate-850 hover:bg-slate-900'
                        }`}
                      >
                        {style.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Themes & Custom Colors */}
                <div className="pt-2">
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-xs font-semibold text-slate-400">Profile Theme</label>
                    <label className="flex items-center gap-2 text-xs text-indigo-400 cursor-pointer font-medium select-none">
                      <input
                        type="checkbox"
                        checked={isCustomTheme}
                        onChange={(e) => handleCustomThemeToggle(e.target.checked)}
                        className="rounded bg-slate-950 border-slate-850 text-indigo-650 focus:ring-0 cursor-pointer"
                      />
                      Custom Color Palette
                    </label>
                  </div>

                  {/* Preset Themes Selector */}
                  {!isCustomTheme ? (
                    platformTemplates.length === 0 ? (
                      <p className="text-xs text-slate-500 bg-slate-950 border border-dashed border-slate-800 rounded-xl p-4 text-center">
                        No admin templates available yet. Use Custom Color Palette or ask an admin to add themes.
                      </p>
                    ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                      {platformTemplates.map((tpl) => templateToSelectorItem(tpl)).map((item) => (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => handlePresetThemeChange(item.key)}
                          className={`flex flex-col items-center justify-between p-2 rounded-xl border text-center btn-polish transition-all relative ${
                            theme === item.key
                              ? 'border-indigo-500 bg-slate-850 scale-102 shadow-md'
                              : 'border-slate-800 bg-slate-950 hover:bg-slate-900'
                          }`}
                        >
                          {item.isPremium && (
                            <span className="absolute top-1 right-1 bg-purple-500/20 text-purple-400 text-[6px] font-extrabold px-1 rounded border border-purple-500/10">
                              PRO
                            </span>
                          )}
                          <div
                            className="w-full aspect-[2/3] rounded-lg p-1.5 flex flex-col items-center justify-between shadow-inner mb-2"
                            style={{ background: item.bg }}
                          >
                            <div className="w-4 h-4 rounded-full bg-slate-400/20"></div>
                            <div className="w-full space-y-1">
                              <div className="w-full h-1.5 rounded" style={{ backgroundColor: item.button }}></div>
                              <div className="w-full h-1.5 rounded" style={{ backgroundColor: item.button }}></div>
                            </div>
                          </div>
                          <span className="text-[9px] font-bold capitalize text-slate-400 truncate w-full px-1">{item.key}</span>
                        </button>
                      ))}
                    </div>
                    )
                  ) : (
                    /* Custom Color Pickers Panel */
                    <div className="bg-slate-950 border border-slate-850 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="space-y-1">
                        <label className="block text-[10px] text-slate-500 font-bold uppercase">Background</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={customBg}
                            onChange={(e) => setCustomBg(e.target.value)}
                            className="w-7 h-7 bg-transparent border-0 rounded cursor-pointer shrink-0"
                          />
                          <span className="text-[11px] font-mono uppercase">{customBg}</span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[10px] text-slate-500 font-bold uppercase">Text Color</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={customText}
                            onChange={(e) => setCustomText(e.target.value)}
                            className="w-7 h-7 bg-transparent border-0 rounded cursor-pointer shrink-0"
                          />
                          <span className="text-[11px] font-mono uppercase">{customText}</span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[10px] text-slate-500 font-bold uppercase">Button BG</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={customButton}
                            onChange={(e) => setCustomButton(e.target.value)}
                            className="w-7 h-7 bg-transparent border-0 rounded cursor-pointer shrink-0"
                          />
                          <span className="text-[11px] font-mono uppercase">{customButton}</span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[10px] text-slate-500 font-bold uppercase">Button Text</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={customButtonText}
                            onChange={(e) => setCustomButtonText(e.target.value)}
                            className="w-7 h-7 bg-transparent border-0 rounded cursor-pointer shrink-0"
                          />
                          <span className="text-[11px] font-mono uppercase">{customButtonText}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-2">
                  <ThemeCustomizer settings={themeSettings} onChange={setThemeSettings} />
                </div>

                {/* Save Button */}
                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-4 py-2 rounded-xl transition-colors disabled:opacity-50 btn-polish"
                  >
                    {savingProfile ? (
                      <><Loader2 className="animate-spin" size={14} /> Saving...</>
                    ) : (
                      'Save Profile Details'
                    )}
                  </button>
                </div>
              </form>
            </section>

            {/* 2. LINK MANAGER PANEL */}
            <section id="links" className="space-y-4">
              <LinkPresetPicker presets={linkPresets} adding={addingLink} onAddPreset={handleAddPreset} />
              <AddLinkForm
                newTitle={newTitle} setNewTitle={setNewTitle}
                newUrl={newUrl} setNewUrl={setNewUrl}
                newType={newType} setNewType={setNewType}
                addingLink={addingLink} onSubmit={handleAddLink}
              />
              <div className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                    My Links <span className="text-slate-600 font-semibold">({links.length})</span>
                  </h3>
                  {links.length > 1 && (
                    <span className="text-[10px] text-slate-600 flex items-center gap-1">
                      <svg width="10" height="10" viewBox="0 0 16 16" fill="currentColor"><path d="M7 2a1 1 0 011 1v1h2a1 1 0 010 2H6a1 1 0 000 2h4a3 3 0 010 6H9v1a1 1 0 01-2 0v-1H5a1 1 0 010-2h4a1 1 0 000-2H5a3 3 0 010-6h2V3a1 1 0 011-1z"/></svg>
                      Drag handle to reorder
                    </span>
                  )}
                </div>
                {links.length === 0 ? (
                  <div className="text-center py-14 bg-slate-900/50 border border-dashed border-slate-800 rounded-2xl text-slate-500 text-sm space-y-2">
                    <Link2 size={28} className="mx-auto text-slate-700" />
                    <p>No links yet — add your first one above.</p>
                  </div>
                ) : (
                  <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                    <SortableContext items={linksWithClicks.map((l) => l.id)} strategy={verticalListSortingStrategy}>
                      <div className="space-y-3">
                        <AnimatePresence initial={false} mode="popLayout">
                          {linksWithClicks.map((link) => (
                            <LinkCard
                              key={link.id} link={link}
                              isNew={link.id === recentlyAddedId}
                              deletingLink={deletingLinkId === link.id}
                              editingLinkId={editingLinkId}
                              onToggleActive={handleToggleActive}
                              onDelete={handleDeleteLink}
                              onEdit={startEditingLink}
                              onCancelEdit={() => setEditingLinkId(null)}
                              onSaveEdit={handleSaveEditLink}
                              savingLink={savingLink}
                            />
                          ))}
                        </AnimatePresence>
                      </div>
                    </SortableContext>
                  </DndContext>
                )}
              </div>
            </section>

            {/* 3. SOCIAL ICONS PANEL */}
            <section id="social-links" className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <button
                type="button"
                onClick={() => setShowSocialSection(!showSocialSection)}
                className="w-full px-5 py-4 flex items-center justify-between text-left font-bold text-sm bg-slate-900 hover:bg-slate-850/50 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Users size={16} className="text-indigo-400" />
                  Social Icons Panel
                </span>
                {showSocialSection ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              
              {showSocialSection && (
                <div className="p-5 border-t border-slate-850">
                  <SocialIconForm
                    socialLinks={socialLinks}
                    editingSocialPlatform={editingSocialPlatform}
                    setEditingSocialPlatform={setEditingSocialPlatform}
                    socialInputUrl={socialInputUrl}
                    setSocialInputUrl={setSocialInputUrl}
                    savingSocial={savingSocial}
                    onSaveSocial={handleSaveSocial}
                    onDeleteSocial={handleDeleteSocial}
                  />
                </div>
              )}
            </section>

            {/* 4. ANALYTICS CHART PANEL */}
            <section id="analytics" className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <button
                type="button"
                onClick={() => setShowAnalyticsSection(!showAnalyticsSection)}
                className="w-full px-5 py-4 flex items-center justify-between text-left font-bold text-sm bg-slate-900 hover:bg-slate-850/50 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <BarChart3 size={16} className="text-indigo-400" />
                  Analytics Dashboard
                </span>
                {showAnalyticsSection ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>

              {showAnalyticsSection && (
                <div className="p-5 border-t border-slate-850">
                  <AnalyticsChart
                    profile={profile}
                    links={linksWithClicks}
                    analytics={analytics}
                    viewCount={totalViews}
                    uniqueVisitorCount={uniqueVisitors}
                    clickCount={totalClicks}
                  />
                </div>
              )}
            </section>
          </div>

          {/* PHONE PREVIEW FRAME (RIGHT SIDE) */}
          <div className={`lg:col-span-5 xl:col-span-4 hidden lg:block sticky top-24 ${previewTheme.layoutMode === 'free' ? '' : 'select-none'}`}>
            <div className="flex flex-col items-center w-full max-w-[290px]">
              <div className="flex items-center gap-2 mb-3 bg-slate-900 border border-slate-800 px-3 py-1 rounded-full text-xs font-semibold text-slate-400">
                <Smartphone size={11} className="text-indigo-400 animate-pulse" /> Live Interactive Preview
              </div>

              <div className="w-full mb-3 p-3 rounded-xl border border-slate-800 bg-slate-900 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Customize</span>
                  <button
                    type="button"
                    onClick={toggleFreeLayout}
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border transition-colors ${
                      previewTheme.layoutMode === 'free'
                        ? 'border-indigo-500 bg-indigo-600/20 text-indigo-300'
                        : 'border-slate-700 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    {previewTheme.layoutMode === 'free' ? 'Moving: ON' : 'Move buttons'}
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {AVATAR_RADIUS_OPTIONS.map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setAvatarShape(opt.key)}
                      className={`text-[9px] font-semibold px-2 py-1 rounded-md border ${
                        (themeSettings.avatarRadius || 'rounded-full') === opt.key
                          ? 'border-indigo-500 bg-indigo-600/20 text-indigo-300'
                          : 'border-slate-800 text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Phone Frame Chassis */}
              <div className="border-[7px] border-slate-800 bg-slate-950 w-[290px] h-[590px] rounded-[38px] shadow-2xl overflow-hidden relative">
                {/* Dynamic Camera Notch */}
                <div className="absolute top-2 left-1/2 -translate-x-1/2 w-20 h-3.5 bg-slate-800 rounded-full z-20" />

                {/* Profile Public Screen Representation */}
                <div
                  className={`h-full flex flex-col items-center pt-10 pb-4 px-4 transition-all duration-300 ${
                    previewTheme.layoutMode === 'free' ? 'overflow-hidden' : 'overflow-y-auto'
                  }`}
                  style={{ background: previewTheme.bg, color: previewTheme.text, fontFamily: previewTheme.fontFamily }}
                >
                  {/* Avatar */}
                  <div className={`w-[60px] h-[60px] ${getPreviewAvatarClass()} overflow-hidden border border-current/20 flex items-center justify-center text-lg font-bold bg-white/10 mt-2 shadow shrink-0`}>
                    {avatarUrl ? (
                      <img src={avatarUrl} alt="avatar" className="w-full h-full object-cover" />
                    ) : (
                      (displayName || profile.username).slice(0, 2).toUpperCase()
                    )}
                  </div>

                  {/* Display Name */}
                  <h4 className="text-xs font-bold mt-2 text-center truncate w-full px-2">
                    {displayName || `@${profile.username}`}
                  </h4>

                  {/* Bio */}
                  {bio && (
                    <p className="text-[9px] opacity-70 mt-1 text-center max-w-[180px] line-clamp-2 whitespace-pre-wrap">
                      {bio}
                    </p>
                  )}

                  {/* Social links row */}
                  {socialLinks.length > 0 && (
                    <div className="flex justify-center gap-3 mt-3 mb-2 flex-wrap">
                      {socialLinks.map((s) => (
                        <div key={s.id} className="opacity-70">
                          <Share2 size={13} style={{ color: previewTheme.text }} />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Active Links Cards */}
                  <DraggablePreviewLinks
                    links={links}
                    previewTheme={previewTheme}
                    buttonClassName={getPreviewBtnClass()}
                    layoutMode={previewTheme.layoutMode || 'stack'}
                    linkPositions={previewTheme.linkPositions || {}}
                    onLinkPositionsChange={handleLinkPositionsChange}
                  />
                  
                  {/* Footer */}
                  <div className="text-[7px] opacity-40 mt-4">Powered by Linktree</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Share modal */}
      {showShareModal && (
        <ShareModal username={profile.username} onClose={() => setShowShareModal(false)} />
      )}
    </div>
  );
}
