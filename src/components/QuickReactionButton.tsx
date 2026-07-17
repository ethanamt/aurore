'use client';

import { motion } from 'framer-motion';
import { useRef, useCallback } from 'react';

interface QuickReactionButtonProps {
  emoji: string;
  label: string;
  type: string;
  onSend: (type: string) => Promise<void>;
}

export default function QuickReactionButton({
  emoji,
  label,
  type,
  onSend,
}: QuickReactionButtonProps) {
  const debounceRef = useRef(false);

  const handleClick = useCallback(async () => {
    if (debounceRef.current) return;
    debounceRef.current = true;
    try {
      await onSend(type);
    } finally {
      setTimeout(() => {
        debounceRef.current = false;
      }, 1000);
    }
  }, [onSend, type]);

  return (
    <motion.button
      whileTap={{ scale: 0.94 }}
      whileHover={{ scale: 1.02 }}
      onClick={handleClick}
      className="flex flex-col items-center gap-2 rounded-2xl border border-rose-light/50 bg-white p-4 shadow-sm shadow-rose/5 transition-shadow hover:shadow-md hover:shadow-rose/10"
    >
      <span className="text-2xl">{emoji}</span>
      <span className="text-center text-[11px] font-medium leading-tight text-warm-muted">
        {label}
      </span>
    </motion.button>
  );
}
