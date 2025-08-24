/* Dynamic Static: versioned data cache service worker */
const MANIFEST_URL = '/data/manifest.json';
let ACTIVE_CACHE = null; // set during install

async function fetchManifest(){
  const res = await fetch(MANIFEST_URL, { cache: 'no-store' });
  if(!res.ok) throw new Error('manifest fetch failed: '+res.status);
  return res.json();
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    try {
      const manifest = await fetchManifest();
      ACTIVE_CACHE = `ds-data-${manifest.version}`;
      const cache = await caches.open(ACTIVE_CACHE);
      const urls = Object.keys(manifest.files);
      await cache.addAll([...urls, MANIFEST_URL]);
      self.skipWaiting();
      console.log('[sw] cached data files', { count: urls.length, cache: ACTIVE_CACHE });
    } catch (err) {
      console.warn('[sw] install: manifest unavailable (offline first-run?)', err);
    }
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    // Determine current cache name (may not have been set if install failed)
    if(!ACTIVE_CACHE){
      try { const manifest = await fetchManifest(); ACTIVE_CACHE = `ds-data-${manifest.version}`; } catch {/* ignore */}
    }
    const keep = new Set([ACTIVE_CACHE]);
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('ds-data-') && !keep.has(k)).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (url.pathname.startsWith('/data/') && url.pathname.endsWith('.json')) {
    event.respondWith((async () => {
      // Use freshest known cache; fall back to dynamic name
      const keys = await caches.keys();
      const dataCaches = keys.filter(k => k.startsWith('ds-data-')).sort().reverse();
      const cacheName = ACTIVE_CACHE || dataCaches[0];
      const cache = await caches.open(cacheName || 'ds-data-legacy');
      const cached = await cache.match(req);
      const net = (async() => {
        try {
          const fresh = await fetch(req, { cache: 'no-store' });
            if (fresh.ok) await cache.put(req, fresh.clone());
            return fresh;
        } catch (e) {
          return cached || Response.error();
        }
      })();
      return cached || net;
    })());
  }
});
