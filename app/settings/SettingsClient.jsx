"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '../../lib/supabase/client';
import { Share2, User, FileText, Upload, Save, AlertCircle, Loader2, LogOut, LayoutDashboard, Settings, CheckCircle, XCircle, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import FadeInMessage from '../../components/FadeInMessage';
import { isValidPublicEmail } from '../../lib/profile-public';

export default function SettingsClient({ profile }) {
  const router = useRouter();
  const supabase = createClient();

  const [username, setUsername] = useState(profile.username || '');
  const [displayName, setDisplayName] = useState(profile.display_name || '');
  const [bio, setBio] = useState(profile.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url || '');
  const [publicEmail, setPublicEmail] = useState(profile.public_email || '');
  const [publicEmailEnabled, setPublicEmailEnabled] = useState(profile.public_email_enabled === true);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState(null);
  const [usernameStatus, setUsernameStatus] = useState(null);
  const checkAbortRef = useRef(null);

  const usernameRegex = /^[a-zA-Z0-9-]+$/;

  useEffect(() => {
    if (username === profile.username) {
      setUsernameStatus('available');
      return;
    }

    if (username.length < 3 || username.length > 30 || !usernameRegex.test(username)) {
      setUsernameStatus(null);
      return;
    }

    setUsernameStatus('checking');
    const timer = setTimeout(async () => {
      if (checkAbortRef.current) {
        checkAbortRef.current.abort();
      }
      const controller = new AbortController();
      checkAbortRef.current = controller;

      try {
        const res = await fetch(
          `/api/check-username?username=${encodeURIComponent(username)}`,
          { signal: controller.signal }
        );
        const data = await res.json();
        if (!controller.signal.aborted) {
          setUsernameStatus(data.available ? 'available' : 'taken');
        }
      } catch (err) {
        if (err.name !== 'AbortError' && !controller.signal.aborted) {
          setUsernameStatus(null);
        }
      }
    }, 500);

    return () => {
      clearTimeout(timer);
      if (checkAbortRef.current) {
        checkAbortRef.current.abort();
      }
    };
  }, [username, profile.username]);

  const handleLogout = async () => {
    setLoggingOut(true);
    await supabase.auth.signOut();
    router.refresh();
    router.push('/');
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file.');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload-avatar', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || 'Upload failed');
      }

      if (!data.url) {
        throw new Error('Invalid URL returned from upload server');
      }

      setAvatarUrl(data.url);
      toast.success('Profile photo updated!');
      router.refresh();
    } catch (err) {
      const msg = err.message || 'Something went wrong, please try again.';
      setError(msg);
      toast.error(msg);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    // Validate username: alphanumeric + hyphens only, 3-30 chars
    if (!usernameRegex.test(username)) {
      const msg = 'Username can only contain alphanumeric characters and hyphens.';
      setError(msg);
      toast.error(msg);
      setSaving(false);
      return;
    }

    if (username.length < 3 || username.length > 30) {
      const msg = 'Username must be between 3 and 30 characters.';
      setError(msg);
      toast.error(msg);
      setSaving(false);
      return;
    }

    if (username !== profile.username && usernameStatus === 'taken') {
      const msg = 'Username is already taken.';
      setError(msg);
      toast.error(msg);
      setSaving(false);
      return;
    }

    const trimmedPublicEmail = publicEmail.trim();

    if (publicEmailEnabled && !trimmedPublicEmail) {
      const msg = 'Enter a public contact email or turn off the display toggle.';
      setError(msg);
      toast.error(msg);
      setSaving(false);
      return;
    }

    if (trimmedPublicEmail && !isValidPublicEmail(trimmedPublicEmail)) {
      const msg = 'Please enter a valid public contact email.';
      setError(msg);
      toast.error(msg);
      setSaving(false);
      return;
    }

    try {
      // Server-side uniqueness check on save (fallback)
      if (username !== profile.username) {
        const { data: existingUser, error: checkError } = await supabase
          .from('profiles')
          .select('id')
          .eq('username', username)
          .maybeSingle();

        if (checkError) {
          const msg = 'Something went wrong, please try again.';
          setError(msg);
          toast.error(msg);
          setSaving(false);
          return;
        }

        if (existingUser) {
          const msg = 'Username is already taken.';
          setError(msg);
          toast.error(msg);
          setSaving(false);
          return;
        }
      }

      // Update details
      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          username,
          display_name: displayName,
          bio,
          public_email: trimmedPublicEmail || null,
          public_email_enabled: publicEmailEnabled && !!trimmedPublicEmail,
        })
        .eq('id', profile.id);

      if (updateError) throw updateError;

      toast.success('Profile updated successfully!');
      router.refresh();
    } catch (err) {
      const msg = err.message || 'Something went wrong, please try again.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-12">
      {/* Navigation */}
      <nav className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-8">
              <Link href="/dashboard" className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity">
                <div className="bg-indigo-600 p-1.5 rounded-lg text-white font-bold flex items-center justify-center">
                  <Share2 size={18} />
                </div>
                <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                  Linktree
                </span>
              </Link>
              <div className="hidden sm:flex space-x-4">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  <LayoutDashboard size={16} /> Dashboard
                </Link>
                <Link
                  href="/settings"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium bg-slate-800 text-white transition-colors"
                >
                  <Settings size={16} /> Settings
                </Link>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href={`/${username}`}
                target="_blank"
                className="hidden sm:inline-flex items-center text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg transition-colors"
              >
                View Live Page
              </Link>
              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-red-400 hover:text-red-300 hover:bg-slate-800 btn-polish disabled:opacity-50"
              >
                <LogOut size={16} /> {loggingOut ? 'Signing out...' : 'Logout'}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Account Settings</h1>
            <p className="text-slate-400 text-sm mt-1">Manage your public profile details and custom handle.</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-10 shadow-xl space-y-8">
            {error && (
              <div className="bg-red-950/40 border border-red-900/50 rounded-xl p-4 flex gap-3 text-red-200 text-sm">
                <AlertCircle className="shrink-0 mt-0.5" size={18} />
                <FadeInMessage>{error}</FadeInMessage>
              </div>
            )}

            {/* Avatar Upload Block */}
            <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-slate-800">
              <div className="relative group">
                <div className="w-24 h-24 rounded-full overflow-hidden bg-slate-800 border-2 border-slate-700 flex items-center justify-center text-slate-350 text-2xl font-bold uppercase">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    displayName ? displayName.slice(0, 2) : username.slice(0, 2)
                  )}
                </div>
                {uploading && (
                  <div className="absolute inset-0 bg-slate-950/70 rounded-full flex items-center justify-center">
                    <Loader2 className="animate-spin text-indigo-400" size={24} />
                  </div>
                )}
              </div>
              <div className="space-y-2 text-center sm:text-left">
                <h3 className="font-semibold text-base">Profile Image</h3>
                <p className="text-xs text-slate-400">PNG, JPG, or GIF up to 5MB.</p>
                <div className="flex justify-center sm:justify-start pt-1">
                  <label className="inline-flex items-center gap-2 cursor-pointer bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold px-4 py-2 rounded-xl btn-polish">
                    <Upload size={16} />
                    <span>Upload Image</span>
                    <input type="file" className="hidden" accept="image/*" onChange={handleAvatarUpload} disabled={uploading} />
                  </label>
                </div>
              </div>
            </div>

            {/* Main Fields Form */}
            <form onSubmit={handleSave} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-300">
                  Profile Username (Custom Handle)
                </label>
                <div className="mt-2 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500 text-sm">
                    linktr.ee/
                  </div>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value.toLowerCase().trim())}
                    className={`block w-full pl-20 pr-10 py-2.5 bg-slate-950 border rounded-xl text-white placeholder-slate-600 input-polish sm:text-sm font-medium ${
                      usernameStatus === 'taken'
                        ? 'border-red-500/50'
                        : usernameStatus === 'available' && username !== profile.username
                          ? 'border-green-500/50'
                          : 'border-slate-800'
                    }`}
                    placeholder="username"
                  />
                  {usernameStatus === 'checking' && (
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <Loader2 className="animate-spin text-slate-500" size={16} />
                    </div>
                  )}
                  {usernameStatus === 'available' && username.length >= 3 && usernameRegex.test(username) && (
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <CheckCircle className="text-green-400" size={16} />
                    </div>
                  )}
                  {usernameStatus === 'taken' && (
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <XCircle className="text-red-400" size={16} />
                    </div>
                  )}
                </div>
                {usernameStatus === 'available' && username !== profile.username && username.length >= 3 && (
                  <p className="text-[11px] text-green-400 mt-1.5 flex items-center gap-1">
                    <CheckCircle size={12} /> Available
                  </p>
                )}
                {usernameStatus === 'taken' && (
                  <p className="text-[11px] text-red-400 mt-1.5 flex items-center gap-1">
                    <XCircle size={12} /> Already Taken
                  </p>
                )}
                {usernameStatus !== 'taken' && usernameStatus !== 'available' && (
                  <p className="text-[11px] text-slate-500 mt-1.5">
                    Only letters, numbers, and hyphens (-) are allowed.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300">
                  Display Name
                </label>
                <div className="mt-2 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <User size={18} />
                  </div>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-600 input-polish sm:text-sm"
                    placeholder="John Doe"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300">
                  Bio (Short Description)
                </label>
                <div className="mt-2 relative rounded-md shadow-sm">
                  <div className="absolute top-3 left-0 pl-3 pointer-events-none text-slate-500">
                    <FileText size={18} />
                  </div>
                  <textarea
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-600 input-polish sm:text-sm"
                    placeholder="Tell your audience a bit about yourself..."
                  />
                </div>
                <p className="text-right text-[10px] text-slate-500 mt-1">
                  {bio.length} characters
                </p>
              </div>

              <div className="border-t border-slate-800 pt-6">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300">
                      Public Contact Email
                    </label>
                    <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                      Optional. Separate from your account login email — only shown when enabled.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={publicEmailEnabled}
                      onChange={(e) => setPublicEmailEnabled(e.target.checked)}
                      className="rounded bg-slate-950 border-slate-850 text-indigo-650 focus:ring-0 cursor-pointer"
                    />
                    <span className="text-xs font-semibold text-slate-400">Show on profile</span>
                  </label>
                </div>
                <div className="relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Mail size={18} />
                  </div>
                  <input
                    type="email"
                    value={publicEmail}
                    onChange={(e) => setPublicEmail(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-600 input-polish sm:text-sm"
                    placeholder="contact@example.com"
                    autoComplete="email"
                  />
                </div>
                {publicEmailEnabled && publicEmail.trim() && (
                  <p className="text-[11px] text-indigo-400 mt-1.5">
                    Visitors will see an &quot;Email Me&quot; button on your profile.
                  </p>
                )}
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="submit"
                  disabled={saving || (username !== profile.username && (usernameStatus === 'checking' || usernameStatus === 'taken'))}
                  className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-6 py-3 rounded-xl btn-polish disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <Loader2 className="animate-spin" size={18} />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={18} />
                      Save Settings
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
