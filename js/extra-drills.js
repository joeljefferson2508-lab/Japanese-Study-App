// The four drills behind #drill: what to ask, which answers count, and why. No page code here (that is
// js/extra-drills-ui.js), so it can be tested on its own: node tools/extra_drills_test.js
(function () {
  const D = window.XDATA, C = D.counters;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const plain = s => String(s).replace(/\{([^|}]+)\|[^}]+\}/g, '$1'), kana = s => String(s).replace(/\{([^|}]+)\|([^}]+)\}/g, '$2');
  const hira = s => String(s).normalize('NFKC').replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));

  // ---------- numbers ----------
  const DIG = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'];
  const HUN = ['', 'ひゃく', 'にひゃく', 'さんびゃく', 'よんひゃく', 'ごひゃく', 'ろっぴゃく', 'ななひゃく', 'はっぴゃく', 'きゅうひゃく'];
  const THO = ['', 'せん', 'にせん', 'さんぜん', 'よんせん', 'ごせん', 'ろくせん', 'ななせん', 'はっせん', 'きゅうせん'];
  const tens = t => (t > 1 ? DIG[t] : '') + (t ? 'じゅう' : '');
  function below10k(n, before) { const t = Math.floor(n / 1000), h = Math.floor(n / 100) % 10; return (t === 1 && before ? 'いっせん' : THO[t]) + HUN[h] + tens(Math.floor(n / 10) % 10) + DIG[n % 10]; }
  // every accepted reading, the usual one first
  function readNum(n) {
    const man = Math.floor(n / 10000), low = n % 10000, head = man ? below10k(man, true) + 'まん' : '', out = [head + below10k(low)];
    const alt = { 4: 'し', 7: 'しち', 9: 'く' }[low % 10]; if (alt) out.push(head + below10k(low - low % 10) + alt);
    if (man && Math.floor(low / 1000) === 1) out.slice().forEach(x => out.push(x.replace('まんせん', 'まんいっせん')));
    return out;
  }
  const KD = '〇一二三四五六七八九';
  const kanNum = n => n <= 10 ? (n === 10 ? '十' : KD[n]) : (n >= 20 ? KD[Math.floor(n / 10)] : '') + '十' + (n % 10 ? KD[n % 10] : '');

  // ---------- counters ----------
  const cell = (id, n) => C[id][4].split(' ')[n - 1].split('/'); // n: 1-10, 11 = 何
  function readCount(id, n) {
    if (n <= 11 && n > 0 && !(n === 11)) return cell(id, n);
    if (id === 'tsu') return [];
    const t = Math.floor(n / 10), o = n % 10;
    if (!o) { const base = cell(id, 10).map(r => DIG[t] + r); return id === 'sai' && n === 20 ? ['はたち', ...base] : base; }
    if (id === 'nin' && o < 3) return [tens(t) + ['', 'いち', 'に'][o] + 'にん'];
    return cell(id, o).map(r => tens(t) + r);
  }
  // the reading you'd get by just sticking the number and the counter together; a cell that differs is worth marking
  const flat = (id, n) => (n === 11 ? 'なん' : n === 10 ? 'じゅう' : DIG[n]) + C[id][1];
  const changes = (id, n) => cell(id, n)[0] !== flat(id, n);
  const DAYS = D.days.split(' ').map(x => x.split('/'));
  const cross = (a, b) => a.flatMap(x => b.map(y => x + y));
  const readDate = (m, d) => cross(readCount('gatsu', m), DAYS[d - 1]);
  function readTime(h, m) {
    const H = readCount('ji', h); if (!m) return H;
    const M = readCount('fun', m); return cross(H, m === 30 ? ['はん', ...M] : M);
  }

  // Weighted choice: things you've missed and not fixed yet come up most, then things not seen, then the rest.
  // stats: {key: [right, wrong, run of right answers]}
  const open = s => !!s && s[1] > 0 && s[2] < 3;
  const weight = s => !s ? 1.6 : open(s) ? 4 + Math.min(4, s[1]) : 1 / (1 + 0.4 * s[2]);
  function draw(list, stats, n, key = x => x.key) {
    const pool = list.map(x => ({ x, w: weight(stats[key(x)]) })), out = [];
    while (out.length < n && pool.length) { let r = Math.random() * pool.reduce((a, p) => a + p.w, 0), i = 0; while (i < pool.length - 1 && (r -= pool[i].w) > 0) i++; out.push(pool.splice(i, 1)[0].x); }
    return out;
  }

  // One counter question. how: 'read' (see it, type the reading), 'hear' (hear it, type the digits), 'which' (pick the counter)
  const irregular = n => [[300, 'さんびゃく'], [600, 'ろっぴゃく'], [800, 'はっぴゃく'], [3000, 'さんぜん'], [8000, 'はっせん']].filter(([v]) => v < 1000 ? n % 1000 >= v && n % 1000 < v + 100 : n % 10000 >= v && n % 10000 < v + 1000);
  function numberItem(big, stats) {
    // choose a number, leaning on the parts that change sound (and on the ones missed)
    let n; const hs = draw([1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => ({ key: 'n:' + d * 100, d })), stats, 1)[0].d, ts = draw([1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => ({ key: 'n:' + d * 1000, d })), stats, 1)[0].d, r = Math.random();
    const ten = Math.random() < 0.6 ? 10 * Math.floor(Math.random() * 10) : 0, one = Math.random() < 0.4 ? Math.floor(Math.random() * 10) : 0;
    if (big) { const m = r < 0.35 ? 1 + Math.floor(Math.random() * 9) : r < 0.7 ? 10 + Math.floor(Math.random() * 90) : r < 0.9 ? hs * 100 : ts * 1000; n = m * 10000 + (Math.random() < 0.5 ? (Math.random() < 0.5 ? ts * 1000 : 0) + (Math.random() < 0.5 ? hs * 100 : 0) : 0); }
    else n = r < 0.2 ? 11 + Math.floor(Math.random() * 89) : r < 0.6 ? hs * 100 + ten + one : ts * 1000 + (Math.random() < 0.6 ? hs * 100 : 0) + ten;
    const yen = n % 10 === 0 && Math.random() < 0.5, ok = readNum(n).map(x => x + (yen ? 'えん' : ''));
    const parts = [Math.floor(n / 100) % 10 && ['n:' + (Math.floor(n / 100) % 10) * 100, HUN[Math.floor(n / 100) % 10]], Math.floor(n / 1000) % 10 && ['n:' + (Math.floor(n / 1000) % 10) * 1000, THO[Math.floor(n / 1000) % 10]], big && ['n:10000', 'まん'], n < 100 && ['n:10', 'じゅう']].filter(Boolean);
    return { show: n.toLocaleString('en-US') + (yen ? '円' : ''), ok, digits: String(n), parts: parts.map(([key, r]) => ({ key, r: [r] })), sub: yen ? 'yen' : '', irr: irregular(n) };
  }
  function countItems(set, stats, n) {
    const out = [];
    if (set === 'n' || set === 'man') { const seen = new Set(); for (let t = 0; out.length < n && t < 200; t++) { const x = numberItem(set === 'man', stats); if (!seen.has(x.digits)) { seen.add(x.digits); out.push(x); } } return out; }
    if (set === 'time') {
      const hs = draw([...Array(12).keys()].map(i => ({ key: 'ji:' + (i + 1), v: i + 1 })), stats, n), ms = draw([...Array(10).keys()].map(i => ({ key: 'fun:' + (i + 1), v: i + 1 })), stats, n);
      for (let i = 0; i < n; i++) {
        const h = hs[i % hs.length].v, u = ms[i % ms.length].v, m = i % 6 === 5 ? 30 : u === 10 ? 10 * (1 + Math.floor(Math.random() * 5)) : u + 10 * Math.floor(Math.random() * 6);
        const mk = m % 10 || 10; out.push({ show: h + ':' + String(m).padStart(2, '0'), ok: readTime(h, m), digits: h + ':' + String(m).padStart(2, '0'), sub: '', parts: [{ key: 'ji:' + h, r: readCount('ji', h) }, { key: 'fun:' + mk, r: m === 30 ? ['はん', ...cell('fun', 10)] : cell('fun', mk) }] });
      }
      return out;
    }
    if (set === 'date') {
      const ds = draw(DAYS.map((r, i) => ({ key: 'day:' + (i + 1), v: i + 1 })), Object.assign(Object.fromEntries([11, 12, 13, 15, 16, 18, 21, 22, 23, 25, 26, 28, 30, 31].map(d => ['day:' + d, [3, 0, 3]])), stats), n), ms = draw([...Array(12).keys()].map(i => ({ key: 'gatsu:' + (i + 1), v: i + 1 })), stats, n);
      for (let i = 0; i < n; i++) { const d = ds[i % ds.length].v; let m = ms[i % ms.length].v; if (d > [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]) m = 1; out.push({ show: `${m}月${d}日`, ok: readDate(m, d), digits: m + '/' + d, sub: '', parts: [{ key: 'gatsu:' + m, r: readCount('gatsu', m) }, { key: 'day:' + d, r: DAYS[d - 1] }] }); }
      return out;
    }
    const ids = D.sets[set][1], items = ids.flatMap(id => [...Array(11).keys()].map(i => ({ id, n: i + 1, key: id + ':' + (i + 1) })));
    // the ones that change sound come up more than the plain ones
    const base = Object.fromEntries(items.filter(x => !changes(x.id, x.n)).map(x => [x.key, [1, 0, 1]]));
    return draw(items, { ...base, ...stats }, n).map(x => {
      const big = x.n < 11 && x.id !== 'tsu' && x.id !== 'nen' && Math.random() < 0.15 ? 10 + x.n : null, v = big || x.n;
      const ok = v === 11 && !big ? cell(x.id, 11) : readCount(x.id, v), one = v === 1;
      return { id: x.id, show: x.id === 'tsu' && x.n === 10 ? '十' : x.id === 'tsu' && x.n === 11 ? 'いくつ？' : (v === 11 && !big ? '何' : kanNum(v)) + C[x.id][0], ok, digits: v === 11 && !big ? null : String(v), sub: C[x.id][2], one, parts: [{ key: x.key, r: ok }], tell: big ? null : changes(x.id, x.n) ? [flat(x.id, x.n), ok[0]] : null, q: v === 11 && !big };
    }).map(x => x.show === 'いくつ？' ? { ...x, show: '？', sub: 'how many things?' } : x);
  }
  // which counter goes with a thing: [thing, right id, choices]
  function whichItems(set, stats, n) {
    const all = Object.keys(C).filter(id => C[id][3].length), ids = D.sets[set][1].filter(id => C[id][3].length);
    return draw(ids.flatMap(id => C[id][3].map(t => ({ id, t, key: 'which:' + id }))), stats, n).map(x => {
      const same = id => C[id][0] === C[x.id][0] || (x.id !== 'ko' && id === 'ko') || (x.id === 'ko' && id === 'tsu');
      const o = shuffle(ids.filter(id => id !== x.id && !same(id)).concat(shuffle(all.filter(id => !ids.includes(id) && !same(id))))).slice(0, 3); return { ...x, o: shuffle([x.id, ...o]) };
    });
  }
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------- conjugation ----------
  // every form open to someone: [{ops, key, isA}], built on js/conj.js
  const formsFor = taught => { const c = window.Conj; return c.CHAINS.map(ops => ({ ops, isA: false })).concat(c.ACHAINS.map(ops => ({ ops, isA: true }))).filter(f => f.ops.every(o => taught(c.lessonOf(o, f.isA))) && c.build(f.isA ? '{高|たか}い' : '{食|た}べる', f.isA ? 'a' : '1', f.ops)).map(f => ({ ...f, key: (f.isA ? 'a.' : 'v.') + f.ops.join('.') })); };
  // the steps from the dictionary form to the answer: 食べる → 食べたい → 食べたくない → 食べたくなかった
  function stepsOf(w, ops) { const out = [w[0]]; for (let i = 1; i <= ops.length; i++) { const r = window.Conj.build(w[0], w[1], ops.slice(0, i)); if (r && r.s !== out[out.length - 1]) out.push(r.s); } return out; }
  const GROUP = { 1: 'る-verb', 5: 'う-verb', s: 'する verb', k: '{来|く}る', a: 'い-adjective' };
  // what went wrong, when it can be told: the wrong verb group, a step missing, or another form of the same word
  function conjWhy(w, ops, ans, forms) {
    const B = window.Conj.build, a = hira(ans), same = r => r && [r.s, ...(r.alt || [])].some(x => hira(kana(x)) === a || hira(plain(x)) === a);
    if (w[1] === '5' && w[0].endsWith('る') && same(B(w[0], '1', ops))) return { note: 'That treats it as a る-verb. It is an う-verb, even though it ends in る.' };
    if (w[1] === '1' && same(B(w[0], '5', ops))) return { note: 'That treats it as an う-verb. It is a る-verb: る just drops off.' };
    if (a === hira(kana(w[0])) || a === hira(plain(w[0]))) return { note: 'That is still the dictionary form.' };
    for (const f of forms) if (f.isA === (w[1] === 'a') && f.ops.join() !== ops.join() && same(B(w[0], w[1], f.ops))) return { note: 'That is a real form, but a different one:', form: window.Conj.label(f.ops) };
    return null;
  }

  // ---------- dictation ----------
  const PUNCT = /[\s。、．，,.!！?？「」『』〜~…・（）()]/;
  const VOWEL = {}; [['あ', 'あかがさざただなはばぱまやらわぁゃ'], ['い', 'いきぎしじちぢにひびぴみりぃ'], ['う', 'うくぐすずつづぬふぶぷむゆるぅゅっゔ'], ['え', 'えけげせぜてでねへべぺめれぇ'], ['お', 'おこごそぞとどのほぼぽもよろをぉょ']].forEach(([v, s]) => [...s].forEach(c => VOWEL[c] = v));
  const TWIN = { ぢ: 'じ', づ: 'ず' }, norm = c => TWIN[c] || c;
  // the sentence as kana, each one tied to its place in the plain text
  function kanaUnits(jp) {
    const chars = [], jumps = []; let at = 0;
    jp.replace(/\{([^|}]+)\|([^}]+)\}|[\s\S]/g, (m, b, r) => {
      if (b) { jumps.push({ from: chars.length, to: chars.length + r.length, base: hira(b) }); [...hira(r)].forEach(c => chars.push({ c, s: at, e: at + b.length })); at += b.length; }
      else { if (!PUNCT.test(m)) chars.push({ c: hira(m), s: at, e: at + 1 }); at += m.length; } return ''; });
    chars.forEach((x, i) => { if (x.c === 'ー' && i) x.long = VOWEL[chars[i - 1].c] || chars[i - 1].long; });
    return { chars, jumps };
  }
  const eq = (m, a) => norm(m.c) === norm(a) || (m.long && (a === m.long || (m.long === 'お' && a === 'う') || (m.long === 'え' && a === 'い')));
  // Compare what was typed with the sentence. parts: [{s, e, tag}] over the plain text (tag 'p' = particle), or null.
  // Returns {ok, pct, miss: [[s, e]] in the plain text, typed: [[text, wrong?]], particles: [{want, got}], sound}
  function dictate(jp, typed, parts) {
    const { chars: M, jumps } = kanaUnits(jp), A = [...hira(typed)].filter(c => !PUNCT.test(c)), n = M.length, m = A.length;
    const cost = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(1e9)), from = Array.from({ length: n + 1 }, () => new Array(m + 1)); cost[0][0] = 0;
    const relax = (i, j, c, f) => { if (c < cost[i][j]) { cost[i][j] = c; from[i][j] = f; } };
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
      const c = cost[i][j]; if (c >= 1e9) continue;
      // a kanji word typed in kanji
      for (const u of jumps) if (u.from === i && A.slice(j, j + u.base.length).join('') === u.base) relax(u.to, j + u.base.length, c, ['kanji', i, j]);
      if (i < n && j < m) relax(i + 1, j + 1, c + (eq(M[i], A[j]) ? 0 : 1), [eq(M[i], A[j]) ? 'ok' : 'sub', i, j]);
      if (i < n) relax(i + 1, j, c + 1, ['miss', i, j]);
      if (j < m) relax(i, j + 1, c + 1, ['extra', i, j]);
    }
    const ops = []; for (let i = n, j = m; i || j;) { const f = from[i][j]; ops.unshift({ k: f[0], i: f[1], j: f[2], i2: i, j2: j }); i = f[1]; j = f[2]; }
    const miss = [], out = [], bad = new Map();
    for (const o of ops) {
      if (o.k === 'sub' || o.k === 'miss') { const u = M[o.i]; const l = miss[miss.length - 1]; if (l && u.s <= l[1]) l[1] = Math.max(l[1], u.e); else miss.push([u.s, u.e]); bad.set(u.s, o.k === 'sub' ? A[o.j] : ''); }
      if (o.j2 > o.j) { const t = A.slice(o.j, o.j2).join(''), w = o.k === 'sub' || o.k === 'extra', l = out[out.length - 1]; if (l && l[1] === w) l[0] += t; else out.push([t, w]); }
    }
    const pl = plain(jp), particles = (parts || []).filter(p => p.tag === 'p').map(p => ({ want: pl.slice(p.s, p.e), got: [...Array(p.e - p.s).keys()].map(k => bad.has(p.s + k) ? bad.get(p.s + k) : hira(pl[p.s + k])).join(''), hit: ![...Array(p.e - p.s).keys()].some(k => bad.has(p.s + k)) }));
    return { ok: cost[n][m] === 0, off: cost[n][m], pct: Math.max(0, Math.round(100 * (1 - cost[n][m] / Math.max(n, m, 1)))), miss, typed: out, particles };
  }
  const SOUND = { は: 'わ', を: 'お', へ: 'え' };

  // ---------- mix-ups ----------
  const PAIRS = { wa_ga: ['は', 'が'], ni_de: ['に', 'で'], wo_ga: ['を', 'が'], ni_wo: ['に', 'を'], to_ya: ['と', 'や'] };
  // Questions for a pair. open(lesson id) says if a lesson is finished; fits(sentence) if all its grammar is.
  // From the twins above, plus bank sentences where the other particle of the pair is one of the wrong answers.
  function pairItems(tag, isOpen, fits) {
    const [a, b] = PAIRS[tag], out = [];
    for (const t of D.twins[tag] || []) if (isOpen(t[6])) for (const [i, j] of [[0, 3], [3, 0]]) { const jp = unmark(t[i]); if (fits(jp)) out.push({ src: t[i], jp, en: t[i + 1], why: D.rules[t[i + 2]], rule: t[i + 2], lid: t[6], twin: fits(unmark(t[j])) ? [t[j], t[j + 1], D.rules[t[j + 2]]] : null }); }
    const have = new Set(out.map(x => plain(x.jp))), DR = window.DRILLS || {};
    for (const lid in DR) if (isOpen(lid)) for (const [src, en, wrong, p] of DR[lid].e.concat(window.mySentences ? window.mySentences(lid) : [])) {
      const m = src.match(/\[[^\]]+\]/g); if (!m || m.length !== 1) continue; const c = m[0].slice(1, -1), other = c === a ? b : c === b ? a : null;
      if (!other || !wrong.includes(other)) continue; const jp = unmark(src); if (have.has(plain(jp)) || !fits(jp)) continue; have.add(plain(jp));
      out.push({ src, jp, en, why: p >= 0 ? DR[lid].p[p][1] : '', rule: 'bank', lid, twin: null });
    }
    return out;
  }
  const unmark = s => s.replace(/[[\]]/g, '');
  const particleOf = src => src.match(/\[([^\]]+)\]/)[1];

  window.XDrills = { readNum, readCount, readDate, readTime, kanNum, cell, changes, DAYS, draw, open, countItems, whichItems, formsFor, stepsOf, conjWhy, GROUP, dictate, SOUND, PAIRS, pairItems, unmark, particleOf, plain, kana, hira, shuffle, pick };
})();
