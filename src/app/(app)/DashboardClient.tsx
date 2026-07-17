'use client';

import { useState, useCallback, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { THOUGHT_LABELS } from '@/lib/config';
import PartnerStatusWidget from '@/components/PartnerStatusWidget';
import QuickReactionButton from '@/components/QuickReactionButton';
import UrgentButton from '@/components/UrgentButton';
import ThoughtTimeline from '@/components/ThoughtTimeline';
import StreakCounter from '@/components/StreakCounter';
import NotificationPermissionGate from '@/components/NotificationPermissionGate';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { getCurrentLocation, formatLocation } from '@/lib/geolocation';
import type { Thought } from '@/types/database.types';

interface DashboardClientProps {
  userId: string;
  partnerId: string;
  myName: string;
  partnerName: string;
  partnerEmoji: string;
  partnerLocation: string | null;
}

export default function DashboardClient({
  userId,
  partnerId,
  myName,
  partnerName,
  partnerLocation,
}: DashboardClientProps) {
  const [customMessage, setCustomMessage] = useState('');
  const [showCustom, setShowCustom] = useState(false);
  const [recentSent, setRecentSent] = useState<string | null>(null);
  const [thoughts, setThoughts] = useState<Thought[]>([]);

  const supabase = createClient();

  const sendThought = useCallback(
    async (type: string, message?: string) => {
      try {
        await fetch('/api/thoughts/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type,
            message: message ?? undefined,
            recipient_id: partnerId,
          }),
        });
        setRecentSent(type);
        setTimeout(() => setRecentSent(null), 1500);
      } catch (e) {
        console.error('Failed to send thought', e);
      }
    },
    [partnerId],
  );

  // Geolocation on mount
  useEffect(() => {
    const supabase = createClient();
    void (async () => {
      const loc = await getCurrentLocation();
      if (loc) {
        const label = formatLocation(loc);
        if (label) {
          await supabase
            .from('profiles')
            .update({ last_location: label })
            .eq('id', userId);
        }
      }
    })();
  }, [userId]);

  const handleCustomSend = useCallback(async () => {
    if (!customMessage.trim()) return;
    await sendThought('custom', customMessage.trim());
    setCustomMessage('');
    setShowCustom(false);
  }, [customMessage, sendThought]);

  return (
    <div className="flex flex-1 flex-col gap-5 px-4 py-5 pb-[env(safe-area-inset-bottom,24px)]">
      <PartnerStatusWidget partnerLocation={partnerLocation} />

      <div className="flex items-center justify-between gap-3 flex-wrap">
        <StreakCounter
          thoughts={thoughts}
          userId={userId}
          partnerId={partnerId}
        />
        <div className="flex-shrink-0">
          <NotificationPermissionGate />
        </div>
      </div>

      <section>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-warm-muted">
          Envoyer une pensée
        </h2>
        <div className="grid grid-cols-3 gap-2">
          {Object.entries(THOUGHT_LABELS).map(([type, config]) => (
            <QuickReactionButton
              key={type}
              emoji={config.emoji}
              label={config.label}
              type={type}
              onSend={(t) => sendThought(t)}
            />
          ))}
          <button
            onClick={() => setShowCustom(!showCustom)}
            className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-rose-light/50 bg-white/50 p-4 text-xs text-warm-muted transition-colors hover:bg-white hover:shadow-sm"
          >
            <span className="text-2xl">✏️</span>
            <span>Message</span>
          </button>
        </div>
      </section>

      <AnimatePresence>
        {showCustom && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="flex gap-2 rounded-2xl border border-rose-light/40 bg-white p-2">
              <input
                type="text"
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCustomSend();
                }}
                maxLength={140}
                placeholder="Ton message (140 car. max)"
                className="flex-1 rounded-xl border-0 bg-rose-light/20 px-3 py-2 text-sm text-warm-brown placeholder-warm-muted/40 outline-none"
              />
              <button
                onClick={handleCustomSend}
                disabled={!customMessage.trim()}
                className="rounded-xl bg-gradient-to-r from-rose to-rose-dark px-4 py-2 text-xs font-semibold text-white disabled:opacity-40"
              >
                Envoyer
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <UrgentButton onSend={() => sendThought('urgent')} />

      <AnimatePresence>
        {recentSent && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 rounded-full bg-white/90 px-5 py-2.5 text-sm font-medium text-warm-brown shadow-lg shadow-rose/10 backdrop-blur-sm"
          >
            {recentSent === 'urgent'
              ? '‼️ Envoyé !'
              : recentSent === 'custom'
                ? '✉️ Message envoyé !'
                : '✨ Pensée envoyée !'}
          </motion.div>
        )}
      </AnimatePresence>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-warm-muted">
            Timeline
          </h2>
        </div>
        <ThoughtTimeline userId={userId} partnerId={partnerId} />
      </section>

      <Link
        href="/chat"
        className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-rose to-rose-dark text-2xl text-white shadow-lg shadow-rose/30 transition-transform hover:scale-105 active:scale-95"
        style={{ bottom: 'calc(env(safe-area-inset-bottom, 16px) + 16px)' }}
      >
        💬
      </Link>
    </div>
  );
}
