import Link from 'next/link';
import { Link2 } from 'lucide-react';
import SignOutButton from './SignOutButton';

export default function HomeNavbar({ isLoggedIn }) {
  return (
    <header className="fixed top-0 left-0 w-full z-50 px-4 pt-4 sm:pt-5">
      <nav className="max-w-5xl mx-auto h-14 sm:h-[3.75rem] flex items-center justify-between gap-4 bg-slate-900/95 backdrop-blur-xl border border-slate-700/60 rounded-full shadow-2xl shadow-black/30 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <div className="bg-purple-600 p-1.5 rounded-lg text-white flex items-center justify-center shadow-lg shadow-purple-600/25">
            <Link2 size={18} className="rotate-45" />
          </div>
          <span className="text-lg font-bold tracking-tight text-white">LinkHub</span>
        </Link>

        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
          <a href="#features" className="hover:text-white transition-colors">
            Features
          </a>
          <a href="#themes" className="hover:text-white transition-colors">
            Themes
          </a>
        </div>

        {isLoggedIn ? (
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href="/dashboard"
              prefetch={false}
              className="text-sm font-bold bg-purple-600 hover:bg-purple-500 text-white px-4 sm:px-5 py-2 rounded-full transition-all"
            >
              Dashboard
            </Link>
            <SignOutButton className="text-sm font-semibold text-slate-400 hover:text-white transition-colors px-3 py-2 rounded-full hover:bg-slate-800 disabled:opacity-50" />
          </div>
        ) : (
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href="/login"
              prefetch={false}
              className="text-sm font-semibold text-white bg-slate-800 hover:bg-slate-700 px-4 sm:px-5 py-2 rounded-full transition-all"
            >
              Log in
            </Link>
            <Link
              href="/register"
              prefetch={false}
              className="text-sm font-bold bg-purple-600 hover:bg-purple-500 text-white px-4 sm:px-5 py-2 rounded-full transition-all shadow-md shadow-purple-600/25"
            >
              Sign up free
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
}
