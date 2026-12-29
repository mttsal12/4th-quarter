// Lets the app open with no signal. Always asks the network first, so a new
// version shows straight away. Scores are never stored here: app.js keeps the
// last ones and says how old they are.
const CACHE = 'wio-3';
const SHELL = ['./', 'manifest.webmanifest', 'css/app.css', 'css/looks.css', 'css/emblem.css', 'js/app.js', 'js/looks.js', 'js/fx.js', 'js/ui.js', 'js/feed.js', 'js/watch.js', 'js/channels.js', 'js/teams.js', 'icons/4q.svg', 'icons/4q-192.png'];
const FONTS = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'no-cache' })))));
});

// Other apps live on this address too, so only this app's own old copies go.
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('wio-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (FONTS.includes(url.origin)) return e.respondWith(fontFirst(e.request));
  if (url.origin === self.location.origin) e.respondWith(networkFirst(e.request));
});

async function networkFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    // 'no-cache' checks every file, so old and new files never mix after an update.
    const res = await fetch(request.url, { cache: 'no-cache' });
    if (res.ok) cache.put(request, res.clone());
    return res;
  } catch (err) {
    const old = await cache.match(request, { ignoreSearch: true });
    if (old) return old;
    throw err;
  }
}

async function fontFirst(request) {
  const cache = await caches.open(CACHE);
  const old = await cache.match(request);
  if (old) return old;
  const res = await fetch(request);
  if (res.ok) cache.put(request, res.clone());
  return res;
}
