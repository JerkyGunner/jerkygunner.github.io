// Keeps every tool out of search engines. Pages carry this tag themselves; this covers any that are rebuilt without it, such as /mcp-game-day/.
if (!document.querySelector('meta[name=robots]')) document.head.append(Object.assign(document.createElement('meta'), {name: 'robots', content: 'noindex'}));

// Only runs when the site is opened from a Home Screen icon: keeps a copy of every tool on the phone (see /sw.js).
// In a normal browser tab this does nothing.
(() => {
  const app = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  if (!app || !('serviceWorker' in navigator)) return;
  const say = t => { const el = document.getElementById('offline'); if (el) { el.textContent = t; el.hidden = false; } };
  const saved = async () => !!(await caches.match('/saved'));
  (async () => {
    navigator.storage?.persist?.().catch(() => {});
    if (await saved()) say('Saved on this phone. Works without signal.');
    else say('Saving the tools to this phone. Keep this open for a moment.');
    await navigator.serviceWorker.register('/sw.js', {updateViaCache: 'none'});
    const worker = (await navigator.serviceWorker.ready).active;
    navigator.serviceWorker.addEventListener('message', e => {
      if (e.data === 'saved') say('Saved on this phone. Works without signal.');
      if (e.data === 'not saved') say("Not everything is saved yet. Open this page again when you have signal.");
    });
    if (!(await saved())) worker.postMessage('save');
  })().catch(() => say("Couldn't save the tools to this phone. They still work with signal."));
})();
