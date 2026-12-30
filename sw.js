// Offline cache for the app shell. WaniKani API calls always go to the network.
const V = 'jhub-v94';
const SHELL = ['./', 'index.html', 'css/app.css', 'js/app.js', 'js/wk.js', 'js/kana.js', 'js/grader.js', 'js/kanjify.js', 'js/meaning.js', 'js/ai.js', 'js/prefs.js', 'js/i18n.js', 'js/grammar.js', 'js/conj.js', 'js/mywords.js', 'data/frames.js', 'js/sync.js', 'js/offline.js', 'js/whisper.js', 'js/whisper-worker.js', 'data/lessons.js', 'data/unit2a.js', 'data/unit2b.js', 'data/unit3a.js', 'data/unit3b.js', 'data/unit4a.js', 'data/unit4b.js', 'data/guides.js', 'data/drills.js', 'data/extra-drills.js', 'data/particle-fit.js', 'js/extra-drills.js', 'js/extra-drills-ui.js', 'js/media.js', 'data/media-texts.js', 'data/media-words.js', 'data/stories.js', 'data/kanavocab.js', 'data/sentwords.js', 'data/sentparts.js', 'data/glossary.js', 'js/draw.js', 'js/diagrams.js', 'js/vendor/qrcode.js', 'js/vendor/anthropic.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== 'jhub-tts' && k !== 'jhub-audio' && k !== 'jhub-models' && k !== 'jhub-fonts' && k !== 'jhub-data' && k !== 'transformers-cache').map(k => caches.delete(k))))); self.clients.claim(); });
// A player that asks for part of a recording (Safari always does, others when you skip ahead) must get just that part
async function part(req, res) {
  const g = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') || ''); if (!g || res.status !== 200) return res;
  const b = await res.arrayBuffer(), from = +g[1], to = Math.min(g[2] ? +g[2] : Infinity, b.byteLength - 1), type = res.headers.get('Content-Type') || 'audio/mpeg';
  if (from > to) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${b.byteLength}` } });
  return new Response(b.slice(from, to + 1), { status: 206, headers: { 'Content-Type': type, 'Content-Length': String(to - from + 1), 'Content-Range': `bytes ${from}-${to}/${b.byteLength}`, 'Accept-Ranges': 'bytes' } });
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.hostname === 'api.wanikani.com') return;
  // Network first so updates show up, but give up after 4 s and use the saved copy, so a slow or
  // dropped connection never leaves a blank screen. Page loads fall back to the saved index.html.
  // Recorded sentences never change (the name is a hash of the text, and a new take gets a new ?v=): play the saved copy, save new ones
  // in jhub-audio, which js/offline.js fills by itself and app updates keep.
  if (u.origin === location.origin && /\/audio\/[0-9a-f]{8}\.mp3$/.test(u.pathname)) {
    e.respondWith(caches.open('jhub-audio').then(c => c.match(u.href).then(m => m || fetch(u.href).then(async r => { if (r.ok && r.status === 200) await c.put(u.href, r.clone()); return r; }))).then(r => part(e.request, r)));
    return;
  }
  // Stroke order for every character in one file (a new version gets a new ?v=): js/offline.js saves it once
  if (u.origin === location.origin && u.pathname.endsWith('/data/strokes.json')) {
    e.respondWith(caches.open('jhub-data').then(c => c.match(u.href).then(m => m || fetch(e.request).then(async r => { if (r.ok) { await Promise.all((await c.keys()).map(k => c.delete(k))); await c.put(u.href, r.clone()); } return r; }))));
    return;
  }
  // The built-in speech checker's library (pinned versions never change): keep it for offline use
  if (u.hostname === 'cdn.jsdelivr.net' && /^\/npm\/(@huggingface\/transformers|onnxruntime-web)@\d/.test(u.pathname)) {
    e.respondWith(caches.open('jhub-models').then(c => c.match(e.request.url).then(m => m || fetch(e.request).then(r => { if (r.ok) c.put(e.request.url, r.clone()); return r; }))));
    return;
  }
  if (u.origin === location.origin) {
    const nav = e.request.mode === 'navigate';
    // no-cache: always ask the server whether the file changed, so a new version shows on the next load
    const net = fetch(nav ? e.request.url : e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(nav ? 'index.html' : e.request, c)); } return r; });
    const cached = () => caches.match(nav ? 'index.html' : e.request, { ignoreSearch: true }).then(m => m || (nav ? caches.match('./') : null));
    const timeout = new Promise(res => setTimeout(res, 4000)).then(cached);
    e.respondWith(Promise.race([net.catch(cached), timeout.then(m => m || net)]).then(r => r || net).catch(() => cached().then(m => m || new Response('<!doctype html><meta name=viewport content="width=device-width"><p style="font:16px system-ui;padding:24px">No connection and no saved copy yet. Connect to the internet and reopen the app.</p>', { headers: { 'Content-Type': 'text/html' } }))));
  } else if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.open('jhub-fonts').then(c => c.match(e.request.url).then(m => m || fetch(e.request).then(r => { if (r.ok) c.put(e.request.url, r.clone()); return r; }))));
  }
});
