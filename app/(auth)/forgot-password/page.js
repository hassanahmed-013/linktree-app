"use client";

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { createClient } from '../../../lib/supabase/client';
import AuthShell from '../../../components/AuthShell';
import { Mail, AlertCircle, Loader, CheckCircle, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import FadeInMessage from '../../../components/FadeInMessage';

export default function ForgotPasswordPage() {
  const supabase = useMemo(() => createClient(), []);

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    if (!email.trim()) {
      setError('Please enter your email address.');
      toast.error('Please enter your email address.');
      setLoading(false);
      return;
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;

    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${siteUrl}/reset-password`,
      });

      if (resetError) {
        setError(resetError.message);
        toast.error(resetError.message);
        setLoading(false);
        return;
      }

      const msg = 'Check your email for a password reset link.';
      setSuccess(msg);
      toast.success(msg);
      setLoading(false);
    } catch {
      const msg = 'Something went wrong, please try again.';
      setError(msg);
      toast.error(msg);
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter your email and we'll send you a reset link."
      footer={
        <Link href="/login" className="inline-flex items-center gap-1.5 text-indigo-400 hover:text-indigo-300 font-semibold transition-colors">
          <ArrowLeft size={14} />
          Back to sign in
        </Link>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6">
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
              required
              disabled={loading || !!success}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="block w-full pl-10 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 input-polish sm:text-sm disabled:opacity-60"
              placeholder="name@example.com"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !!success}
          className="w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 btn-polish disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader className="animate-spin" size={18} />
              Sending link...
            </>
          ) : (
            'Send reset link'
          )}
        </button>
      </form>
    </AuthShell>
  );
}
