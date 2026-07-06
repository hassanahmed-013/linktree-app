"use client";

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '../../../lib/supabase/client';
import AuthShell from '../../../components/AuthShell';
import { Lock, Mail, AlertCircle, Loader, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import FadeInMessage from '../../../components/FadeInMessage';

const MIN_PASSWORD_LENGTH = 8;

export default function RegisterClient() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errors = {};

    if (!email.trim()) {
      errors.email = 'Email is required.';
    }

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
    setSuccess(null);

    if (!validate()) {
      toast.error('Please fix the errors below.');
      return;
    }

    setLoading(true);

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;

    try {
      const { data, error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${siteUrl}/auth/callback?next=/dashboard`,
        },
      });

      if (authError) {
        setError(authError.message);
        toast.error(authError.message);
        setLoading(false);
        return;
      }

      if (data.session) {
        toast.success('Account created successfully!');
        router.refresh();
        router.push('/dashboard');
        return;
      }

      if (data.user) {
        const msg = 'Check your email to confirm your account, then sign in.';
        setSuccess(msg);
        toast.success(msg);
        setLoading(false);
        return;
      }

      const failMsg = 'Something went wrong, please try again.';
      setError(failMsg);
      toast.error(failMsg);
      setLoading(false);
    } catch {
      const failMsg = 'Something went wrong, please try again.';
      setError(failMsg);
      toast.error(failMsg);
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Create your free account"
      subtitle={
        <>
          Or{' '}
          <Link href="/login" className="font-semibold text-indigo-400 hover:text-indigo-300 transition-colors">
            sign in to your existing account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {error && (
          <div className="bg-red-950/50 border border-red-800/80 rounded-xl p-4 flex gap-3 text-red-200 text-sm">
            <AlertCircle className="shrink-0 mt-0.5" size={18} />
            <FadeInMessage>{error}</FadeInMessage>
          </div>
        )}

        {success && (
          <div className="bg-green-950/50 border border-green-800/80 rounded-xl p-4 flex gap-3 text-green-200 text-sm">
            <CheckCircle className="shrink-0 mt-0.5" size={18} />
            <span>{success}</span>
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
              disabled={loading}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`block w-full pl-10 pr-3 py-2.5 bg-slate-950 border rounded-xl text-white placeholder-slate-500 input-polish sm:text-sm disabled:opacity-60 ${
                fieldErrors.email ? 'border-red-800' : 'border-slate-800'
              }`}
              placeholder="name@example.com"
            />
          </div>
          {fieldErrors.email && (
            <FadeInMessage className="mt-1 text-xs text-red-400">{fieldErrors.email}</FadeInMessage>
          )}
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-slate-300">
            Password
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
            Confirm Password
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
              Creating account...
            </>
          ) : (
            'Sign Up'
          )}
        </button>
      </form>
    </AuthShell>
  );
}
