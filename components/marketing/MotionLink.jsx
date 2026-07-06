'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

export default function MotionLink({ href, className, children, prefetch = false }) {
  return (
    <motion.div
      className="inline-flex"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
    >
      <Link href={href} prefetch={prefetch} className={className}>
        {children}
      </Link>
    </motion.div>
  );
}
