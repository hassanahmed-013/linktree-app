'use client';

import Link from 'next/link';
import { AlertCircle } from 'lucide-react';

export default function MarketingError({ error, reset, title = 'Something went wrong' }) {
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white p-6">
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-4">
        <AlertCircle className="mx-auto text-red-400" size={32} />
        <h1 className="text-xl font-bold">{title}</h1>
        <p className="text-slate-400 text-sm">{error?.message || 'Please try again.'}</p>
        <div className="flex flex-col gap-2 pt-2">
          <button
            type="button"
            onClick={reset}
            className="text-sm font-semibold text-purple-400 hover:text-purple-300"
          >
            Try again
          </button>
          <Link href="/" className="text-sm text-slate-500 hover:text-slate-300">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
