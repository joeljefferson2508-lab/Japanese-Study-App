// Built-in checker for written Japanese answers. Runs on the device, no account or key needed.
// It accepts any spelling in kana or kanji, polite or plain style, a dropped 私は, a different order of the phrases
// before the verb, other correct sentences from the app with the same English, and small typos. When the answer is
// wrong it says why when it can tell: a swapped or missing particle, tense, a negative, or a verb or adjective form.
(function () {
  const PARTS = ['は', 'が', 'を', 'に', 'で', 'へ', 'と', 'や', 'も'];
  const hira = s => String(s).normalize('NFKC').replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
  const isK = c => /[一-龯々〆ヵヶ]/.test(c);
  const PUNCT = /[\s。、．，,.!！?？「」『』〜~…・ー（）()]/g;

  // ---- reading the model: units of {kanji|reading} or one character, with their kana ----
  function units(src) {
    const out = []; let at = 0;
    String(src).replace(/\{([^|}]+)\|([^}]+)\}|[\s\S]/g, (m, b, r) => { const base = b || m, kana = hira(r || m); out.push({ base, kana, at, len: base.length, ruby: !!b }); at += base.length; return ''; });
    return out;
  }
  // Segments of the model in kana; p marks a one-character particle. parts = [{s, e, tag}] from data/sentparts.js when known.
  function segments(model, parts) {
    const us = units(model), segs = [];
    if (parts && parts.length) {
      for (const p of parts) { const k = us.filter(u => u.at >= p.s && u.at < p.e).map(u => u.kana).join(''); if (k) segs.push({ t: k, p: p.tag === 'p' && PARTS.includes(k), at: p.s, end: false }); }
    } else {
      // no parts list: a particle is a single kana from PARTS right after a {kanji} group or katakana word
      us.forEach((u, i) => { const prev = us[i - 1], next = us[i + 1]; const p = !u.ruby && PARTS.includes(u.base) && !!prev && (prev.ruby || /[ァ-ヴ]/.test(prev.base)) && !(u.base === 'で' && next && next.base === 'す'); segs.push({ t: u.kana, p, at: u.at }); });
    }
    return segs;
  }
  const join = segs => segs.map(s => s.t).join('');

  // ---- the answer in kana: kanji words are read with the model's readings first, then the app's dictionary ----
  // Every possible reading is kept (出 is で in 出た and だ in 降り出した), up to 8.
  function readings(answer, pairs, dict) {
    const s = hira(answer); let outs = [''];
    for (let i = 0; i < s.length;) {
      if (!isK(s[i])) { outs = outs.map(o => o + s[i]); i++; continue; }
      let hit = null;
      for (let n = Math.min(6, s.length - i); n >= 1 && !hit; n--) { const k = s.slice(i, i + n); const r = [].concat(pairs.get(k) || [], (dict && dict.get(k)) || []); if (r.length) hit = [k, [...new Set(r.map(hira))]]; }
      if (hit) { outs = outs.flatMap(o => hit[1].map(r => o + r)).slice(0, 8); i += hit[0].length; } else { outs = outs.map(o => o + s[i]); i++; }
    }
    return outs;
  }
  const reading = (answer, pairs, dict) => readings(answer, pairs, dict)[0];

  // ---- canonical forms: same meaning, same string ----
  const I2U = { い: 'う', き: 'く', ぎ: 'ぐ', し: 'す', ち: 'つ', に: 'ぬ', び: 'ぶ', み: 'む', り: 'る' };
  const I2A = { い: 'わ', き: 'か', ぎ: 'が', し: 'さ', ち: 'た', に: 'な', び: 'ば', み: 'ま', り: 'ら' };
  const I2O = { い: 'お', き: 'こ', ぎ: 'ご', し: 'そ', ち: 'と', に: 'の', び: 'ぼ', み: 'も', り: 'ろ' };
  const I2TE = { い: 'って', き: 'いて', ぎ: 'いで', し: 'して', ち: 'って', に: 'んで', び: 'んで', み: 'んで', り: 'って' };
  const ICHI = /[いきぎしじちにびみりえけげせぜてでねへべぺめれ]/;
  const END = '(?=$|[。、？！?!]|か|よ|ね|けど|が|から|し|って|と|ので|のに)';
  // ます forms → plain forms. The verb group can't always be told from kana, so every possible plain form is kept.
  function plainOpts(c, f) {
    const o = [], ta = te => te.replace(/て$/, 'た').replace(/で$/, 'だ');
    if (ICHI.test(c)) o.push(c + ({ ます: 'る', ません: 'ない', ました: 'た', ませんでした: 'なかった', ましょう: 'よう', ませんか: 'ないか', まして: 'て' })[f]);
    if (I2U[c]) {
      const te = [I2TE[c]].concat(c === 'き' ? ['って'] : []);
      ({ ます: () => o.push(I2U[c]), ません: () => o.push(I2A[c] + 'ない'), ました: () => te.forEach(t => o.push(ta(t))), ませんでした: () => o.push(I2A[c] + 'なかった'), ましょう: () => o.push(I2O[c] + 'う'), ませんか: () => o.push(I2A[c] + 'ないか'), まして: () => te.forEach(t => o.push(t)) })[f]();
    }
    if (c === 'し' && f === 'ます') o.push('する');
    if (c === 'き') { const k = { ます: 'くる', ません: 'こない', ませんでした: 'こなかった', ましょう: 'こよう', ませんか: 'こないか' }[f]; if (k) o.push(k); }
    return o.length ? [...new Set(o)] : [c + f];
  }
  const FIXED = [
    [/(?:では|じゃ)ありませんでした|じゃなかったです/g, 'じゃなかった'], [/(?:では|じゃ)ありません|じゃないです/g, 'じゃない'],
    [/くありませんでした|くなかったです/g, 'くなかった'], [/くありません|くないです/g, 'くない'],
    [/ありませんでした/g, 'なかった'], [/ありません/g, 'ない'], [/ありました/g, 'あった'], [/あります/g, 'ある'],
    [/なかったです/g, 'なかった'], [/ないです/g, 'ない'], [/かったです/g, 'かった'], [/いです/g, 'い'],
    [/でした/g, 'だった'], [/でしょう/g, 'だろう'], [/です/g, 'だ']
  ];
  function words(s) {
    return s.replace(/わたくし|わたし|あたし|ぼく|おれ/g, 'わたし').replace(/きみ/g, 'あなた')
      .replace(/では(?=ない|なかっ|あり)/g, 'じゃ').replace(/けれども|けれど/g, 'けど')
      .replace(/のです/g, 'んです').replace(/のだ(?=$|[。、？！?!]|よ|ね)/g, 'んだ')
      .replace(/([てで])い(?=る|た|ます|まし|ませ|ない|なかっ|て)/g, '$1');
  }
  function canon(kana) {
    let s = words(hira(kana)).replace(/([^か])[?？]\s*$/, '$1か').replace(/[?？]/g, '');
    for (const [re, to] of FIXED) s = s.replace(re, m => to);
    // verbs
    let outs = [''], last = 0;
    const re = new RegExp('(.)(ませんでした|ませんか|ません|ました|ましょう|まして|ます)' + END, 'g'); let m;
    while ((m = re.exec(s))) {
      const pre = s.slice(last, m.index), opts = plainOpts(m[1], m[2]);
      outs = outs.flatMap(o => opts.map(x => o + pre + x)).slice(0, 48); last = m.index + m[0].length;
    }
    outs = outs.map(o => o + s.slice(last));
    return [...new Set(outs.map(o => o.replace(new RegExp('だ(?=$|[。、？！?!]|か|よ|ね)', 'g'), '').replace(PUNCT, '')))];
  }
  const TOPIC = /^(?:わたし|あなた)は/;

  // the phrases before the verb in any order (chunks end at a particle)
  function orders(segs) {
    const chunks = []; let cur = [];
    segs.forEach(s => { cur.push(s); if (s.p) { chunks.push(cur); cur = []; } });
    if (!cur.length) return [];
    const head = chunks, tail = cur; if (head.length < 2 || head.length > 4) return [];
    const perm = a => a.length <= 1 ? [a] : a.flatMap((x, i) => perm(a.slice(0, i).concat(a.slice(i + 1))).map(r => [x, ...r]));
    return perm(head).slice(1).map(p => join(p.flat().concat(tail)));
  }

  // ---- distances and diffs ----
  function lev(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  // positions in b (the model) that an edit touches
  function editsAt(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    const pos = [], pairs = []; let i = a.length, j = b.length;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) { if (a[i - 1] !== b[j - 1]) { pos.push(j - 1); pairs.push([a[i - 1], b[j - 1]]); } i--; j--; }
      else if (j > 0 && d[i][j] === d[i][j - 1] + 1) { pos.push(j - 1); pairs.push(['', b[j - 1]]); j--; }
      else { pos.push(Math.max(0, j - 1)); pairs.push([a[i - 1], '']); i--; }
    }
    return { pos, pairs };
  }
  // Typos people make with kana: dakuten (か/が), small kana (つ/っ), long vowels (おう/お), ん, and one wrong key.
  const SIMILAR = ['かが', 'きぎ', 'くぐ', 'けげ', 'こご', 'さざ', 'しじ', 'すず', 'せぜ', 'そぞ', 'ただ', 'ちぢ', 'つづっ', 'てで', 'とど', 'はばぱ', 'ひびぴ', 'ふぶぷ', 'へべぺ', 'ほぼぽ', 'やゃ', 'ゆゅ', 'よょ', 'あぁ', 'いぃ', 'うぅ', 'えぇ', 'おぉ'];
  const similar = (x, y) => SIMILAR.some(g => g.includes(x) && g.includes(y));
  function diffHtml(a, b, esc) {
    // LCS: what's missing from your answer (in the model) and what's extra (in your answer)
    const n = a.length, m = b.length, L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    let i = 0, j = 0, ya = '', yb = '';
    while (i < n || j < m) {
      if (i < n && j < m && a[i] === b[j]) { ya += esc(a[i]); yb += esc(b[j]); i++; j++; }
      else if (j < m && (i >= n || L[i][j + 1] >= L[i + 1][j])) { yb += `<ins>${esc(b[j])}</ins>`; j++; }
      else { ya += `<del>${esc(a[i])}</del>`; i++; }
    }
    return { mine: ya, model: yb };
  }

  const polite = s => /です|ます|ました|ません|でした|ましょう/.test(s);
  const past = s => /(?:た|だ|かった|だった)(?:か)?$/.test(s);
  const neg = s => /(?:ない|なかった|じゃない|じゃなかった)(?:か)?$/.test(s);

  // check(answer, model, {alts: [marked-up sentences that mean the same], parts, dict: Map(kanji → reading)})
  // → { ok, kind, note, typo: {mine, model} html, particle: {used, want}, issue: tag, closeness }
  function check(answer, model, opts = {}) {
    const esc = opts.esc || (x => x);
    const pairs = new Map(); const addPairs = src => units(src).forEach(u => { if (!u.ruby) return; const r = pairs.get(u.base) || []; if (!r.includes(u.kana)) pairs.set(u.base, r.concat(u.kana)); });
    addPairs(model); (opts.alts || []).forEach(addPairs);
    const aRaw = reading(Kana.toKana(String(answer), true), pairs, opts.dict).replace(PUNCT, '');
    if (!aRaw) return { ok: false, empty: true };
    const A = [...new Set(readings(Kana.toKana(String(answer), true), pairs, opts.dict).flatMap(canon))];
    const Adrop = A.map(a => a.replace(TOPIC, '')).filter(a => !A.includes(a));
    const styleNote = (m) => polite(hira(answer)) !== polite(m) ? (polite(hira(answer)) ? 'Your answer is polite and the model is plain. Both are right; use polite style with people you don\'t know well.' : 'Your answer is in plain style and the model is polite. Both are right; plain style is for friends and family.') : '';
    const models = [{ src: model, parts: opts.parts, alt: false }].concat((opts.alts || []).filter(x => x && x !== model).map(src => ({ src, parts: null, alt: true })));
    const all = [];
    for (const md of models) {
      const segs = segments(md.src, md.parts), mk = join(segs);
      const M = canon(mk), Mdrop = M.map(x => x.replace(TOPIC, ''));
      const hit = set => A.some(a => set.includes(a)) || Adrop.some(a => M.includes(a));
      if (hit(M) || hit(Mdrop)) return { ok: true, kind: md.alt ? 'alt' : 'variant', note: md.alt ? 'That matches another way the app says this.' : styleNote(mk) };
      const ord = orders(segs).flatMap(canon);
      if (ord.length && (A.some(a => ord.includes(a) || ord.includes(a.replace(TOPIC, ''))))) return { ok: true, kind: 'order', note: 'Your phrases are in a different order from the model. That\'s fine in Japanese as long as the verb stays at the end.' };
      all.push({ md, segs, mk, M, Mdrop });
    }
    // one particle swapped or left out. opts.also(model, position, wanted, used) says when the other one is right too.
    for (const { md, segs } of all) {
      for (let i = 0; i < segs.length; i++) {
        if (!segs[i].p) continue;
        for (const q of PARTS.concat(opts.also ? ['', 'から'] : [''])) {
          if (q === segs[i].t) continue;
          const v = segs.map((s, k) => k === i ? { ...s, t: q } : s), M2 = canon(join(v)), M2d = M2.map(x => x.replace(TOPIC, ''));
          if (!(A.some(a => M2.includes(a) || M2d.includes(a)) || Adrop.some(a => M2.includes(a)))) continue;
          if (opts.also && q && opts.also(units(md.src).map(u => u.base).join(''), segs[i].at, segs[i].t, q)) return { ok: true, kind: 'also', note: `${q} is right here too. The model uses ${segs[i].t}.` };
          return { ok: false, kind: 'particle', particle: { used: q, want: segs[i].t }, alt: md.alt, src: md.src };
        }
      }
    }
    // closest model form
    let best = null;
    for (const x of all) { const pairs2 = A.flatMap(a => x.M.concat(x.Mdrop).map(m => [a, m])).concat(Adrop.flatMap(a => x.M.map(m => [a, m]))); for (const [a, m] of pairs2) { const d = lev(a, m); if (!best || d < best.d) best = { d, a, m, x }; } }
    const { a, m, x } = best, len = m.length;
    const { pos, pairs: ed } = editsAt(a, m);
    const nearEnd = pos.some(p => p >= len - 3);
    const allow = len >= 10 ? 2 : len >= 4 ? 1 : 0;
    const simOnly = ed.every(([p, q]) => p && q && similar(p, q)) || ed.every(([p, q]) => (p === 'う' || q === 'う' || p === 'ー' || q === 'ー') && (!p || !q));
    const typo = diffHtml(aRaw, best.x.mk.replace(PUNCT, ''), esc);
    // a small slip inside a word, away from the ending that carries tense and politeness: accept it
    if (best.d && !nearEnd && (best.d <= allow || (simOnly && best.d <= allow + 1))) return { ok: true, kind: 'typo', note: 'Small typo, counted as right. Check the spelling:', typo, src: x.md.src };
    // the ending is off
    let issue = null, note = '';
    const pre = (() => { let k = 0; while (k < a.length && k < m.length && a[k] === m[k]) k++; return k; })();
    if (pre >= Math.max(2, m.length - 6)) {
      if (/か$/.test(m) !== /か$/.test(a)) { issue = 'other'; note = /か$/.test(m) ? 'The English is a question, so end with か (or a rising ？ in casual speech).' : 'The English isn\'t a question, so leave off the か.'; }
      else if (past(m) !== past(a)) { issue = 'tense'; note = past(m) ? 'The English is about the past, so the ending needs the past form.' : 'The English isn\'t about the past, so leave the ending in the present form.'; }
      else if (neg(m) !== neg(a)) { issue = 'verb_form'; note = neg(m) ? 'The English is negative, so the ending needs a negative form.' : 'The English isn\'t negative, so the ending shouldn\'t be either.'; }
      else if (/(?:い|くない|かった|くなかった)$/.test(m) && /[いくか]/.test(a.slice(pre))) { issue = 'adjective_form'; note = 'Check the adjective form at the end.'; }
      else { issue = 'verb_form'; note = 'Check the form of the verb at the end.'; }
    }
    return { ok: false, kind: 'wrong', issue, note, typo: best.d <= Math.max(3, Math.ceil(len / 3)) ? typo : null, src: x.md.src, closeness: 1 - best.d / Math.max(len, a.length) };
  }

  window.Grader = { check, canon, reading, readings, units, hira };
})();
