'use client';

import { useEffect, useState } from 'react';
import { CITIES } from '@/lib/config';
import { formatTimeInTimezone, getOffsetLabel } from '@/lib/timezone';

interface PartnerStatusWidgetProps {
  partnerLocation?: string | null;
}

export default function PartnerStatusWidget({
  partnerLocation,
}: PartnerStatusWidgetProps) {
  const [leftTime, setLeftTime] = useState('');
  const [rightTime, setRightTime] = useState('');
  const [offset, setOffset] = useState('');

  useEffect(() => {
    function update() {
      setLeftTime(formatTimeInTimezone(CITIES.left.timezone));
      setRightTime(formatTimeInTimezone(CITIES.right.timezone));
      setOffset(getOffsetLabel(CITIES.left.timezone, CITIES.right.timezone));
    }
    update();
    const id = setInterval(update, 60000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="rounded-3xl border border-rose-light/60 bg-white p-5 shadow-sm shadow-rose/5">
      <div className="flex items-center justify-between">
        <div className="text-center">
          <div className="mb-1 flex items-center justify-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <p className="text-[11px] font-semibold uppercase tracking-widest text-warm-muted">
              {CITIES.left.label}
            </p>
          </div>
          <p className="mt-1 text-3xl font-bold tabular-nums tracking-tight text-warm-brown">
            {leftTime}
          </p>
        </div>

        <div className="flex flex-col items-center gap-1">
          <div className="h-px w-16 bg-gradient-to-r from-transparent via-rose-light to-transparent" />
          <span className="rounded-full bg-rose-light/40 px-3 py-0.5 text-[11px] font-semibold text-rose-dark">
            {offset}
          </span>
          <div className="h-px w-16 bg-gradient-to-r from-transparent via-rose-light to-transparent" />
        </div>

        <div className="text-center">
          <div className="mb-1 flex items-center justify-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose/60" />
            <p className="text-[11px] font-semibold uppercase tracking-widest text-warm-muted">
              {CITIES.right.label}
            </p>
          </div>
          <p className="mt-1 text-3xl font-bold tabular-nums tracking-tight text-warm-brown">
            {rightTime}
          </p>
        </div>
      </div>

      {partnerLocation && (
        <div className="mt-3 flex items-center justify-center gap-1.5 border-t border-rose-light/30 pt-3">
          <span className="h-1.5 w-1.5 rounded-full bg-rose/40" />
          <p className="text-xs text-warm-muted/70">
            {CITIES.right.label} — {partnerLocation}
          </p>
        </div>
      )}
    </div>
  );
}
