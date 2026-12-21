// Shows a typed answer with the kanji the learner meant. Romaji typing only makes kana, so after an answer is entered
// its words are written the way the model answer writes them (たべた → 食べた when the model has 食べた), and other
// words the learner knows are looked up in the app's word list. Output is marked up like the lessons: {漢字|かんじ}.
// Grading never uses this: it is only for how the answer looks.
(function () {
  const hira = s => String(s).replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
  const isHira = c => /[ぁ-ゖー]/.test(c);
  const isK = c => /[一-龯々〆ヵヶ]/.test(c);
  // grammar words that are normally written in kana, even when the learner knows a kanji for them
  const KANA_WORDS = new Set(['こと', 'もの', 'ところ', 'ある', 'いる', 'する', 'なる', 'ない', 'いう', 'できる', 'くださ', 'ください', 'いい', 'よう', 'ため', 'はず', 'わけ', 'まま', 'ほう', 'うち', 'ほど', 'など', 'くらい', 'ぐらい', 'ごろ', 'すぎ', 'みる', 'おく', 'しまう', 'いく', 'くる', 'あげる', 'くれる', 'もらう', 'ほしい', 'たち', 'とも', 'また', 'まだ', 'もう', 'よく', 'とても', 'ちょっと', 'みんな', 'これ', 'それ', 'あれ', 'どれ', 'ここ', 'そこ', 'あそこ', 'どこ', 'なに', 'なん', 'だれ', 'いつ']);
  // after the stem of a dictionary form ending in this kana, which kana can come next (る covers ichidan verbs too: た, て, ない, ます, よう, られる…)
  const CONJ = { る: 'たてなまよらりるれろっさずぬば', う: 'わいうえおっ', く: 'かきくけこい', ぐ: 'がぎぐげごい', す: 'さしすせそ', つ: 'たちつてとっ', ぬ: 'なにぬねのん', ぶ: 'ばびぶべぼん', む: 'まみむめもん', い: 'くかけいさそすぎ' };

  // model markup → units {base, kana, ruby}
  function units(src) {
    const out = [];
    String(src).replace(/\{([^|}]+)\|([^}]+)\}|[\s\S]/g, (m, b, r) => { out.push(b ? { base: b, kana: hira(r), ruby: true } : { base: m, kana: hira(m), ruby: false }); return ''; });
    return out;
  }
  // a word and its reading → markup, splitting kanji runs from kana (取り消す/とりけす → {取|と}り{消|け}す); null if they don't line up
  function wordMarkup(w, r) {
    w = String(w); r = hira(r || '');
    if (!r || ![...w].some(isK) || /[{}|]/.test(w)) return null;
    const runs = w.match(/[一-龯々〆ヵヶ]+|[^一-龯々〆ヵヶ]+/g);
    const re = new RegExp('^' + runs.map(x => isK(x[0]) ? '(.+?)' : '(' + hira(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')').join('') + '$');
    const m = r.match(re); if (!m) return null;
    return runs.map((x, i) => isK(x[0]) ? `{${x}|${m[i + 1]}}` : x).join('');
  }
  const markupKana = mk => units(mk).map(u => u.kana).join('');

  // ---- 1. line the answer up with a model sentence ----
  // Every kanji word of the model whose reading the answer has, in place and in full, is written in kanji.
  function alignModel(A, model) {
    const U = units(model), M = [], owner = [];
    U.forEach((u, k) => { for (const c of u.kana) { M.push(c); owner.push(k); } });
    const n = A.length, m = M.length;
    // longest common subsequence, then walk it back to pair answer positions with model positions
    const L = Array.from({ length: n + 1 }, () => new Int16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = A[i] === M[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const toA = new Array(m).fill(-1);
    for (let i = 0, j = 0; i < n && j < m;) { if (A[i] === M[j]) { toA[j] = i; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
    const repl = [], lock = new Set();
    let at = 0;
    U.forEach((u, k) => {
      const s = at, e = at + u.kana.length; at = e;
      if (!u.ruby) { for (let j = s; j < e; j++) if (toA[j] >= 0) lock.add(toA[j]); return; }
      const a = toA[s]; if (a < 0) return;
      for (let j = s; j < e; j++) if (toA[j] !== a + (j - s)) return;
      const aEnd = a + (e - s);
      // short readings need a neighbour that lines up too, so a stray か or ひ isn't turned into a kanji
      const before = a === 0 || (s > 0 && toA[s - 1] === a - 1), after = aEnd === n || (e < m && toA[e] === aEnd);
      if (u.kana.length < 3 && !before && !after) return;
      repl.push({ s: a, e: aEnd, mk: `{${u.base}|${u.kana}}` });
      for (let i = a; i < aEnd; i++) lock.add(i);
    });
    return { repl, lock, score: repl.reduce((t, r) => t + r.e - r.s, 0) };
  }

  // ---- 2. words the learner knows, for whatever the model didn't cover ----
  // words: [[word, reading]], most basic first; prefer: markup of the model sentences, whose spellings win when a reading has several
  function buildIndex(words, prefer) {
    const byKana = new Map(), add = (kana, e) => { const x = byKana.get(kana) || []; if (!x.some(y => y.mk === e.mk && y.next === e.next)) x.push(e); byKana.set(kana, x); };
    words.forEach(([w, r], order) => {
      const mk = wordMarkup(w, r); if (!mk || /\}[^{]+\{/.test(mk)) return;
      const kana = markupKana(mk), last = kana[kana.length - 1];
      if (!KANA_WORDS.has(kana)) add(kana, { mk, next: null, order });
      // conjugated forms: the stem, as long as the dictionary form ends in kana after the kanji
      const stem = mk.slice(0, -1);
      if (!mk.endsWith('}') && stem.length && CONJ[last] && !KANA_WORDS.has(kana)) add(kana.slice(0, -1), { mk: stem, next: CONJ[last], order });
    });
    const pref = new Set(); (prefer || []).forEach(p => String(p).replace(/\{([^|}]+)\|[^}]+\}/g, (_, b) => { pref.add(b); return ''; }));
    const idx = new Map(), baseOf = e => e.mk.replace(/\{([^|}]+)\|[^}]+\}/g, '$1');
    // several spellings for one reading: the model's, else the one listed first (lesson order, then WaniKani level).
    // Whole words and verb stems are settled apart, since a stem only fits before its endings (はし: 橋 vs 走る).
    const settle = es => {
      if (new Set(es.map(baseOf)).size < 2) return es;
      const inModel = es.filter(e => [...e.mk.matchAll(/\{([^|}]+)\|/g)].every(x => pref.has(x[1])));
      if (inModel.length) return new Set(inModel.map(baseOf)).size === 1 ? inModel : [];
      const first = Math.min(...es.map(e => e.order)), b0 = baseOf(es.find(e => e.order === first));
      return es.filter(e => baseOf(e) === b0);
    };
    for (const [kana, es] of byKana) {
      if (kana.length < 2) continue;
      const pick = settle(es.filter(e => e.next === null)).concat(settle(es.filter(e => e.next !== null)));
      if (pick.length) idx.set(kana, pick);
    }
    let max = 0; for (const k of idx.keys()) max = Math.max(max, k.length);
    return { idx, max };
  }
  // The parts of the answer that didn't line up with the model (a different word than the model's) are looked up as
  // whole words: a word must start where such a part starts (or right after another word) and end where it ends, before
  // a particle, or before a verb or adjective ending, so that words hidden inside other words (いま in いらっしゃいませ,
  // たな in たなか) are left alone.
  const AFTER = /^(?:[はがをにでへともやのかねよなさしすせ]|だ|です|じゃ|って)/;
  function lookUp(A, free, index) {
    const n = A.length;
    // f[i][b]: most kana covered in A[0..i), b = 1 when a word ends exactly at i
    const f = Array.from({ length: n + 1 }, () => [-1, -1]), from = Array.from({ length: n + 1 }, () => [null, null]);
    f[0][0] = 0;
    for (let i = 0; i < n; i++) for (let b = 0; b < 2; b++) {
      const cur = f[i][b]; if (cur < 0) continue;
      if (cur > f[i + 1][0]) { f[i + 1][0] = cur; from[i + 1][0] = { i, b }; }
      if (!free(i)) continue;
      const leftOK = b === 1 || i === 0 || !free(i - 1);
      if (!leftOK) continue;
      for (let len = Math.min(index.max, n - i); len >= 2; len--) {
        let ok = true; for (let j = i; j < i + len; j++) if (!free(j)) { ok = false; break; }
        if (!ok) continue;
        const es = index.idx.get(A.slice(i, i + len)); if (!es) continue;
        const e2 = i + len, nx = A[e2];
        const rightOK = e2 === n || !isHira(nx) || !free(e2) || AFTER.test(A.slice(e2));
        const e = es.find(x => x.next === null ? rightOK : nx !== undefined && x.next.includes(nx));
        if (!e) continue;
        if (cur + len > f[e2][1]) { f[e2][1] = cur + len; from[e2][1] = { i, b, mk: e.mk }; }
      }
    }
    const repl = [];
    let i = n, b = f[n][1] > f[n][0] ? 1 : 0;
    while (i > 0) { const st = from[i][b]; if (!st) break; if (st.mk) repl.push({ s: st.i, e: i, mk: st.mk }); i = st.i; b = st.b; }
    return repl.reverse();
  }

  // answer: what was typed (kana, maybe some kanji); opts.models: marked-up sentences it should match (the one it fits
  // best is used; with opts.merge, words from all of them, e.g. the sentences of a chat); opts.words: [[word, reading]]
  function convert(answer, opts = {}) {
    const raw = String(answer || ''), A = hira(raw);
    if (!A || !/[ぁ-ゖ]/.test(A)) return raw;
    let best = null;
    const runs = (opts.models || []).filter(Boolean).map(m => alignModel(A, m));
    if (opts.merge) {
      const repl = [], used = new Array(A.length).fill(false);
      runs.flatMap(r => r.repl).sort((a, b) => (b.e - b.s) - (a.e - a.s)).forEach(r => { for (let i = r.s; i < r.e; i++) if (used[i]) return; for (let i = r.s; i < r.e; i++) used[i] = true; repl.push(r); });
      best = { repl, lock: new Set(), score: 0 };
    } else for (const r of runs) if (!best || r.score > best.score) best = r;
    best = best || { repl: [], lock: new Set(), score: 0 };
    const taken = new Array(A.length).fill(false);
    best.repl.forEach(r => { for (let i = r.s; i < r.e; i++) taken[i] = true; });
    let repl = best.repl.slice();
    if (opts.words && opts.words.length) {
      const index = buildIndex(opts.words, opts.models);
      repl = repl.concat(lookUp(A, i => !taken[i] && !best.lock.has(i) && isHira(A[i]), index));
    }
    repl.sort((a, b) => a.s - b.s);
    let out = '', at = 0;
    for (const r of repl) { out += raw.slice(at, r.s) + r.mk; at = r.e; }
    return out + raw.slice(at);
  }

  window.Kanjify = { convert, buildIndex, wordMarkup };
})();
