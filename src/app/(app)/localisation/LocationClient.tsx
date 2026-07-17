'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { getCurrentLocation, formatLocation } from '@/lib/geolocation';
import { createClient } from '@/lib/supabase/client';
import { formatTimeInTimezone } from '@/lib/timezone';

interface LocationClientProps {
  userId: string;
  myName: string;
  myLocation: string | null;
  myTimezone: string;
  partnerName: string;
  partnerLocation: string | null;
  partnerTimezone: string;
}

export default function LocationClient({
  userId,
  myName,
  myLocation,
  myTimezone,
  partnerName,
  partnerLocation,
  partnerTimezone,
}: LocationClientProps) {
  const [localLoc, setLocalLoc] = useState(myLocation);
  const supabase = createClient();

  useEffect(() => {
    void (async () => {
      try {
        const loc = await getCurrentLocation();
        if (loc) {
          const label = formatLocation(loc);
          if (label && label !== myLocation) {
            setLocalLoc(label);
            await supabase
              .from('profiles')
              .update({ last_location: label })
              .eq('id', userId);
          }
        }
      } catch {
        // Geolocation failed silently
      }
    })();
  }, [userId]);

  function openMaps(city: string) {
    const encoded = encodeURIComponent(city);
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    if (isIOS) {
      window.open(`maps://maps.apple.com/?q=${encoded}`, '_blank');
    } else {
      window.open(
        `https://www.google.com/maps/search/${encoded}`,
        '_blank',
      );
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-5 px-4 py-5 pb-[env(safe-area-inset-bottom,24px)]">
      <div className="mb-1">
        <Link href="/" className="text-sm text-warm-muted hover:text-rose-dark">
          ← Retour
        </Link>
      </div>

      <h1 className="text-xl font-bold text-warm-brown">Localisation</h1>

      {/* My location */}
      <div className="rounded-3xl border border-rose-light/60 bg-white p-5 shadow-sm shadow-rose/5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-light/30 text-lg">
            🙂
          </span>
          <div>
            <p className="font-semibold text-warm-brown">{myName}</p>
            <p className="text-xs text-warm-muted/60">
              {formatTimeInTimezone(myTimezone)}
            </p>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between rounded-xl bg-rose-light/20 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-lg">📍</span>
            <span className="text-sm text-warm-brown">
              {localLoc || 'Position inconnue'}
            </span>
          </div>
          {localLoc && (
            <button
              onClick={() => openMaps(localLoc!)}
              className="rounded-lg bg-rose/20 px-3 py-1.5 text-xs font-medium text-rose-dark transition-colors hover:bg-rose/30"
            >
              Ouvrir
            </button>
          )}
        </div>
      </div>

      {/* Partner location */}
      <div className="rounded-3xl border border-rose-light/60 bg-white p-5 shadow-sm shadow-rose/5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-light/30 text-lg">
            🙂
          </span>
          <div>
            <p className="font-semibold text-warm-brown">{partnerName}</p>
            <p className="text-xs text-warm-muted/60">
              {formatTimeInTimezone(partnerTimezone)}
            </p>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between rounded-xl bg-rose-light/20 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-lg">📍</span>
            <span className="text-sm text-warm-brown">
              {partnerLocation || 'En attente...'}
            </span>
          </div>
          {partnerLocation && (
            <button
              onClick={() => openMaps(partnerLocation!)}
              className="rounded-lg bg-rose/20 px-3 py-1.5 text-xs font-medium text-rose-dark transition-colors hover:bg-rose/30"
            >
              Ouvrir
            </button>
          )}
        </div>
      </div>

      {/* Distance info */}
      <div className="rounded-3xl border border-rose-light/60 bg-white p-5 text-center shadow-sm shadow-rose/5">
        <p className="text-xs font-medium uppercase tracking-widest text-warm-muted">
          Distance approximative
        </p>
        <p className="mt-2 text-2xl font-bold text-warm-brown">~5 300 km</p>
        <p className="mt-1 text-xs text-warm-muted/60">
          Nantes ↔ Québec
        </p>
      </div>
    </div>
  );
}
