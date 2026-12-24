// Sync across devices. Progress, settings and keys are stored in one secret GitHub Gist owned by the learner,
// encrypted on the device with their passphrase (AES-GCM, key from PBKDF2). GitHub only ever sees ciphertext.
// A new device needs just the sync code (the gist id, usually opened as a link) and the passphrase:
// everything else, including the GitHub token used for saving, comes down inside the encrypted data.
(function () {
  const LS = WK.LS;
  const SYNCED = /^(settings|display|g\.done|g\.stats|taught|days|listen\.wk|wk\.token|ai\.key|ai\.ws|ai\.keyAt|gcloud\.key|gh\.token|stories\.read|passages\.read|ckpt|skill|lessonmiss|gsrs|mined|habits|pace|wuse|taughtat|daylog|knownhist|goaldays|beststreak|draw\.stats|drills|media|hw|vac|plan|lp|gopen|gseen|gen\..+|quiz\..+|srs\.partial\..+)$/;
  const UNION = new Set(['g.done', 'taught', 'days', 'stories.read']);
  const FILE = 'japanese-study-hub.sync';
  const raw = { get: LS.get, set: LS.set, del: LS.del };
  const mt = () => raw.get('sync.mt', {});
  const touch = k => { if (!SYNCED.test(k)) return; const m = mt(); m[k] = Date.now(); raw.set('sync.mt', m); schedule(); };
  // record when each synced value changes
  LS.set = (k, v) => { raw.set(k, v); touch(k); };
  LS.del = k => { raw.del(k); touch(k); };
  if (window.PREFS) { const ps = PREFS.set; PREFS.set = (k, v) => { ps(k, v); touch('display'); }; }

  // ---- crypto ----
  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = u => btoa(String.fromCharCode(...new Uint8Array(u)));
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function keyFrom(pass, salt) {
    const base = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 250000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function seal(obj, pass) {
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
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
  function snapshot() {
    const m = mt(), data = {};
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (SYNCED.test(k)) { data[k] = raw.get(k, null); if (!m[k]) m[k] = 1; } }
    for (const k in m) if (!(k in data)) data[k] = null; // deleted
    return { data, mt: m };
  }
  // returns true if anything local changed
  function merge(remote, preferRemote) {
    const local = snapshot(); let changed = false; const m = local.mt;
    for (const k of Object.keys(remote.data || {})) {
      if (!SYNCED.test(k)) continue;
      const rv = remote.data[k], rt = (remote.mt || {})[k] || 0, lt = m[k] || 0;
      let nv;
      if (UNION.has(k) && Array.isArray(rv)) { const lv = local.data[k] || []; nv = [...new Set([...lv, ...rv])]; if (k === 'days') nv.sort((a, b) => new Date(a) - new Date(b)); if (nv.length === lv.length) continue; }
      else if (rt > lt || (preferRemote && rt >= lt && JSON.stringify(rv) !== JSON.stringify(local.data[k]))) nv = rv; else continue;
      if (nv === null) raw.del(k); else raw.set(k, nv);
      m[k] = Math.max(rt, lt); changed = true;
    }
    raw.set('sync.mt', m);
    return changed;
  }

  // ---- where the encrypted file lives ----
  // Sync codes starting "c-" use the app's own small sync server (no account needed; tools/sync-worker).
  // Other codes are a GitHub Gist id, saved with the person's own GitHub token.
  const SERVER = raw.get('sync.server', '') || 'https://japanese-study-sync.jstudy-sync.workers.dev';
  const hasServer = () => /^https?:\/\//.test(SERVER);
  const isCf = id => /^c-/.test(id);
  async function writeKey(id, pass) { const h = await crypto.subtle.digest('SHA-256', enc.encode('jhub-sync|' + id + '|' + pass)); return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join(''); }
  async function cfGet(id) {
    let r; try { r = await fetch(SERVER + '/v1/' + id, { cache: 'no-store' }); } catch { throw new Error('Couldn\'t reach the sync server.'); }
    if (r.status === 404) throw new Error('No sync data found for that code.');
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
    if (r.status === 404) throw new Error('No sync data found for that code.');
    if (!r.ok) throw new Error('GitHub error ' + r.status);
    const g = await r.json(), f = g.files && g.files[FILE];
    if (!f) throw new Error('No sync data found for that code.');
    return f.truncated ? await (await fetch(f.raw_url, { cache: 'no-store' })).text() : f.content;
  }
  let pushing = null, timer = null, status = '';
  const setStatus = s => { status = s; const el = document.getElementById('syncstat'); if (el) el.textContent = s; };
  async function push() {
    const { id, pass } = conf(); if (!id || !pass || (!isCf(id) && !raw.get('gh.token', ''))) return;
    if (pushing) return pushing;
    pushing = (async () => {
      try {
        // merge first so another device's changes are never overwritten
        try { const rem = await open(await fetchRemote(id), pass); if (merge(rem)) needReload = true; } catch (e) { if (/passphrase/.test(e.message)) throw e; }
        const body = await seal(snapshot(), pass);
        if (isCf(id)) await cfPut(id, pass, body); else {
        const r = await gh('gists/' + id, { method: 'PATCH', body: JSON.stringify({ files: { [FILE]: { content: body } } }) });
        if (!r.ok) throw new Error('GitHub error ' + r.status); }
        raw.set('sync.last', Date.now()); setStatus('Synced ' + new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }));
      } catch (e) { setStatus('Sync failed: ' + e.message); }
      finally { pushing = null; }
    })();
    return pushing;
  }
  let needReload = false;
  function schedule() { if (!conf().id) return; clearTimeout(timer); timer = setTimeout(push, 4000); }
  async function pull() {
    const { id, pass } = conf(); if (!id || !pass) return false;
    try { const rem = await open(await fetchRemote(id), pass); const ch = merge(rem, true); raw.set('sync.last', Date.now()); setStatus('Synced'); return ch; }
    catch (e) { setStatus('Sync failed: ' + e.message); return false; }
  }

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
      await cfPut(id, pass, await seal(snapshot(), pass)); // fails here if the server can't be reached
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
      await push();
    },
    // another device: join with the sync code and passphrase
    async join(code, pass) {
      const pc = Sync.parse(code), id = pc.id; pass = pass || pc.pass;
      if (!pass) throw new Error('Enter the passphrase, or open the full link from your other device.');
      const rem = await open(await fetchRemote(id), pass); // throws on a wrong passphrase
      raw.set('sync.gist', id); raw.set('sync.pass', pass);
      merge(rem, true); raw.set('sync.last', Date.now());
    },
    leave() { raw.del('sync.gist'); raw.del('sync.pass'); setStatus(''); },
    push, pull,
    // on open: bring in changes from other devices, reload once if anything changed
    async start() {
      if (!conf().id) return;
      if (await pull()) { if (!sessionStorage.getItem('syncReload')) { sessionStorage.setItem('syncReload', 1); location.reload(); return; } }
      sessionStorage.removeItem('syncReload');
      document.addEventListener('visibilitychange', async () => {
        if (document.visibilityState === 'hidden') push();
        else if (await pull() && !document.querySelector('.sess #ans, .sess #fans, #quiz .opt, #wa')) location.reload();
      });
    }
  };
})();
