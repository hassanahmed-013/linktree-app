'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Link2, Menu, X, ChevronDown } from 'lucide-react';
import { NAV_LINKS } from '../../lib/marketing-data';
import MotionLink from './MotionLink';
import NavMegaMenu from './NavMegaMenu';

export default function SiteNavbarClient({ isLoggedIn, profile }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMega, setOpenMega] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpenMega(null);
    setMobileOpen(false);
  }, [pathname]);

  const dashboardHref = profile?.role === 'super_admin' ? '/admin-panel' : '/dashboard';

  const authButtons = isLoggedIn ? (
    <div className="flex items-center gap-3">
      <Link
        href={dashboardHref}
        className="flex items-center gap-2.5 p-1 pl-2.5 pr-4 bg-slate-900 border border-slate-800 rounded-full hover:border-slate-700 transition-all group shrink-0"
      >
        <div className="w-8 h-8 rounded-full overflow-hidden bg-purple-650 flex items-center justify-center text-white text-xs font-bold uppercase shrink-0">
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} alt="avatar" className="w-full h-full object-cover" />
          ) : (
            (profile?.display_name || profile?.username || 'U').slice(0, 2)
          )}
        </div>
        <span className="text-xs font-semibold text-slate-350 group-hover:text-white transition-colors truncate max-w-[100px]">
          {profile?.display_name || profile?.username || 'Dashboard'}
        </span>
      </Link>
    </div>
  ) : (
    <div className="flex items-center gap-2">
      <Link
        href="/login"
        prefetch={false}
        className="text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-full btn-polish"
      >
        Log in
      </Link>
      <Link
        href="/register"
        prefetch={false}
        className="text-sm font-bold bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-full btn-polish"
      >
        Sign up free
      </Link>
    </div>
  );

  const isActive = (href) => pathname === href || (href !== '/' && pathname.startsWith(href));

  return (
    <header className="fixed top-0 left-0 w-full z-50 px-4 pt-4 sm:pt-5 overflow-visible">
      <div
        className="max-w-7xl mx-auto relative overflow-visible"
        onMouseLeave={() => setOpenMega(null)}
      >
        <nav
          className={`relative z-10 rounded-full shadow-xl shadow-black/30 border px-4 sm:px-6 h-14 sm:h-[3.75rem] flex items-center justify-between gap-3 transition-all duration-300 ${
            isScrolled
              ? 'bg-slate-950/95 backdrop-blur-md border-slate-800/90 shadow-2xl'
              : 'bg-slate-900/95 border-slate-800/80 shadow-lg'
          }`}
        >
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="bg-purple-600 p-1.5 rounded-lg text-white flex items-center justify-center">
              <Link2 size={18} className="rotate-45" />
            </div>
            <span className="text-lg font-bold text-white">LinkHub</span>
          </Link>

          <div className="hidden lg:flex items-center gap-0.5 text-sm font-medium text-slate-350">
            {NAV_LINKS.map((link) =>
              link.megaMenu ? (
                <div
                  key={link.label}
                  onMouseEnter={() => setOpenMega(link.megaMenu)}
                >
                  <Link
                    href={link.href}
                    className={`flex items-center gap-1 px-3 py-2 rounded-full transition-colors duration-200 btn-polish ${
                      isActive(link.href) || openMega === link.megaMenu
                        ? 'ring-2 ring-purple-600 ring-offset-1 ring-offset-slate-950 text-white bg-slate-800/50'
                        : 'hover:bg-slate-850 hover:text-white'
                    }`}
                  >
                    {link.label}
                    <ChevronDown
                      size={14}
                      className={`transition-transform ${openMega === link.megaMenu ? 'rotate-180' : ''}`}
                    />
                  </Link>
                </div>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  onMouseEnter={() => setOpenMega(null)}
                  className={`px-3 py-2 rounded-full transition-colors duration-200 btn-polish ${
                    isActive(link.href)
                      ? 'ring-2 ring-purple-600 ring-offset-1 ring-offset-slate-950 text-white bg-slate-800/50'
                      : 'hover:bg-slate-850 hover:text-white'
                  }`}
                >
                  {link.label}
                </Link>
              )
            )}
          </div>

          <div className="hidden lg:flex items-center shrink-0">{authButtons}</div>

          <button
            type="button"
            className="lg:hidden p-2 rounded-full hover:bg-slate-850 text-slate-300 hover:text-white btn-polish"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </nav>

        {/* Full-width mega menu below navbar — prevents clipping */}
        <AnimatePresence mode="wait">
          {openMega && (
            <motion.div
              key={openMega}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="hidden lg:block absolute left-0 right-0 top-full pt-3 z-20"
            >
              <NavMegaMenu type={openMega} />
            </motion.div>
          )}
        </AnimatePresence>

        {mobileOpen && (
          <div className="lg:hidden mt-2 bg-slate-900 rounded-2xl shadow-xl border border-slate-800 p-4 space-y-1 max-h-[80vh] overflow-y-auto relative z-20">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                  isActive(link.href) ? 'bg-purple-600 text-white shadow-lg shadow-purple-650/15' : 'text-slate-350 hover:bg-slate-850 hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-3 border-t border-slate-800 flex flex-col gap-2">
              {isLoggedIn ? (
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="text-center text-sm font-bold bg-purple-650 hover:bg-purple-600 text-white px-4 py-3 rounded-full btn-polish flex items-center justify-center gap-2"
                >
                  <div className="w-6 h-6 rounded-full overflow-hidden bg-purple-800 flex items-center justify-center text-[10px] uppercase font-bold shrink-0">
                    {profile?.avatar_url ? (
                      <img src={profile.avatar_url} alt="avatar" className="w-full h-full object-cover" />
                    ) : (
                      (profile?.display_name || profile?.username || 'U').slice(0, 2)
                    )}
                  </div>
                  <span>Go to Dashboard</span>
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="text-center text-sm font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-3 rounded-full btn-polish border border-slate-750"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="text-center text-sm font-bold bg-purple-650 hover:bg-purple-600 text-white px-4 py-3 rounded-full btn-polish"
                  >
                    Sign up free
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
