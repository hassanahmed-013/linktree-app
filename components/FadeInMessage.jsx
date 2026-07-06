'use client';

import { motion } from 'framer-motion';

export default function FadeInMessage({ children, className = '' }) {
  return (
    <motion.p
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.p>
  );
}
