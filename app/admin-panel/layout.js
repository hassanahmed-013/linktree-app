import Link from 'next/link';
import { verifySuperAdmin } from '../../lib/adminCheck';
import { LayoutDashboard, Users, ShieldAlert, LogOut, ExternalLink, Terminal, AlertTriangle, Globe, Palette, Link2, BarChart3 } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }) {
  // Verifies admin access on layout load; redirects if unauthorized
  const { profile } = await verifySuperAdmin();

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col md:flex-row">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-slate-900 border-b md:border-b-0 md:border-r border-slate-800 flex flex-col shrink-0">
        {/* Brand & Badge */}
        <div className="p-6 border-b border-slate-800 space-y-3">
          <Link href="/" className="flex items-center gap-2 hover:opacity-85 transition-opacity group">
            <div className="bg-indigo-600 p-1.5 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform">
              <ShieldAlert size={18} className="text-white" />
            </div>
            <span className="font-extrabold text-base tracking-tight group-hover:text-indigo-300 transition-colors">Admin Console</span>
          </Link>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-wider">
            <Terminal size={10} className="animate-pulse" />
            SYSTEM ADMIN NODE
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 p-4 space-y-1.5">
          <Link
            href="/admin-panel"
            className="flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 transition-all group"
          >
            <LayoutDashboard size={17} className="text-slate-400 group-hover:text-indigo-400 transition-colors" />
            Dashboard Overview
          </Link>
          <Link
            href="/admin-panel/users"
            className="flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 transition-all group"
          >
            <Users size={17} className="text-slate-400 group-hover:text-indigo-400 transition-colors" />
            User Directory
          </Link>
          <Link
            href="/admin-panel/analytics"
            className="flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 transition-all group"
          >
            <BarChart3 size={17} className="text-slate-400 group-hover:text-indigo-400 transition-colors" />
            Platform Analytics
          </Link>
          <Link
            href="/admin-panel/reports"
            className="flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 transition-all group"
          >
            <AlertTriangle size={17} className="text-slate-400 group-hover:text-indigo-400 transition-colors" />
            Moderation Queue
          </Link>
          <Link
            href="/admin-panel/link-presets"
            className="flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 transition-all group"
          >
            <Link2 size={17} className="text-slate-400 group-hover:text-indigo-400 transition-colors" />
            Link Library
          </Link>
          <Link
            href="/admin-panel/blacklist"
            className="flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 transition-all group"
          >
            <Globe size={17} className="text-slate-400 group-hover:text-indigo-400 transition-colors" />
            Domain Blacklist
          </Link>
          <Link
            href="/admin-panel/templates"
            className="flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 transition-all group"
          >
            <Palette size={17} className="text-slate-400 group-hover:text-indigo-400 transition-colors" />
            Templates Manager
          </Link>
        </nav>

        {/* Footer Admin Details */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/40 text-xs space-y-3">
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-full bg-indigo-950 border border-indigo-850 flex items-center justify-center font-bold text-indigo-300 uppercase shrink-0">
              {profile.display_name ? profile.display_name.slice(0, 2) : profile.username.slice(0, 2)}
            </div>
            <div className="min-w-0">
              <div className="font-bold truncate text-slate-200">{profile.display_name || profile.username}</div>
              <div className="text-[10px] text-slate-500">Super Admin</div>
            </div>
          </div>
          <div className="flex gap-2">
            <Link
              href="/dashboard"
              className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors text-[10px] font-bold"
            >
              My Dashboard <ExternalLink size={10} />
            </Link>
            <a
              href="/api/auth/signout"
              className="flex items-center justify-center px-3 py-2 rounded-lg bg-slate-800 hover:bg-red-950/40 text-slate-400 hover:text-red-400 transition-colors text-[10px] font-bold border border-transparent hover:border-red-900/30"
              title="Log out"
            >
              <LogOut size={11} />
            </a>
          </div>
        </div>
      </aside>

      {/* Main Panel Content Area */}
      <main className="flex-1 min-w-0 min-h-screen flex flex-col bg-slate-950">
        {children}
      </main>
    </div>
  );
}
