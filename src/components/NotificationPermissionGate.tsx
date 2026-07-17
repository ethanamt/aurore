'use client';

import { useEffect, useState, useRef } from 'react';
import InstallPrompt from './InstallPrompt';

export default function NotificationPermissionGate() {
  const [status, setStatus] = useState<
    'loading' | 'unsupported' | 'needs-install' | 'denied' | 'granted'
  >('loading');
  const registered = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const isSupported =
      'serviceWorker' in navigator && 'PushManager' in window;

    if (!isSupported) {
      setStatus('unsupported');
      return;
    }

    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;

    if (isIOS && !isStandalone) {
      setStatus('needs-install');
      return;
    }

    if (Notification.permission === 'granted') {
      setStatus('granted');
      registerPushIfNeeded();
      return;
    }

    if (Notification.permission === 'denied') {
      setStatus('denied');
      return;
    }

    setStatus('loading');
    requestPermission();
  }, []);

  async function requestPermission() {
    try {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        setStatus('granted');
        await registerPushIfNeeded();
      } else {
        setStatus('denied');
      }
    } catch {
      setStatus('denied');
    }
  }

  async function registerPushIfNeeded() {
    if (registered.current) return;
    registered.current = true;

    try {
      const reg = await navigator.serviceWorker.ready;

      const sub = await reg.pushManager.getSubscription();

      if (sub) {
        const json = sub.toJSON();
        if (json.endpoint && json.keys) {
          await fetch('/api/push/subscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              endpoint: json.endpoint,
              keys: json.keys,
            }),
          });
        }
        return;
      }

      const newSub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
      });

      const json = newSub.toJSON();
      if (json.endpoint && json.keys) {
        await fetch('/api/push/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            endpoint: json.endpoint,
            keys: json.keys,
          }),
        });
      }
    } catch (err) {
      console.warn('Failed to register push subscription:', err);
    }
  }

  if (status === 'needs-install') {
    return <InstallPrompt />;
  }

  if (status === 'denied') {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-3 text-center text-xs text-amber-700">
        🔕 Notifications désactivées. Tu peux les réactiver dans les
        paramètres de ton téléphone.
      </div>
    );
  }

  if (status === 'unsupported') {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-3 text-center text-xs text-amber-700">
        🔕 Les notifications push ne sont pas supportées sur ce navigateur.
      </div>
    );
  }

  return null;
}
