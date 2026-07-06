"use client";

import { useState, useMemo, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '../../../lib/supabase/client';
import AuthShell from '../../../components/AuthShell';
import { Lock, Mail, AlertCircle, Loader, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import FadeInMessage from '../../../components/FadeInMessage';

function safeDecode(value) {
  if (!value) return null;
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = useMemo(() => createClient(), []);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const urlMessage =
    searchParams.get('success') === 'password_reset'
      ? { type: 'success', text: 'Password updated successfully. Sign in with your new password.' }
      : searchParams.get('reason') === 'sign_in_required'
        ? { type: 'error', text: 'Please sign in to access your dashboard.' }
        : searchParams.get('reason') === 'signed_out'
          ? { type: 'success', text: 'You have been signed out.' }
          : null;

  const displayError = error || (urlMessage?.type === 'error' ? urlMessage.text : null);
  const displaySuccess = urlMessage?.type === 'success' ? urlMessage.text : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!email.trim() || !password) {
      setError('Please fill in all fields.');
      toast.error('Please fill in all fields.');
      setLoading(false);
      return;
    }

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        setError(authError.message);
        toast.error(authError.message);
        setLoading(false);
        return;
      }

      if (!data.session) {
        const msg = 'Please confirm your email before signing in. Check your inbox.';
        setError(msg);
        toast.error(msg);
        setLoading(false);
        return;
      }

      toast.success('Signed in successfully!');
      router.refresh();
      const redirectTo = safeDecode(searchParams.get('redirect'));
      const destination =
        redirectTo && redirectTo.startsWith('/') && !redirectTo.startsWith('//')
          ? redirectTo
          : '/dashboard';
      router.push(destination);
    } catch (err) {
      const msg = err?.message || 'Something went wrong, please try again.';
      setError(msg);
      toast.error(msg);
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Sign in to your account"
      subtitle={
        <>
          Or{' '}
          <Link href="/register" className="font-semibold text-indigo-400 hover:text-indigo-300 transition-colors">
            create a new account for free
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {displaySuccess && (
          <div className="bg-green-950/50 border border-green-800/80 rounded-xl p-4 flex gap-3 text-green-200 text-sm">
            <CheckCircle className="shrink-0 mt-0.5" size={18} />
            <span>{displaySuccess}</span>
          </div>
        )}

        {displayError && (
          <div className="bg-red-950/50 border border-red-800/80 rounded-xl p-4 flex gap-3 text-red-200 text-sm">
            <AlertCircle className="shrink-0 mt-0.5" size={18} />
            <FadeInMessage>{displayError}</FadeInMessage>
          </div>
        )}

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-slate-300">
            Email Address
          </label>
          <div className="mt-1.5 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
              <Mail size={18} />
            </div>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              disabled={loading}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="block w-full pl-10 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 input-polish sm:text-sm disabled:opacity-60"
              placeholder="name@example.com"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="block text-sm font-medium text-slate-300">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              Forgot password?
            </Link>
          </div>
          <div className="mt-1.5 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
              <Lock size={18} />
            </div>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              disabled={loading}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="block w-full pl-10 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 input-polish sm:text-sm disabled:opacity-60"
              placeholder="••••••••"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 btn-polish disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader className="animate-spin" size={18} />
              Signing in...
            </>
          ) : (
            'Sign In'
          )}
        </button>
      </form>
    </AuthShell>
  );
}

export default function LoginClient() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
          <Loader className="animate-spin text-indigo-400" size={32} />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
