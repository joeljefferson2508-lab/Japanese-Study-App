// Sync between devices: node tools/sync_test.js
// Runs js/sync.js on pretend devices that share one pretend sync server.
const fs = require('fs'), vm = require('vm'), path = require('path');
const NEW = fs.readFileSync(path.join(__dirname, '../js/sync.js'), 'utf8');
let bad = 0, n = 0;
const canon = v => JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort()) : x);
const eq = (what, a, b) => { n++; if (canon(a) !== canon(b)) { bad++; console.log('FAIL', what, '\n  got ', canon(a), '\n  want', canon(b)); } };
let clock = 1.8e12; const tick = (ms = 1000) => { clock += ms; };
const server = () => ({ rows: {}, puts: 0, down: false, beforePut: null });
function device(srv, start = {}, src = NEW, code) {
  const m = new Map(Object.entries(start).map(([k, v]) => [k, JSON.stringify(v)]));
  const localStorage = { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), key: i => [...m.keys()][i], get length() { return m.size; } };
  const LS = { get: (k, d) => m.has(k) ? JSON.parse(m.get(k)) : d, set: (k, v) => localStorage.setItem(k, JSON.stringify(v)), del: k => m.delete(k) };
  class D extends Date { constructor(...a) { a.length ? super(...a) : super(clock); } static now() { return clock; } }
  const res = (status, o) => ({ status, ok: status < 300, json: async () => o });
  const fetch = async (url, o = {}) => {
    const id = url.split('/').pop();
    if (srv.down) throw new Error('offline');
    if (o.method !== 'PUT') return srv.fail ? res(500, {}) : srv.rows[id] ? res(200, { data: srv.rows[id] }) : res(404, {});
    if (srv.beforePut) { const f = srv.beforePut; srv.beforePut = null; await f(); }
    srv.rows[id] = o.body; srv.puts++; return res(200, {});
  };
  const ctx = { WK: { LS }, localStorage, fetch, crypto: globalThis.crypto, TextEncoder, TextDecoder, btoa, atob, Date: D, setTimeout: () => 0, clearTimeout() {}, console, document: { getElementById: () => null }, location: { origin: '', pathname: '' } };
  ctx.window = ctx; vm.createContext(ctx); vm.runInContext(src, ctx);
  return { LS: ctx.WK.LS, Sync: ctx.Sync, has: k => m.has(k), size: () => [...m.values()].join('').length };
}
const card = (s, due, miss = 0) => ({ s, due, miss });
const set = (d, k, id, v) => { tick(); const o = d.LS.get(k, {}); if (v === undefined) delete o[id]; else o[id] = v; d.LS.set(k, o); };
const pair = async (a = {}, b = {}) => { const srv = server(), A = device(srv, a), B = device(srv, b); await A.Sync.createSimple('password1'); await B.Sync.join(A.Sync.link()); await A.Sync.sync(); return { srv, A, B }; };
const both = async (A, B) => { await A.Sync.sync(); await B.Sync.sync(); await A.Sync.sync(); };

