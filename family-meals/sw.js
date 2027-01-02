// Keeps a copy of the meal planner on the device, so it opens in a shop with no signal. Your meals and lists are kept separately, by Firestore.
// With signal: the newest version. Without, or after 3 seconds: the copy. New files need adding to FILES.
const CACHE = 'family-meals';
const FILES = ['/family-meals/', '/family-meals/app.webmanifest', '/family-meals/icon.svg', '/family-meals/ideas.js', '/family-meals/recipe.js', '/family-meals/learn.js', '/family-meals/list.js', '/family-meals/house.js', '/js/cloud.js', '/js/firebase-config.js',
  ...['app', 'auth', 'firestore'].map(m => `/js/firebase-13.5.1/firebase-${m}.js`)];
const FONT = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'no-cache'}))))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), mine = u.origin === location.origin && FILES.includes(u.pathname);
  if (e.request.method !== 'GET' || !(mine || FONT.test(u.href))) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), name = mine ? u.pathname : u.href, copy = await cache.match(name);
    if (copy && !mine) return copy;
    const net = fetch(e.request, mine ? {cache: 'no-cache'} : undefined).then(async r => { if (r.ok) await cache.put(name, r.clone()); return r; });
    if (!copy) return net;
    e.waitUntil(net.catch(() => {}));
    return Promise.race([net.then(r => r.ok ? r : copy, () => copy), new Promise(done => setTimeout(() => done(copy), 3000))]);
  })());
});
