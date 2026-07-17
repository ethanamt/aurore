'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { detectTimezone } from '@/lib/timezone';
import { useRouter } from 'next/navigation';
import NotificationPermissionGate from '@/components/NotificationPermissionGate';
import Link from 'next/link';

interface SettingsClientProps {
  userId: string;
  currentName: string;
  currentEmoji: string;
  currentTimezone: string;
}

export default function SettingsClient({
  userId,
  currentName,
  currentEmoji,
  currentTimezone,
}: SettingsClientProps) {
  const [name, setName] = useState(currentName);
  const [emoji, setEmoji] = useState(currentEmoji);
  const [timezone, setTimezone] = useState(currentTimezone);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .upsert({
        id: userId,
        display_name: name,
        avatar_emoji: emoji,
        timezone,
      })
      .eq('id', userId);

    if (!error) {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
    setSaving(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }

  async function detectMyTimezone() {
    const tz = detectTimezone();
    setTimezone(tz);
  }

  return (
    <div className="flex flex-1 flex-col gap-6 px-4 py-6 pb-[env(safe-area-inset-bottom,24px)]">
      <div className="mb-1">
        <Link href="/" className="text-sm text-warm-muted hover:text-rose-dark">
          ← Retour
        </Link>
      </div>

      <h1 className="text-xl font-bold text-warm-brown">Réglages</h1>

      <form onSubmit={handleSave} className="space-y-5">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-warm-muted">
            Prénom
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={30}
            className="w-full rounded-xl border border-rose-light/50 bg-white px-4 py-2.5 text-sm text-warm-brown outline-none transition-colors focus:border-rose"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-warm-muted">
            Avatar (emoji)
          </label>
          <input
            type="text"
            value={emoji}
            onChange={(e) => setEmoji(e.target.value)}
            maxLength={2}
            className="w-full rounded-xl border border-rose-light/50 bg-white px-4 py-2.5 text-sm text-warm-brown outline-none transition-colors focus:border-rose"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-warm-muted">
            Fuseau horaire
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="flex-1 rounded-xl border border-rose-light/50 bg-white px-4 py-2.5 text-sm text-warm-brown outline-none transition-colors focus:border-rose"
            />
            <button
              type="button"
              onClick={detectMyTimezone}
              className="rounded-xl border border-rose-light/50 bg-white px-3 py-2.5 text-xs text-warm-muted hover:bg-rose-light/20"
            >
              Auto
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-xl bg-gradient-to-r from-rose to-rose-dark py-3 text-sm font-semibold text-white shadow-sm shadow-rose/20 transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          {saving ? 'Sauvegarde...' : saved ? '✓ Sauvegardé' : 'Sauvegarder'}
        </button>
      </form>

      <div className="border-t border-rose-light/40 pt-5">
        <h2 className="mb-3 text-sm font-semibold text-warm-brown">
          Notifications
        </h2>
        <NotificationPermissionGate />
      </div>

      <div className="border-t border-rose-light/40 pt-5">
        <button
          onClick={handleLogout}
          className="w-full rounded-xl border border-red-200 bg-red-50/50 py-3 text-sm font-medium text-red-500 transition-colors hover:bg-red-100"
        >
          Se déconnecter
        </button>
      </div>
    </div>
  );
}