(async () => {
  { // two devices that never synced: lessons done on the computer, some done again later on the phone
    const pc = { hw: { 1: card(3, 900), 2: card(4, 950), 3: card(9, 0) }, 'sync.mt': { hw: 100 }, 'g.done': ['a', 'b'], gsrs: { x: card(5, 10) }, settings: { rate: 1, lpd: 2 } };
    const ph = { hw: { 1: card(1, 2000), 4: card(1, 2000) }, 'sync.mt': { hw: 999, settings: 5 }, 'g.done': ['a', 'c'], gsrs: { y: card(2, 10) }, settings: { rate: 2 } };
    for (const flip of [0, 1]) {
      const { A, B } = await pair(flip ? ph : pc, flip ? pc : ph);
      for (const d of [A, B]) {
        eq('computer progress kept, phone extras added', d.LS.get('hw'), { 1: card(3, 900), 2: card(4, 950), 3: card(9, 0), 4: card(1, 2000) });
        eq('lessons', d.LS.get('g.done').slice().sort(), ['a', 'b', 'c']); eq('gsrs', d.LS.get('gsrs'), { x: card(5, 10), y: card(2, 10) });
        eq('settings', d.LS.get('settings'), { rate: 2, lpd: 2 });
      }
    }
  }
  { // once synced: a miss counts, both devices' cards are kept, and nothing is saved when nothing changed
    const { srv, A, B } = await pair({ hw: { 1: card(5, 10), 2: card(2, 10) } });
    set(A, 'hw', 1, card(3, 20, 1)); set(B, 'hw', 2, card(3, 30)); await both(A, B);
    for (const d of [A, B]) eq('miss kept', d.LS.get('hw'), { 1: card(3, 20, 1), 2: card(3, 30) });
    const p = srv.puts; await both(A, B); await both(A, B); eq('quiet when nothing changed', srv.puts, p);
    set(A, 'hw', 1, card(4, 40, 1)); set(B, 'hw', 1, card(2, 50, 2)); await both(A, B); await B.Sync.sync();
    eq('same card on both', [A.LS.get('hw')[1], B.LS.get('hw')[1]], [card(4, 40, 1), card(4, 40, 1)]);
    set(A, 'hw', 1, card(2, 60, 2)); await both(A, B); eq('and a later miss still counts', B.LS.get('hw')[1], card(2, 60, 2));
  }
  { // deleting a saved sentence reaches the other device and stays deleted
    const { A, B } = await pair({ mined: [{ id: 'm:1', t: 2 }, { id: 'm:2', t: 1 }], gsrs: { 'm:1': card(1, 1), 'm:2': card(1, 1) } });
    tick(); A.LS.set('mined', [{ id: 'm:2', t: 1 }]); set(A, 'gsrs', 'm:1'); await both(A, B); await both(B, A);
    for (const d of [A, B]) { eq('mined', d.LS.get('mined'), [{ id: 'm:2', t: 1 }]); eq('its card', Object.keys(d.LS.get('gsrs')), ['m:2']); }
  }
  { // today's counts add up; a new day replaces them
    const { A, B } = await pair({ daylog: { d: '2027-1-5', hwrev: 3, manual: ['t1'] } });
    const add = (d, k, x) => { tick(); const o = d.LS.get('daylog'); o[k] = (o[k] || 0) + x; d.LS.set('daylog', o); };
    add(A, 'hwrev', 5); add(B, 'hwrev', 10); add(B, 'sec', 60); await both(A, B); await both(A, B);
    for (const d of [A, B]) eq('daylog', d.LS.get('daylog'), { d: '2027-1-5', hwrev: 18, sec: 60, manual: ['t1'] });
    tick(); A.LS.set('daylog', { d: '2027-1-6', hwrev: 1 }); await both(A, B); eq('next day', B.LS.get('daylog'), { d: '2027-1-6', hwrev: 1 });
  }
  { // both save at the same moment: whichever landed first is overwritten in the file, and must come back
    const { srv, A, B } = await pair({ hw: { 1: card(1, 1), 2: card(1, 1) } });
    set(A, 'hw', 1, card(2, 2)); set(B, 'hw', 2, card(2, 2));
    srv.beforePut = () => B.Sync.sync(); await A.Sync.sync(); await both(B, A);
    for (const d of [A, B]) eq('race', d.LS.get('hw'), { 1: card(2, 2), 2: card(2, 2) });
  }
  { // no connection or a server error on reading: nothing is saved over the file, and it works again after
    const { srv, A, B } = await pair({ hw: { 1: card(1, 1) } });
    set(B, 'hw', 9, card(1, 1)); await B.Sync.sync(); set(A, 'hw', 2, card(1, 1)); const p = srv.puts;
    srv.fail = true; await A.Sync.sync(); srv.fail = false; eq('not overwritten', srv.puts, p); eq('says so', /failed/.test(A.Sync.status()), true);
    await both(A, B); eq('after', Object.keys(B.LS.get('hw')), ['1', '2', '9']);
  }
  { // drills keep their choices and counts, checkpoints and media stay passed
    const { A, B } = await pair({ drills: { st: { k: [1, 0, 1] }, len: 5 }, ckpt: { 6: { best: 70, passed: false } }, media: {} });
    tick(); A.LS.set('drills', { st: { k: [3, 0, 3], j: [1, 1, 0] }, len: 5 }); tick(); B.LS.set('drills', { st: { k: [2, 0, 2] }, len: 9 });
    set(A, 'ckpt', 6, { best: 90, passed: true, last: 90 }); set(B, 'ckpt', 6, { best: 75, passed: false, last: 60 }); await both(A, B);
    for (const d of [A, B]) { eq('drills', d.LS.get('drills'), { st: { k: [3, 0, 3], j: [1, 1, 0] }, len: 9 }); eq('ckpt', d.LS.get('ckpt'), { 6: { best: 90, passed: true, last: 60 } }); }
  }
  { // a lot of progress still syncs
    const hw = {}; for (let i = 0; i < 9000; i++) hw[i] = card(3, 1.8e12 + i); const { A, B } = await pair({ hw });
    eq('big', Object.keys(B.LS.get('hw')).length, 9000); eq('big status', /^Synced/.test(A.Sync.status()), true); console.log('9,000 cards: ' + Math.round(A.size() / 1024) + ' KB on the device');
  }
  if (process.argv[2]) { // the sync.js from before items had times, still running on one device: node tools/sync_test.js old-sync.js
    const OLD = fs.readFileSync(process.argv[2], 'utf8'), srv = server(), pc = { 1: card(3, 900), 2: card(4, 950) };
    const old = device(srv, { hw: pc, 'sync.mt': { hw: 100 } }, OLD), ph = device(srv, { hw: { 1: card(1, 2000), 4: card(1, 2000) }, 'sync.mt': { hw: 999 } });
    await old.Sync.createSimple('password1'); await ph.Sync.join(old.Sync.link());
    await old.Sync.pull(); eq('old version takes nothing', old.LS.get('hw'), pc);
    tick(); old.LS.set('hw', { ...pc, 7: card(1, 5) }); await old.Sync.push(); await ph.Sync.sync();
    eq('and its progress still arrives', ph.LS.get('hw'), { 1: card(3, 900), 2: card(4, 950), 4: card(1, 2000), 7: card(1, 5) });
  }
  console.log(bad ? `${bad} of ${n} failed` : `all ${n} passed`); process.exit(bad ? 1 : 0);
})();
