import { cleanupOutdatedCaches, precacheAndRoute } from 'workbox-precaching'

// Service Worker for handling notifications and background actions

cleanupOutdatedCaches()

// This variable will be replaced with the list of assets to precache
precacheAndRoute(self.__WB_MANIFEST)

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  // Focus the window if open, otherwise open a new one
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (let i = 0; i < windowClients.length; i++) {
        const client = windowClients[i];
        if ('focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow('/');
      }
    })
  );
});

// --- Push notifications -----------------------------------------------
// IMPORTANT: this 'push' handler only fires for messages sent through the
// Web Push protocol from a real push server. This app currently has no
// push server (it relies on Supabase Realtime over a websocket, which only
// works while the page/tab is open and connected). Notifications shown via
// registration.showNotification() from within the running app (see
// ChatContext.tsx) work without this handler, but they CANNOT fire while
// the browser/tab is fully closed or the OS has suspended it.
//
// To get true "notified even when the app is closed" behaviour on mobile,
// you need a backend that holds Web Push subscriptions (from
// PushManager.subscribe()) and calls the Push API when a new message is
// inserted - e.g. a Supabase Edge Function triggered by a database webhook
// on the `messages` table, which sends a Web Push payload to the
// recipient's stored subscription. This handler is left in place so that
// such a backend can be added later without further client changes.
self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: 'New message', body: event.data ? event.data.text() : '' };
  }

  const title = data.title || 'New message';
  const options = {
    body: data.body || 'You have a new message',
    icon: '/icon.svg',
    tag: 'studyhub-chat',
    renotify: true,
    data: data.url ? { url: data.url } : undefined,
  };

  event.waitUntil(self.registration.showNotification(title, options));
});
