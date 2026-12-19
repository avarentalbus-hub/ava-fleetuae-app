const CACHE = 'fleettrip-driver-simple-v1.1';
const base = self.registration.scope;
const files = ['index.html','app.css','driver.css','config.js','supabase.js','manifest.webmanifest','icon-192.png','icon-512.png'];
const urls = new Set(files.map(file => new URL(file, base).href));
self.addEventListener('install', event => event.waitUntil(
  caches.open(CACHE).then(cache => cache.addAll([...urls])).then(() => self.skipWaiting())
));
self.addEventListener('activate', event => event.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('fleettrip-driver-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(base)) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(() => caches.open(CACHE).then(c => c.match(new URL('index.html',base).href))));
  } else if (urls.has(url.href)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(event.request);
        if (response.ok) await cache.put(event.request, response.clone());
        return response;
      } catch { return (await cache.match(event.request)) || Response.error(); }
    })());
  }
});
