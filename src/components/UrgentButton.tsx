'use client';

import { motion } from 'framer-motion';
import { useRef, useCallback } from 'react';

interface UrgentButtonProps {
  onSend: () => Promise<void>;
}

export default function UrgentButton({ onSend }: UrgentButtonProps) {
  const debounceRef = useRef(false);

  const handleClick = useCallback(async () => {
    if (debounceRef.current) return;
    debounceRef.current = true;
    try {
      await onSend();
    } finally {
      setTimeout(() => {
        debounceRef.current = false;
      }, 1000);
    }
  }, [onSend]);

  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      whileHover={{ scale: 1.01 }}
      onClick={handleClick}
      className="flex w-full items-center justify-center gap-3 rounded-2xl border border-red-200 bg-gradient-to-r from-red-50 to-orange-50 px-6 py-4 text-sm font-bold text-red-600 shadow-sm transition-shadow hover:shadow-md"
    >
      <motion.span
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
      >
        ‼️
      </motion.span>
      J&apos;ai besoin de te parler ‼️
    </motion.button>
  );
}
