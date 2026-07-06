import Link from 'next/link';
import { Share2 } from 'lucide-react';

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 text-white">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link href="/" className="flex items-center justify-center gap-2 mb-6">
          <div className="bg-indigo-600 p-2 rounded-xl text-white font-bold flex items-center justify-center">
            <Share2 size={24} />
          </div>
          <span className="text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-200 to-indigo-400 bg-clip-text text-transparent">
            Linktree
          </span>
        </Link>
        <h2 className="text-center text-3xl font-extrabold tracking-tight">{title}</h2>
        {subtitle && (
          <div className="mt-2 text-center text-sm text-slate-400">{subtitle}</div>
        )}
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-slate-900 py-8 px-4 shadow-xl border border-slate-800 rounded-2xl sm:px-10">
          {children}
        </div>
        {footer && <div className="mt-4 text-center text-sm text-slate-400">{footer}</div>}
      </div>
    </div>
  );
}
