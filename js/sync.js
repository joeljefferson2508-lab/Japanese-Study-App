// Sync across devices. Progress, settings and keys are stored in one secret GitHub Gist owned by the learner,
// encrypted on the device with their passphrase (AES-GCM, key from PBKDF2). GitHub only ever sees ciphertext.
// A new device needs just the sync code (the gist id, usually opened as a link) and the passphrase:
// everything else, including the GitHub token used for saving, comes down inside the encrypted data.
(function () {
  const LS = WK.LS;
  const SYNCED = /^(settings|display|g\.done|g\.stats|taught|days|listen\.wk|wk\.token|ai\.key|ai\.ws|ai\.keyAt|gcloud\.key|gh\.token|stories\.read|passages\.read|ckpt|skill|lessonmiss|gsrs|mined|habits|pace|wuse|taughtat|daylog|knownhist|goaldays|beststreak|draw\.stats|drills|media|hw|vac|plan|lp|gopen|gseen|gen\..+|quiz\..+|srs\.partial\..+)$/;
  const FILE = 'japanese-study-hub.sync';
  const raw = { get: LS.get, set: LS.set, del: LS.del };
  const mt = () => raw.get('sync.mt', {});
  const touch = k => { if (!SYNCED.test(k)) return; const m = mt(); m[k] = Date.now(); raw.set('sync.mt', m); schedule(); };
  // record when each synced value changes, and when each item in it does
  const stamp = (k, ids) => { if (!ids.length) return; const it = raw.get('sync.it', {}), s = it[k] || (it[k] = {}), now = Date.now(); ids.forEach(id => { s[id] = Math.max(now, (s[id] || 0) + 1); }); raw.set('sync.it', it); };
  const diff = (k, a, b) => { a = toMap(k, a); b = toMap(k, b); return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(id => !same(a[id], b[id])); };
  LS.set = (k, v) => { const ids = isMap(k) ? diff(k, raw.get(k, null), v) : null; raw.set(k, v); if (ids) stamp(k, ids); touch(k); };
  LS.del = k => { const ids = isMap(k) ? diff(k, raw.get(k, null), null) : null; raw.del(k); if (ids) stamp(k, ids); touch(k); };
  if (window.PREFS) { const ps = PREFS.set; PREFS.set = (k, v) => { ps(k, v); stamp('display', [k]); touch('display'); }; }

  // ---- crypto ----
  const enc = new TextEncoder(), dec = new TextDecoder();
  // in pieces: handing a big file to fromCharCode in one go overflows the stack, and nothing would sync any more
  const b64 = u => { u = new Uint8Array(u); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  // Making the key is slow on purpose, so the last one is kept while the app is open
  let kept = null;
  async function keyFrom(pass, salt) {
    const id = pass + '|' + b64(salt); if (kept && kept.id === id) return kept.key;
    const base = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 250000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    kept = { id, pass, salt, key }; return key;
  }
  async function seal(obj, pass) {
    const salt = kept && kept.pass === pass ? kept.salt : crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await keyFrom(pass, salt), enc.encode(JSON.stringify(obj)));
    return JSON.stringify({ v: 1, salt: b64(salt), iv: b64(iv), ct: b64(ct) });
  }
  async function open(text, pass) {
    const o = JSON.parse(text);
    if (!o.ct) return { data: {}, mt: {} }; // new, empty sync file
    try { const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(o.iv) }, await keyFrom(pass, unb64(o.salt)), unb64(o.ct)); return JSON.parse(dec.decode(pt)); }
    catch { throw new Error('Wrong passphrase.'); }
  }

  // ---- local snapshot and merge ----
  // Devices are combined item by item, never file by file, so progress made on two devices at once is all kept.
  //   MAPS    values made of many separate items (one card, one word, one setting). Every item has its own change time in
  //           LS 'sync.it' {key: {item: time}}; an item with a time but no value was deleted. 'sync.base' holds the times both
  //           sides had at the last sync. Changed on one side since: that side wins. Changed on both: MAPS[key] picks.
  //   UNION   lists that only grow.   MAX  numbers that only go up.   daylog  today's counts are added together.
  //   Anything else: the last change wins.
  // sync.js runs before app.js, whose copies in memory are refreshed by the Sync.onMerge callback. Without that, its next
  // save would write the old copy back over what just came in.
  const further = (a, b) => (a.s || 0) - (b.s || 0) || (a.due || 0) - (b.due || 0); // the review card that got further
  const tried = (a, b) => (a.ok || 0) + (a.miss || 0) - (b.ok || 0) - (b.miss || 0);
  const pickBy = f => (a, b) => { const d = f(a, b); return d > 0 ? a : d < 0 ? b : undefined; };
  const sum = a => Array.isArray(a) ? a.reduce((x, y) => x + (+y || 0), 0) : 0;
  const best = (a, b) => ({ ...a, best: Math.max(a.best || 0, b.best || 0), passed: a.passed && b.passed && a.passed !== true ? Math.min(a.passed, b.passed) : a.passed || b.passed });
  const MAPS = {
    hw: pickBy(further), gsrs: pickBy(further), mined: null, 'draw.stats': pickBy(tried),
    habits: pickBy((a, b) => (a.n || 0) - (b.n || 0) || (a.right || 0) - (b.right || 0)),
    drills: pickBy((a, b) => sum(a) - sum(b)), knownhist: pickBy((a, b) => sum(a) - sum(b)),
    ckpt: (a, b, newer) => best(newer, newer === a ? b : a), media: (a, b, newer) => { const o = newer === a ? b : a; return best({ ...o, ...newer }, o); },
    lp: (a, b) => Math.max(a, b), taughtat: (a, b) => Math.min(a, b), wuse: (a, b) => [Math.max(a[0], b[0]), Math.max(a[1], b[1])],
    skill: null, lessonmiss: null, pace: null, settings: null, display: null
  };
  const isMap = k => Object.prototype.hasOwnProperty.call(MAPS, k);
  const UNION = { 'g.done': 0, taught: 0, 'stories.read': 0, 'passages.read': 0, days: 400, goaldays: 400 }; // days: keep the last 400
  const MAX = new Set(['gopen', 'beststreak']);
  const dayNum = d => { const [y, m, x] = String(d).split('-').map(Number); return y * 372 + m * 31 + x; };
  // the two values whose items aren't simply their keys
  const toMap = (k, v) => {
    if (k === 'mined') return Object.fromEntries((Array.isArray(v) ? v : []).map(x => [x.id, x]));
    if (k === 'drills') { const { st, ...o } = v || {}; for (const x in st) o['st/' + x] = st[x]; return o; }
    return v && typeof v === 'object' ? v : {};
  };
  const fromMap = (k, m) => {
    if (k === 'mined') return Object.values(m).sort((a, b) => (b.t || 0) - (a.t || 0));
    if (k === 'drills') { const o = { st: {} }; for (const x in m) if (x.startsWith('st/')) o.st[x.slice(3)] = m[x]; else o[x] = m[x]; return o; }
    return m;
  };
  // JSON with sorted keys, to compare values whatever order they were built in
  const canon = v => Array.isArray(v) ? '[' + v.map(canon).join() + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).sort().filter(k => v[k] !== undefined).map(k => JSON.stringify(k) + ':' + canon(v[k])).join() + '}' : JSON.stringify(v === undefined ? null : v);
  const same = (a, b) => canon(a) === canon(b);

  function snapshot() {
    const m = mt(), data = {}, it = raw.get('sync.it', {});
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (SYNCED.test(k)) { data[k] = raw.get(k, null); if (!m[k]) m[k] = 1; } }
    for (const k in m) if (!(k in data)) data[k] = null; // deleted
    return { data, mt: m, it };
  }
  // One value made of items. ls/rs/bs: item times here, in the sync file, and at the last sync.
  // An item without a time is from before items had times, so there's no telling who changed it: treated as changed on both.
  function mergeMap(k, L, R, ls, rs, bs, lNewer) {
    const out = {}, st = {};
    for (const id of new Set([...Object.keys(L), ...Object.keys(R), ...Object.keys(ls), ...Object.keys(rs)])) {
      const a = L[id], b = R[id], lt = ls[id] || 0, rt = rs[id] || 0, bt = bs[id] || 0;
      let v, t = Math.max(lt, rt, 1);
      if (same(a, b)) v = a;
      else if (lt && rt && !(rt > bt && lt !== bt)) { const r = rt > bt; v = r ? b : a; t = r ? rt : lt; }
      else if (a === undefined || b === undefined) { v = a === undefined ? b : a; if ((a === undefined ? rt : lt) < t && lt && rt) t++; }
      else {
        const newer = lt !== rt ? (lt > rt ? a : b) : lNewer === 0 ? (canon(a) > canon(b) ? a : b) : lNewer > 0 ? a : b;
        v = MAPS[k] ? MAPS[k](a, b, newer) : newer; if (v === undefined) v = newer;
        // time it after both, so the other device takes the outcome too
        if (!(same(v, b) && rt > lt) && !(same(v, a) && lt > rt)) t++;
      }
      if (v !== undefined) out[id] = v;
      st[id] = t;
    }
    return { out, st };
  }
  // Today's counts: what each device added since the last sync, together. No last sync to compare with: the higher count.
  function mergeDay(a, b, base) {
    if (!a || !b || a.d !== b.d) return !a ? b : !b ? a : dayNum(a.d) > dayNum(b.d) ? a : b;
    const o = { d: a.d }, z = base && base.d === a.d ? base : {};
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const x = a[k], y = b[k]; if (k === 'd') continue;
      if (Array.isArray(x) || Array.isArray(y)) { const A = x || [], B = y || [], Z = z[k] || []; o[k] = [...new Set([...A, ...B])].filter(i => (A.includes(i) && B.includes(i)) || !Z.includes(i)); }
      else if (typeof (x ?? y) === 'number') o[k] = base ? (x || 0) + Math.max(0, (y || 0) - (z[k] || 0)) : Math.max(x || 0, y || 0);
      else o[k] = x ?? y;
    }
    return o;
  }
  // Bring the sync file's contents into this device. changed: something here changed; ahead: the file is missing something.
  function merge(remote) {
    // {data, mt} straight in the file is the format from before items had times
    const old = !remote.v2, R = remote.v2 || remote, rd = R.data || {}, rmt = R.mt || {}, rit = R.it || {};
    const local = snapshot(), m = local.mt, it = local.it, base = raw.get('sync.base', { it: {} }), keys = [];
    let ahead = old;
    for (const k of new Set([...Object.keys(local.data), ...Object.keys(rd)])) {
      if (!SYNCED.test(k)) continue;
      const lv = local.data[k] ?? null, rv = rd[k] ?? null, lt = m[k] || 0, rt = rmt[k] || 0;
      let nv;
      if (isMap(k)) {
        if (lv === null && rv === null && !it[k] && !rit[k]) continue;
        const rs = rit[k] || {}, b = base.it[k] || {}, r = mergeMap(k, toMap(k, lv), toMap(k, rv), it[k] || {}, rs, b, lt - rt);
        if (canon(r.st) !== canon(rs)) ahead = true;
        it[k] = r.st; nv = fromMap(k, r.out); base.it[k] = { ...b };
        for (const id of new Set([...Object.keys(rs), ...Object.keys(toMap(k, rv))])) base.it[k][id] = Math.max(b[id] || 0, rs[id] || 1);
      }
      else if (k in UNION) { nv = [...new Set([...(lv || []), ...(rv || [])])]; if (UNION[k]) nv = nv.sort((x, y) => dayNum(x) - dayNum(y)).slice(-UNION[k]); }
      else if (MAX.has(k)) nv = lv === null ? rv : rv === null ? lv : Math.max(lv, rv);
      else if (k === 'daylog') { nv = mergeDay(lv, rv, base.day); base.day = rv || { d: '' }; }
      else if (k === 'gseen') { const [x, y] = rt >= lt ? [lv, rv] : [rv, lv], n = new Set(y || []); nv = [...(x || []).filter(q => !n.has(q)), ...n].slice(-1200); }
      else nv = rt >= lt && k in rd ? rv : lv;
      m[k] = Math.max(lt, rt, 1);
      const set = k in UNION && !UNION[k] ? x => (x || []).slice().sort() : x => x;
      if (!same(set(nv), set(rv))) ahead = true;
      if (!same(set(nv), set(lv))) { if (nv === null) raw.del(k); else raw.set(k, nv); keys.push(k); }
    }
    raw.set('sync.mt', m); raw.set('sync.it', it); saveBase(base);
    if (keys.length && onMerge) onMerge(keys);
    return { changed: keys.length > 0, ahead };
  }
  // If storage is full the comparison point is dropped (the next sync then keeps the further of the two) rather than left wrong
  function saveBase(b) { try { localStorage.setItem('sync.base', JSON.stringify(b)); } catch { raw.del('sync.base'); } }
  let onMerge = null;
  // Before the first item-by-item sync, keep a copy of this device's progress as it was (IndexedDB 'jhub-backup')
  const backup = () => raw.get('sync.kept', 0) ? Promise.resolve() : new Promise(res => {
    const data = snapshot(); setTimeout(res, 3000);
    try {
      const r = indexedDB.open('jhub-backup', 1); r.onupgradeneeded = () => r.result.createObjectStore('copies'); r.onerror = res;
      r.onsuccess = () => { const t = r.result.transaction('copies', 'readwrite'); t.objectStore('copies').put(data, Date.now()); t.oncomplete = () => { raw.set('sync.kept', Date.now()); r.result.close(); res(); }; t.onerror = t.onabort = res; };
    } catch { res(); }
  });

  // ---- where the encrypted file lives ----
  // Sync codes starting "c-" use the app's own small sync server (no account needed; tools/sync-worker).
  // Other codes are a GitHub Gist id, saved with the person's own GitHub token.
  const SERVER = raw.get('sync.server', '') || 'https://japanese-study-sync.jstudy-sync.workers.dev';
  const hasServer = () => /^https?:\/\//.test(SERVER);
  const isCf = id => /^c-/.test(id);
  async function writeKey(id, pass) { const h = await crypto.subtle.digest('SHA-256', enc.encode('jhub-sync|' + id + '|' + pass)); return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join(''); }
  const none = () => Object.assign(new Error('No sync data found for that code.'), { none: true });
  async function cfGet(id) {
    let r; try { r = await fetch(SERVER + '/v1/' + id, { cache: 'no-store' }); } catch { throw new Error('Couldn\'t reach the sync server.'); }
    if (r.status === 404) throw none();
    if (!r.ok) throw new Error('Sync server error ' + r.status);
    return (await r.json()).data;
  }
  async function cfPut(id, pass, body) {
    let r; try { r = await fetch(SERVER + '/v1/' + id, { method: 'PUT', headers: { 'Content-Type': 'application/json', 'X-Write-Key': await writeKey(id, pass) }, body }); } catch { throw new Error('Couldn\'t reach the sync server.'); }
    if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(j.error || 'Sync server error ' + r.status); }
  }

  // ---- GitHub Gist ----
  const conf = () => ({ id: raw.get('sync.gist', ''), pass: raw.get('sync.pass', '') });
  const gh = (path, opt = {}) => { const t = raw.get('gh.token', ''); return fetch('https://api.github.com/' + path, { ...opt, headers: { Accept: 'application/vnd.github+json', ...(t ? { Authorization: 'Bearer ' + t } : {}), ...(opt.headers || {}) } }); };
  async function fetchRemote(id) {
    if (isCf(id)) return cfGet(id);
    const r = await gh('gists/' + id + '?t=' + Date.now(), { cache: 'no-store' });
    if (r.status === 404) throw none();
    if (!r.ok) throw new Error('GitHub error ' + r.status);
    const g = await r.json(), f = g.files && g.files[FILE];
    if (!f) throw none();
    return f.truncated ? await (await fetch(f.raw_url, { cache: 'no-store' })).text() : f.content;
  }
  let running = null, timer = null, fails = 0, status = '';
  const setStatus = s => { status = s; const el = document.getElementById('syncstat'); if (el) el.textContent = s; };
  const time = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  // The file's own data sits under v2 with the old places left empty: a device still running the version from before
  // items had times finds nothing to take, so it can't replace its progress with another device's.
  const pack = s => ({ data: {}, mt: {}, v2: s });
  async function put(id, pass, snap) {
    const body = await seal(pack(snap), pass);
    if (isCf(id)) await cfPut(id, pass, body); else {
      const r = await gh('gists/' + id, { method: 'PATCH', body: JSON.stringify({ files: { [FILE]: { content: body } } }) });
      if (!r.ok) throw new Error('GitHub error ' + r.status);
    }
    saveBase({ it: snap.it, day: snap.data.daylog || { d: '' } });
  }
  // The whole job, the same every time: get the file, combine it with this device, save it back if it was missing anything.
  // Resolves true if something on this device changed. If the file can't be read nothing is saved over it.
  function sync() {
    const { id, pass } = conf(); if (!id || !pass) return Promise.resolve(false);
    if (running) return running;
    clearTimeout(timer);
    running = (async () => {
      let changed = false;
      try {
        await backup();
        let rem; try { rem = await open(await fetchRemote(id), pass); } catch (e) { if (!e.none) throw e; rem = {}; }
        const r = merge(rem); changed = r.changed;
        if (r.ahead && (isCf(id) || raw.get('gh.token', ''))) await put(id, pass, snapshot());
        raw.set('sync.last', Date.now()); raw.del('sync.err'); fails = 0; setStatus('Synced ' + time());
      } catch (e) {
        setStatus('Sync failed: ' + e.message); raw.set('sync.err', e.message);
        clearTimeout(timer); timer = setTimeout(sync, Math.min(15, 0.5 * 2 ** fails++) * 60000); // try again: 30 s, 1 min, 2 min ... 15 min
      } finally { running = null; }
      return changed;
    })();
    return running;
  }
  function schedule() { if (!conf().id) return; clearTimeout(timer); timer = setTimeout(sync, 4000); }

  window.Sync = {
    on: () => !!conf().id,
    code: () => conf().id,
    status: () => status,
    // the link carries the passphrase after "~" (in the #fragment, which browsers never send to any server),
    // so opening it on another device joins in one tap
    link: () => location.origin + location.pathname + '#link-' + conf().id + '~' + btoa(unescape(encodeURIComponent(conf().pass))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
    parse(code) {
      code = String(code).trim().replace(/^.*(?:#link-|gist\.github\.com\/[^/]+\/)/, '');
      const [id, p] = code.split('~');
      let pass = '';
      if (p) try { pass = decodeURIComponent(escape(atob(p.replace(/-/g, '+').replace(/_/g, '/')))); } catch {}
      return { id, pass };
    },
    makePass: () => { const a = 'abcdefghjkmnpqrstuvwxyz23456789', r = crypto.getRandomValues(new Uint8Array(20)); return [...r].map(x => a[x % a.length]).join('').replace(/(.{5})(?!$)/g, '$1-'); },
    pass: () => conf().pass,
    hasServer,
    // first device, no account: a new code on the app's sync server
    async createSimple(pass) {
      if (!hasServer()) throw new Error('The no-account sync server isn\'t set up yet.');
      pass = pass || Sync.makePass();
      if (pass.length < 8) throw new Error('Use a passphrase of at least 8 characters.');
      const a = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789', r = crypto.getRandomValues(new Uint8Array(22));
      const id = 'c-' + [...r].map(x => a[x % a.length]).join('');
      await put(id, pass, snapshot()); // fails here if the server can't be reached
      raw.set('sync.gist', id); raw.set('sync.pass', pass); raw.set('sync.last', Date.now()); setStatus('Synced');
    },
    // first device: create the gist with a GitHub token (gist scope)
    async create(token, pass) {
      if (!pass) pass = Sync.makePass();
      if (pass.length < 8) throw new Error('Use a passphrase of at least 8 characters.');
      raw.set('gh.token', token.trim()); touch('gh.token');
      const r = await gh('gists', { method: 'POST', body: JSON.stringify({ description: 'Michi sync (encrypted)', public: false, files: { [FILE]: { content: '{}' } } }) });
      if (r.status === 401) { raw.del('gh.token'); throw new Error('GitHub didn\'t accept that token.'); }
      if (!r.ok) { raw.del('gh.token'); throw new Error('GitHub error ' + r.status + '. The token needs the "gist" permission.'); }
      const g = await r.json();
      raw.set('sync.gist', g.id); raw.set('sync.pass', pass);
      await sync();
    },
    // another device: join with the sync code and passphrase
    async join(code, pass) {
      const pc = Sync.parse(code), id = pc.id; pass = pass || pc.pass;
      if (!pass) throw new Error('Enter the passphrase, or open the full link from your other device.');
      const rem = await open(await fetchRemote(id), pass); // throws on a wrong passphrase
      await backup();
      if (conf().id !== id) raw.del('sync.base'); // nothing in common with this file yet
      raw.set('sync.gist', id); raw.set('sync.pass', pass);
      merge(rem);
      await sync(); // this device's own progress goes up right away
    },
    leave() { raw.del('sync.gist'); raw.del('sync.pass'); raw.del('sync.base'); raw.del('sync.err'); clearTimeout(timer); setStatus(''); },
    sync,
    // when syncing has been failing for a day or more: { at: last time it worked, why }
    stuck: () => { const at = raw.get('sync.last', 0), why = raw.get('sync.err', ''); return conf().id && why && Date.now() - at > 86400000 ? { at, why } : null; },
    onMerge: f => { onMerge = f; },
    // Runs by itself: on open, 4 s after a change, on leaving, coming back or getting a connection again, and every
    // 2 minutes while the app is on screen. busy(): in the middle of something a reload would lose. show(): redraw if safe.
    async start({ busy, show }) {
      let reload = false; // changes came in that the page on screen doesn't show yet
      const settle = first => { if (!reload || busy()) return; reload = false; if (first) location.reload(); else show(); };
      const run = async first => { if (await sync()) reload = true; settle(first); };
      document.addEventListener('visibilitychange', () => { if (conf().id) run(document.visibilityState === 'visible'); });
      addEventListener('online', () => run(false));
      setInterval(() => { if (document.visibilityState === 'visible') run(false); }, 120000);
      if (!conf().id) return;
      if (await sync()) { reload = true; if (!sessionStorage.getItem('syncReload')) { sessionStorage.setItem('syncReload', 1); settle(true); return; } }
      sessionStorage.removeItem('syncReload'); settle(false);
    }
  };
})();
