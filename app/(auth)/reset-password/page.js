"use client";

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '../../../lib/supabase/client';
import AuthShell from '../../../components/AuthShell';
import { Lock, AlertCircle, Loader, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import FadeInMessage from '../../../components/FadeInMessage';

const MIN_PASSWORD_LENGTH = 8;

export default function ResetPasswordPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [ready, setReady] = useState(false);
  const [hasSession, setHasSession] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      const params = new URLSearchParams(window.location.search);
      const code = params.get('code');

      if (code) {
        const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
        if (exchangeError) {
          if (mounted) {
            setError('This reset link is invalid or has expired. Request a new one.');
            setHasSession(false);
            setReady(true);
          }
          return;
        }
        window.history.replaceState({}, '', '/reset-password');
      }

      const { data: { session } } = await supabase.auth.getSession();

      if (mounted) {
        setHasSession(!!session);
        if (!session && !code) {
          setError('Open the password reset link from your email to access this page.');
        }
        setReady(true);
      }
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setHasSession(true);
        setError(null);
        setReady(true);
      }
    });

    init();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  const validate = () => {
    const errors = {};

    if (!password) {
      errors.password = 'Password is required.';
    } else if (password.length < MIN_PASSWORD_LENGTH) {
      errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!validate()) {
      toast.error('Please fix the errors below.');
      return;
    }

    setLoading(true);

    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });

      if (updateError) {
        setError(updateError.message);
        toast.error(updateError.message);
        setLoading(false);
        return;
      }

      toast.success('Password updated successfully!');
      await supabase.auth.signOut();
      router.refresh();
      router.push('/login?success=password_reset');
    } catch {
      const msg = 'Something went wrong, please try again.';
      setError(msg);
      toast.error(msg);
      setLoading(false);
    }
  };

  if (!ready) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
        <Loader className="animate-spin text-indigo-400" size={32} />
      </div>
    );
  }

  return (
    <AuthShell
      title="Set a new password"
      subtitle="Choose a strong password for your account."
      footer={
        <Link href="/login" className="text-indigo-400 hover:text-indigo-300 font-semibold transition-colors">
          Back to sign in
        </Link>
      }
    >
      {!hasSession ? (
        <div className="space-y-4">
          <div className="bg-red-950/50 border border-red-800/80 rounded-xl p-4 flex gap-3 text-red-200 text-sm">
            <AlertCircle className="shrink-0 mt-0.5" size={18} />
            <span>{error || 'Invalid or expired reset link.'}</span>
          </div>
          <Link
            href="/forgot-password"
            className="block text-center text-sm font-semibold text-indigo-400 hover:text-indigo-300"
          >
            Request a new reset link
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          {error && (
            <div className="bg-red-950/50 border border-red-800/80 rounded-xl p-4 flex gap-3 text-red-200 text-sm">
              <AlertCircle className="shrink-0 mt-0.5" size={18} />
              <FadeInMessage>{error}</FadeInMessage>
            </div>
          )}

          <div className="bg-indigo-950/40 border border-indigo-800/60 rounded-xl p-4 flex gap-3 text-indigo-200 text-sm">
            <CheckCircle className="shrink-0 mt-0.5" size={18} />
            <span>Reset link verified. Enter your new password below.</span>
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-300">
              New Password
            </label>
            <div className="mt-1.5 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                <Lock size={18} />
              </div>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                disabled={loading}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`block w-full pl-10 pr-3 py-2.5 bg-slate-950 border rounded-xl text-white placeholder-slate-500 input-polish sm:text-sm disabled:opacity-60 ${
                  fieldErrors.password ? 'border-red-800' : 'border-slate-800'
                }`}
                placeholder={`Min ${MIN_PASSWORD_LENGTH} characters`}
              />
            </div>
            {fieldErrors.password && (
              <FadeInMessage className="mt-1 text-xs text-red-400">{fieldErrors.password}</FadeInMessage>
            )}
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-300">
              Confirm New Password
            </label>
            <div className="mt-1.5 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                <Lock size={18} />
              </div>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                disabled={loading}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={`block w-full pl-10 pr-3 py-2.5 bg-slate-950 border rounded-xl text-white placeholder-slate-500 input-polish sm:text-sm disabled:opacity-60 ${
                  fieldErrors.confirmPassword ? 'border-red-800' : 'border-slate-800'
                }`}
                placeholder="••••••••"
              />
            </div>
            {fieldErrors.confirmPassword && (
              <FadeInMessage className="mt-1 text-xs text-red-400">{fieldErrors.confirmPassword}</FadeInMessage>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 btn-polish disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader className="animate-spin" size={18} />
                Updating password...
              </>
            ) : (
              'Update password'
            )}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
