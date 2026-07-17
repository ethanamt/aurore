'use client';

import { motion } from 'framer-motion';
import { format, differenceInCalendarDays } from 'date-fns';

interface StreakCounterProps {
  thoughts: { created_at: string; sender_id: string }[];
  userId: string;
  partnerId: string;
}

export default function StreakCounter({
  thoughts,
  userId,
  partnerId,
}: StreakCounterProps) {
  const days = new Set<string>();

  for (const t of thoughts) {
    const day = format(new Date(t.created_at), 'yyyy-MM-dd');
    days.add(day);
  }

  const sorted = [...days].sort();
  let streak = 0;

  if (sorted.length > 0) {
    const today = format(new Date(), 'yyyy-MM-dd');
    const yesterday = format(
      new Date(Date.now() - 86400000),
      'yyyy-MM-dd',
    );
    const last = sorted[sorted.length - 1];

    if (last === today || last === yesterday) {
      streak = 1;
      for (let i = sorted.length - 2; i >= 0; i--) {
        const curr = new Date(sorted[i]);
        const next = new Date(sorted[i + 1]);
        if (differenceInCalendarDays(next, curr) === 1) {
          streak++;
        } else {
          break;
        }
      }
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="inline-flex items-center gap-1.5 rounded-full bg-rose-light/30 px-3.5 py-1.5"
    >
      <span className="text-sm">🔥</span>
      <span className="text-sm font-bold text-rose-dark">{streak}</span>
      <span className="text-xs text-warm-muted">
        jour{streak > 1 ? 's' : ''} de suite
      </span>
    </motion.div>
  );
}
