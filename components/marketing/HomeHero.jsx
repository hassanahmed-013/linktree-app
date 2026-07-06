'use client';

import { motion } from 'framer-motion';
import HomeHeroCta from '../HomeHeroCta';
import { fadeUp } from './ScrollReveal';

export default function HomeHero({ isLoggedIn, role }) {
  return (
    <header className="relative pt-28 pb-24 md:pt-36 md:pb-36 bg-gradient-to-b from-slate-900 via-purple-950/40 to-slate-950 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(147,51,234,0.15),transparent_50%)]" />

      <div className="max-w-4xl mx-auto text-center px-6 space-y-8 relative z-10">
        <motion.div
          custom={0}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="inline-flex items-center gap-2 bg-purple-950/50 border border-purple-800/40 px-3 py-1.5 rounded-full text-xs font-semibold text-purple-300"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
          Stunning templates &amp; live previews
        </motion.div>

        <motion.h1
          custom={1}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.1] text-white"
        >
          Everything you are.
          <br />
          <span className="gradient-text-shimmer bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-400 bg-clip-text text-transparent">
            In one simple link.
          </span>
        </motion.h1>

        <motion.p
          custom={2}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="text-base md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed"
        >
          Join thousands of creators, builders, and professionals. Connect your audience to all your social pages, store products, videos, and portfolio in a single beautiful page.
        </motion.p>

        <motion.div custom={3} variants={fadeUp} initial="hidden" animate="visible">
          <HomeHeroCta isLoggedIn={isLoggedIn} role={role} />
        </motion.div>
      </div>
    </header>
  );
}
