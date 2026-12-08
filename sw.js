// Offline cache for the app shell. WaniKani API calls always go to the network.
const V = 'jhub-v6';
const SHELL = ['./', 'index.html', 'css/app.css', 'js/app.js', 'js/wk.js', 'js/kana.js', 'js/ai.js', 'js/prefs.js', 'js/i18n.js', 'data/lessons.js', 'data/unit2a.js', 'data/unit2b.js', 'data/unit3a.js', 'data/unit3b.js', 'data/unit4a.js', 'data/unit4b.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.hostname === 'api.wanikani.com') return;
  // network first for app files so updates show up, cache as fallback (offline)
  if (u.origin === location.origin) {
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
  } else if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.match(e.request).then(m => m || fetch(e.request).then(r => { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); return r; })));
  }
});
