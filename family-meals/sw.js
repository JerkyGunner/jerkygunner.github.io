// The planner moved to /censina/. This replaces the old service worker on devices that have it: it clears the old copy and forwards to the new address, with or without signal.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.delete('family-meals').then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.mode === 'navigate') e.respondWith(Response.redirect('/censina/')); });
