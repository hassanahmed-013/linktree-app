'use client';

import Link from 'next/link';
import { AlertCircle } from 'lucide-react';

export default function DashboardError({ error, reset }) {
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white p-6">
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-4">
        <AlertCircle className="mx-auto text-red-400" size={32} />
        <h1 className="text-xl font-bold">Could not load dashboard</h1>
        <p className="text-slate-400 text-sm">
          {error?.message || 'Something went wrong. Try signing in again.'}
        </p>
        <div className="flex flex-col gap-2 pt-2">
          <button
            onClick={reset}
            className="text-sm text-indigo-400 hover:text-indigo-300"
          >
            Try again
          </button>
          <Link href="/api/auth/signout" className="text-sm text-slate-400 hover:text-slate-300">
            Sign out and log in again
          </Link>
        </div>
      </div>
    </div>
  );
}
