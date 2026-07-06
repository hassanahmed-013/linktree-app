'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import MotionLink from './marketing/MotionLink';

export default function HomeHeroCta({ isLoggedIn, role }) {
  if (isLoggedIn) {
    const dashboardHref = role === 'super_admin' ? '/admin-panel' : '/dashboard';
    return (
      <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
        <MotionLink
          href={dashboardHref}
          className="inline-flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 text-white font-bold px-7 py-4 rounded-full btn-polish shadow-xl shadow-purple-600/30"
        >
          Go to Dashboard <ArrowRight size={18} />
        </MotionLink>
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
      <MotionLink
        href="/register"
        className="inline-flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 text-white font-bold px-7 py-4 rounded-full btn-polish shadow-xl shadow-purple-600/30"
      >
        Sign Up <ArrowRight size={18} />
      </MotionLink>
      <motion.div
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.97 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="inline-flex"
      >
        <Link
          href="/login"
          prefetch={false}
          className="inline-flex items-center justify-center bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-slate-600 text-white font-bold px-7 py-4 rounded-full btn-polish"
        >
          Login
        </Link>
      </motion.div>
    </div>
  );
}
