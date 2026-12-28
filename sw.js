// Offline copy of the tools, for the Home Screen app only (js/app.js registers this).
// With signal: the newest version, and the copy is refreshed. With no signal, or a slow one: the copy.
// A new tool needs its page adding to PAGES. The copy is refreshed as pages are used, so nothing needs a version number.
const CACHE = 'tools', WAIT = 3000;
let slowUntil = 0; // after one slow answer, use the copies straight away for a minute
const PAGES = ['/', '/mcp-game-day/', '/pf2e-generator/', '/army-roller/', '/board-games/', '/marvel-binder/', '/collection-tracker/'];
const FILES = ['/css/site.css', '/css/bar.css', '/css/bar.woff2', '/icons/favicon.svg', '/app.webmanifest', '/icons/app-180.png', '/js/app.js', '/js/cloud.js', '/js/firebase-config.js',
  ...['app', 'auth', 'firestore'].map(m => `/js/firebase-13.5.1/firebase-${m}.js`),
  ...['css/style.css', 'js/script.js', 'vendor/xlsx.full.min.js', 'data/generatordata.xlsx'].map(f => `/pf2e-generator/assets/${f}`),
  '/mcp-game-day/my-rosters.json', '/board-games/games.json', '/board-games/names.json', '/collection-tracker/models.json',
  ...['ff', 'goblin', 'msh', 'spidey'].map(c => `/marvel-binder/covers/${c}.webp`)];
const EXTRA = ['https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'];
const FONT = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
const key = url => { const u = new URL(url, location.origin); u.hash = ''; if (u.origin === location.origin) u.search = ''; return u.href; };

async function store(url, options) {
  const r = await fetch(url, options);
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  await (await caches.open(CACHE)).put(key(url), r.clone());
  return r;
}
const each = (list, f) => Promise.all(list.map(f));

async function fonts(text) {
  // Font links in the pages (some sit inside quoted code), then the Latin letters of each font.
  const links = new Set([...text.matchAll(/https:\/\/fonts\.googleapis\.com\/css2\?[^"'\\\s<>]+/g)].map(m => m[0].replaceAll('&amp;', '&')));
  await each([...links], async link => {
    const css = await (await store(link)).text();
    const latin = css.split('/*').filter(b => /^ latin(-ext)? \*\//.test(b)).join('');
    await each([...new Set([...latin.matchAll(/url\((https:[^)]+)\)/g)].map(m => m[1]))], u => store(u));
  });
}

async function saveAll() {
  const fresh = {cache: 'no-cache'};
  const pages = await each(PAGES, async p => (await store(p, fresh)).text());
  await each(FILES, f => store(f, fresh));
  const games = await (await caches.match(key('/board-games/games.json'))).json();
  // The rest is nice to have: a missing picture or font shouldn't stop the tools being saved.
  const army = pages[PAGES.indexOf('/army-roller/')].match(/art\/[\w-]+\.webp/g) || [];
  await Promise.allSettled([fonts(pages.join('\n')), ...EXTRA.map(u => store(u)), ...army.map(f => store('/army-roller/' + f)), ...games.filter(g => g.cover).map(g => store(new URL(g.cover, location.origin + '/board-games/').href))]);
  await (await caches.open(CACHE)).put('/saved', new Response(new Date().toISOString()));
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => {
  if (e.data === 'save') e.waitUntil(saveAll().then(() => e.source.postMessage('saved'), () => e.source.postMessage('not saved')));
});

async function newestOrCopy(event, url) {
  const copy = await caches.match(key(url));
  const net = (async () => {
    const r = await fetch(url, {cache: 'no-cache'});
    if (r.redirected) return Response.redirect(r.url);
    if (r.ok) { const body = await r.blob(); const whole = new Response(body, {status: 200, headers: r.headers}); await (await caches.open(CACHE)).put(key(url), whole.clone()); return whole; }
    return r;
  })();
  if (!copy) return net;
  event.waitUntil(net.catch(() => {}));
  let answered = false;
  const good = net.then(r => r.status < 500 ? r : copy, () => copy).finally(() => { answered = true; });
  if (Date.now() < slowUntil) return copy;
  return Promise.race([good, new Promise(done => setTimeout(done, WAIT)).then(() => { if (!answered) slowUntil = Date.now() + 60000; return copy; })]);
}
async function copyFirst(request) {
  const copy = await caches.match(key(request.url));
  if (copy) return copy;
  const r = await fetch(request);
  if (r.ok) await (await caches.open(CACHE)).put(key(request.url), r.clone());
  return r;
}

self.addEventListener('fetch', e => {
  const {request} = e, u = new URL(request.url);
  if (request.method !== 'GET' || request.headers.has('range')) return;
  if (FONT.test(u.href) || EXTRA.includes(u.href) || (u.origin === location.origin && /\.(jpg|webp|png|woff2)$/.test(u.pathname))) e.respondWith(copyFirst(request));
  else if (u.origin === location.origin && !u.pathname.startsWith('/__/')) e.respondWith(newestOrCopy(e, u.origin + u.pathname + u.search));
});
