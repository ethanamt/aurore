import type { PrecacheEntry, SerwistGlobalConfig } from 'serwist';
import { installSerwist } from '@serwist/sw';

// @ts-ignore - ServiceWorkerGlobalScope is available at runtime but not in DOM lib
const ctx: ServiceWorkerGlobalScope & SerwistGlobalConfig & { __SW_MANIFEST?: (PrecacheEntry | string)[] } = self;

installSerwist({
  precacheEntries: ctx.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
});

// @ts-ignore - PushEvent type
ctx.addEventListener('push', (event) => {
  const data = event.data?.json() ?? {};
  const isUrgent = data.type === 'urgent';

  event.waitUntil(
    ctx.registration.showNotification(data.title ?? 'Aurore', {
      body: data.body ?? '',
      icon: '/icons/icon-192.png',
      badge: '/icons/badge-72.png',
      data: { url: data.url ?? '/' },
      tag: isUrgent ? 'urgent' : (data.type ?? 'default'),
      renotify: isUrgent,
      requireInteraction: isUrgent,
      vibrate: isUrgent ? [200, 100, 200, 100, 300] : [100, 50, 100],
    }),
  );
});

// @ts-ignore - NotificationEvent type
ctx.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(ctx.clients.openWindow(event.notification.data?.url ?? '/'));
});
