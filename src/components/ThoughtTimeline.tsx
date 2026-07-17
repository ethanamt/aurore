'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { formatRelativeTime } from '@/lib/timezone';
import { THOUGHT_LABELS } from '@/lib/config';
import type { Thought } from '@/types/database.types';

interface ThoughtTimelineProps {
  userId: string;
  partnerId: string;
}

export default function ThoughtTimeline({
  userId,
  partnerId,
}: ThoughtTimelineProps) {
  const [thoughts, setThoughts] = useState<Thought[]>([]);

  useEffect(() => {
    const supabase = createClient();

    void (async () => {
      const { data } = await supabase
        .from('thoughts')
        .select('*')
        .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`)
        .order('created_at', { ascending: false })
        .limit(50);

      if (data) setThoughts(data);
    })();

    const channel = supabase
      .channel('thoughts-timeline')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'thoughts',
          filter: `sender_id=eq.${userId}`,
        },
        (payload) => {
          const t = payload.new as Thought;
          if (t) {
            setThoughts((prev) => [t, ...prev]);
          }
        },
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'thoughts',
          filter: `recipient_id=eq.${userId}`,
        },
        (payload) => {
          const t = payload.new as Thought;
          if (t) {
            setThoughts((prev) => [t, ...prev]);
          }
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [userId]);

  const sorted = [...thoughts].sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );

  const urgentUnread = sorted.filter(
    (t) => t.type === 'urgent' && t.recipient_id === userId && !t.read_at,
  );
  const rest = sorted.filter(
    (t) => !(t.type === 'urgent' && t.recipient_id === userId && !t.read_at),
  );
  const display = [...urgentUnread, ...rest];

  if (display.length === 0) {
    return (
      <div className="rounded-2xl border border-rose-light/30 bg-white/50 py-10 text-center">
        <p className="text-sm text-warm-muted/60">
          Aucune pensée pour l&apos;instant
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <AnimatePresence mode="popLayout">
        {display.map((thought) => {
          const isMine = thought.sender_id === userId;
          const isUrgentUnread =
            thought.type === 'urgent' &&
            thought.recipient_id === userId &&
            !thought.read_at;
          const label =
            thought.type === 'custom'
              ? thought.message
              : thought.type === 'urgent'
                ? '‼️ Urgent'
                : THOUGHT_LABELS[thought.type as keyof typeof THOUGHT_LABELS]
                    ?.label ?? thought.type;

          return (
            <motion.div
              key={thought.id}
              layout
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className={`rounded-2xl border p-3.5 ${
                isUrgentUnread
                  ? 'border-red-200 bg-red-50/60'
                  : isMine
                    ? 'border-rose-light/40 bg-white'
                    : 'border-rose-light/20 bg-white/70'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-light/30 text-sm">
                    {isMine ? '🙂' : '🙂'}
                  </span>
                  <div>
                    <p
                      className={`text-sm font-medium ${
                        isUrgentUnread
                          ? 'text-red-600'
                          : isMine
                            ? 'text-warm-brown'
                            : 'text-warm-brown/80'
                      }`}
                    >
                      {label}
                    </p>
                    {thought.message && thought.type !== 'custom' && (
                      <p className="mt-0.5 text-xs text-warm-muted/60">
                        {thought.message}
                      </p>
                    )}
                  </div>
                </div>
                <span className="whitespace-nowrap text-[10px] text-warm-muted/40">
                  {formatRelativeTime(thought.created_at)}
                </span>
              </div>
              {isUrgentUnread && (
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                  <span className="text-[10px] font-semibold text-red-500">
                    Non lu
                  </span>
                </div>
              )}
              {thought.read_at && !isMine && (
                <div className="mt-1">
                  <span className="text-[10px] text-rose-dark/50">
                    Lu {formatRelativeTime(thought.read_at)}
                  </span>
                </div>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
