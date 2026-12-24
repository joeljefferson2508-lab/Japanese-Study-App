// Sentences made from the words the learner knows. data/frames.js has a few hundred skeletons, one or more for nearly
// every grammar point, and groups of words that make sense in their slots (tools/words/). Each skeleton is filled with
// words from the learner's own list, and the result has the same shape as an entry of the question bank (data/drills.js),
// so lessons, reviews, listening, speaking, writing and the drills can all use it.
// Which words get picked (need): new words most, then words learned long ago or burned, and always the ones that
// haven't been in a sentence lately. Test: node tools/mywords_test.js
(function () {
  const plain = s => s.replace(/\{([^|}]+)\|[^}]+\}/g, '$1');
  // 食べ物|たべもの → {食|た}べ{物|もの}
  const K = /[一-龯々]/;
  function mark(w, r) {
    if (!r || !K.test(w)) return w;
    const runs = w.match(/[一-龯々]+|[^一-龯々]+/g), m = r.match(new RegExp('^' + runs.map(x => K.test(x) ? '(.+?)' : '(' + x + ')').join('') + '$'));
    return m ? runs.map((x, i) => K.test(x) ? `{${x}|${m[i + 1]}}` : x).join('') : `{${w}|${r}}`;
  }
  // ---- English ----
  const IRR = {};
  `be was been,begin began begun,bite bit bitten,bloom bloomed bloomed,blow blew blown,bow bowed bowed,break broke broken,build built built,buy bought bought,choose chose chosen,come came come,cut cut cut,do did done,draw drew drawn,drink drank drunk,drive drove driven,drop dropped dropped,eat ate eaten,erase erased erased,fall fell fallen,find found found,forget forgot forgotten,freeze froze frozen,get got gotten,give gave given,go went gone,grow grew grown,have had had,hear heard heard,hit hit hit,hold held held,keep kept kept,leave left left,lend lent lent,lose lost lost,make made made,meet met met,oversleep overslept overslept,pay paid paid,put put put,quit quit quit,read read read,ride rode ridden,ring rang rung,rise rose risen,run ran run,say said said,see saw seen,sell sold sold,send sent sent,set set set,show showed shown,shrink shrank shrunk,sing sang sung,sink sank sunk,sit sat sat,sleep slept slept,speak spoke spoken,spend spent spent,stand stood stood,swim swam swum,take took taken,teach taught taught,think thought thought,throw threw thrown,wake woke woken,wear wore worn,write wrote written`.split(',').forEach(x => { const [b, p, n] = x.trim().split(' '); IRR[b] = [p, n]; });
  const DOUBLE = /^(plan|stop|drop|shop|get|put|cut|sit|swim|run|hit|quit|begin|set|forget|chat)$/;
  const verb = (v, f) => {
    const [b, ...rest] = v.split(' '), end = rest.length ? ' ' + rest.join(' ') : '', y = /[^aeiou]y$/.test(b), e = /e$/.test(b);
    const ed = DOUBLE.test(b) ? b + b.slice(-1) + 'ed' : e ? b + 'd' : y ? b.slice(0, -1) + 'ied' : b + 'ed';
    const w = f === 's' ? (b === 'have' ? 'has' : b === 'be' ? 'is' : y ? b.slice(0, -1) + 'ies' : /(s|sh|ch|x|z|o)$/.test(b) ? b + 'es' : b + 's')
      : f === 'ed' ? (IRR[b] ? IRR[b][0] : ed) : f === 'en' ? (IRR[b] ? IRR[b][1] : ed)
      : f === 'ing' ? (DOUBLE.test(b) ? b + b.slice(-1) + 'ing' : e && !/ee$|^be$/.test(b) ? b.slice(0, -1) + 'ing' : b + 'ing') : b;
    // "call my friend over": only the first word changes; "take" → "took medicine"
    return w + end;
  };
  const an = s => (/^[aeiou]/i.test(s) && !/^(uni|use|eu|one)/i.test(s) ? 'an ' : 'a ') + s;
  const plural = s => /(sheep|fish)$/.test(s) ? s : /(s|sh|ch|x)$/.test(s) ? s + 'es' : /[^aeiou]y$/.test(s) ? s.slice(0, -1) + 'ies' : /person$/.test(s) ? s.replace(/person$/, 'people') : /child$/.test(s) ? s + 'ren' : /thief$/.test(s) ? s.slice(0, -1) + 'ves' : s + 's';
  // a noun: e = "a cat", "=my father", "*shoes"
  function noun(e) {
    const many = e[0] === '*', fixed = e[0] === '=', t = e.replace(/^[=*]/, ''), bare = t.replace(/^(an?|the) /, ''), own = /^(the|a|my) /.test(t) && (fixed || many) || (fixed && /^[A-Z]|^(he|she|city hall|school)$/.test(t));
    const one = fixed && !/^(snow|hair|weather)$/.test(bare) && (/^(the|a) /.test(t) || /^(school|city hall)$/.test(t)); // "=the river": "a deep river", "deep rivers"
    const adj = bare.replace(/^my /, '');
    return { many, fixed, t, bare, mass: fixed && !one, the: own ? t : 'the ' + bare, pl: one ? plural(bare) : fixed || many ? t : plural(bare), pred: a => (fixed && !one && adj === bare) || many ? `${a} ${adj}` : an(`${a} ${adj}`), preds: a => (fixed && !one) || many ? `${a} ${adj}` : `${a} ${plural(bare)}` };
  }
  function nounEn(e, path) {
    const n = noun(e), be = { is: ['is', 'are'], isnt: ["isn't", "aren't"], was: ['was', 'were'], wasnt: ["wasn't", "weren't"] };
    let s = n.t; for (const p of path) {
      if (p === 'the') s = n.the; else if (p === '0') s = n.bare; else if (p === 'pl' || p === 'pls' || p === 'gen') s = n.pl;
      else if (be[p]) s += ' ' + be[p][+n.many]; else if (p === 'isx' || p === 'bex') s = be.is[+n.many]; else if (p === 'wasx') s = be.was[+n.many]; else if (p === 'be2') s = n.many || !n.fixed ? 'are' : 'is';
      else if (p === 'likethis') s = n.pl + ' like this ' + (n.mass ? 'is' : 'are'); else if (p === 'isthat') s = (n.many ? 'are those ' : 'is that ') + n.t; else if (p === 'ex') s = (n.many ? 'are ' : 'is ') + n.t; else if (p === 'poss') s = n.t === 'he' ? 'his' : n.t === 'she' ? 'her' : n.t + (/s$/.test(n.t) && n.many ? "'" : "'s"); else if (p === 'it') s = n.many ? 'them' : 'it';
      else if (p === 'this2') s = n.many ? 'These are' : 'This is'; else if (p === 'thisis' || p === 'thisisr') s = n.many ? `these ${n.bare} are` : `this ${n.bare} is`; else if (p === 'thatlooks') s = n.many ? `those ${n.bare} look` : `that ${n.bare} looks`;
    }
    return s;
  }
  const eventEn = (e, f) => { const [s, v] = e.split('/'), many = /^the (flowers|stars)$/.test(s); if (f[0] === '~') { const h = f.slice(1); return `${s} ${h} ${v}`; } return f === 'ing' ? `${s} is ${verb(v, 'ing')}` : f === 'ed' ? `${s} ${verb(v, 'ed')}` : many ? `${s} ${v}` : `${s} ${verb(v, 's')}`; };

  // ---- word lists ----
  const D = window.FRAMES || { n: {}, i: [], na: [], v: {}, p: {}, f: [] };
  const N = new Map(); // word -> {w, r, e, kana}
  for (const c of Object.keys(D.n).sort((a, b) => /^(sport|topic|obj|study|job|role)$/.test(a) - /^(sport|topic|obj|study|job|role)$/.test(b))) for (const [w, r, e] of D.n[c]) if (!N.has(w)) N.set(w, { w, r, e }); // countable senses first
  const nounObj = ([w, r, e]) => ({ jp: mark(w, r), words: [[w, r]], e, id: w });
  const base = w => w.replace(/する$/, '') || w;
  // every phrase as {on, op, v, g, en, words}
  const P = {};
  for (const k in D.p) P[k] = D.p[k].map(([o, op, v, en]) => { const [r, g] = D.v[v], ns = (o ? o.split('の') : []).map(x => N.get(x)); const n = o ? (N.get(o) || { w: o, r: '' }) : null;
    return { k, ne: n && n.e, on: n ? mark(n.w, n.r) : '', op, v: mark(v, r), g, en, vid: v, id: o + op + v, words: (n ? [[n.w, n.r]] : []).concat([[base(v), v.endsWith('する') && v !== 'する' ? r.slice(0, -2) : r]]) }; });
  const ADJ = {}; for (const t of ['i', 'na']) { ADJ[t] = []; for (const [w, r, e, ns] of D[t]) for (const n of ns) { const x = N.get(n); if (x) ADJ[t].push({ a: mark(w, r), n: mark(x.w, x.r), ae: e, ne: x.e, aid: w, nid: x.w, id: w + n, words: [[w, r], [x.w, x.r]] }); } }
  const ANY = ['food', 'drink', 'thing', 'animal', 'nat', 'topic', 'sport', 'study', 'other', 'obj', 'veh', 'job'].flatMap(c => D.n[c] || []);
  const NOUNS = {}; for (const c in D.n) NOUNS[c] = D.n[c].map(nounObj); if (NOUNS.who) NOUNS.subj = NOUNS.who.concat(NOUNS.subj || []);
  NOUNS.any = [...new Map(ANY.map(x => [x[0], x])).values()].map(nounObj);

  function kindOf(k) {
    const m = k.match(/^([a-z]+?)(1s|1|5|s)?(?:\(([^)]*)\))?$/), only = m[3] ? new Set(m[3].split(' ')) : null, ks = m[1] === 'va' ? ['vt', 'vm', 'vi'] : [m[1]];
    const g = m[2] === '1' ? '1' : m[2] === '5' ? '5' : m[2] === 's' ? 'sk' : m[2] === '1s' ? '1sk' : '15sk';
    return ks.flatMap(x => P[x] || []).filter(x => g.includes(x.g) && (!only || only.has(x.vid) || only.has(plain(x.on))));
  }
  const kinds = new Map(), phrases = k => { if (!kinds.has(k)) kinds.set(k, kindOf(k)); return kinds.get(k); };
  // adjective pairs for a skeleton. Kinds: ia things that "exist" with ある, ib things you buy, ir things you can change,
  // nap places, naq adjectives that suit a place to go
  const set = t => new Set(t.split(' ')), ALIVE = set('人 犬 猫 子猫 子犬 鳥 馬 魚 虫 金魚 熊 先生 医者 店員 社長 作家 画家 選手 子供 歌手 駅員 警官 家族 声 髪 目 足 顔 毛 頭'), BUY = new Set(['thing', 'food', 'drink'].flatMap(c => (D.n[c] || []).map(x => x[0]))), NOTBUY = set('手紙 日記 写真 石 玉 お湯');
  const ROOM = set('部屋 家 店 教室 庭 道 公園 お茶 料理 髪 声'), PLACE = set('部屋 町 村 公園 図書館 寺 森 湖 教室 駅 店 国 城 庭 島 海'), POOR = set('不便 危険 変 複雑 大変'), SPOT = set('静か 有名 便利 安全 平和 自由 きれい');
  function adjs(t, kind, src) {
    const m = kind.match(/^([a-z]+)(?:\(([^)]*)\))?$/), k = m[1], only = m[2] ? new Set(m[2].split(' ')) : null;
    const alone = !/<(i|na)(:[^>]*)?>な?<(in|nn)>|[このそあ]の<(in|nn)>/.test(src.replace(/[\[\]]/g, ''));
    return ADJ[t].filter(x => (!only || only.has(x.aid)) && (k === 'ia' ? !ALIVE.has(x.nid) : k === 'ib' ? BUY.has(x.nid) && !NOTBUY.has(x.nid) : k === 'ir' ? ROOM.has(x.nid) : k === 'nap' ? PLACE.has(x.nid) && !POOR.has(x.aid) : k === 'naq' ? SPOT.has(x.aid) : true) && !(alone && x.nid === '人'));
  }
  // the slots of a skeleton: {name: list of candidates}
  function slots(f) {
    const out = {}; const src = f.j.map(x => Array.isArray(x) ? '<' + x[0] + '>' : plain(x)).join('');
    src.replace(/<([a-z]+)(\d?)(?::[^>]*)?>/g, (_, s, n) => {
      if (/^(p|o|on|op|v|en|e)$/.test(s)) out['P' + n] = src.includes('<on>') && !src.includes('<op>') ? phrases(f.k).filter(x => x.op === 'を') : phrases(f.k); else if (s === 'i' || s === 'in') out.I = adjs('i', f.k, src); else if (s === 'na' || s === 'nn') out.NA = adjs('na', f.k, src); else if (NOUNS[s]) out[s + n] = NOUNS[s];
      return ''; });
    return out;
  }
  function conj(v, g, ops) {
    if (!ops) return v; const C = window.Conj, o = ops.split('.'), last = o[o.length - 1];
    if (last === 'stem' || last === 'nai') { if (g === 'a') return v.slice(0, -1); const pre = o.slice(0, -1), r = C.build(v, g, pre.concat(last === 'stem' ? 'nagara' : 'neg')); return r && r.s.slice(0, last === 'stem' ? -3 : -2); }
    const r = C.build(v, g, o); return r && r.s;
  }
  const fillers = { i: 'I', in: 'I', na: 'NA', nn: 'NA' };
  // text of one slot; null if the form can't be made
  function slotJp(tag, x) {
    const [, s, n, ops] = tag.match(/^([a-z]+)(\d?)(?::(.+))?$/);
    if (s === 'i') return conj(x.I.a, 'a', ops); if (s === 'in') return x.I.n; if (s === 'na') return x.NA.a; if (s === 'nn') return x.NA.n;
    const p = x['P' + n];
    if (s === 'v') return conj(p.v, p.g, ops); if (s === 'o') return p.on + p.op; if (s === 'on' || s === 'en') return p.on; if (s === 'op') return p.op;
    if (s === 'p' || s === 'e') { const c = conj(p.v, p.g, ops); return c && p.on + p.op + c; }
    return x[s + n].jp;
  }
  function slotParts(tag, x) { // the same slot as sentence parts (see data/sentparts.js)
    const [, s, n, ops] = tag.match(/^([a-z]+)(\d?)(?::(.+))?$/), len = t => plain(t).length;
    if (s === 'i') return len(conj(x.I.a, 'a', ops)) + 'V'; if (s === 'in') return len(x.I.n) + 'N'; if (s === 'na') return len(x.NA.a) + 'N'; if (s === 'nn') return len(x.NA.n) + 'N';
    const p = x['P' + n], o = p && p.on ? len(p.on) + 'N' : '', op = p && p.op ? len(p.op) + 'p' : '';
    if (s === 'v') return len(conj(p.v, p.g, ops)) + 'V'; if (s === 'o') return o + op; if (s === 'on' || s === 'en') return o; if (s === 'op') return op; if (s === 'p' || s === 'e') return o + op + len(conj(p.v, p.g, ops)) + 'V';
    return len(x[s + n].jp) + 'N';
  }
  const putJp = (src, x) => { let bad = false; const s = src.replace(/<([^>]+)>/g, (_, t) => { const r = slotJp(t, x); if (r == null || r === false) bad = true; return r; }); return bad ? null : s; };
  function putEn(en, x) {
    const src = en.replace(/, you know\./, '.');
    const own = /"I want|^Please let me/.test(src) ? 'my' : /people|person who|someone|^Who |^\(He\)/i.test(src) || /<(who|subj|grown)\d?[.>]/.test(src.replace(/ (by|to|with|for|from|on|you) <who.*/, '')) ? 'their' : /\b[Yy]ou\b/.test(src) || /^(Please (?!let me)|Hurry|Don't|<v>)/.test(src) ? 'your' : 'my';
    let s = en.replace(/<([^>]+)>/g, (_, t) => {
      if (/^e2?[.~]/.test(t)) { const p = x[t[1] === '2' ? 'P2' : 'P']; return eventEn(p.en, t.replace(/^e2?\.?/, '')); }
      const [h, ...path] = t.split('.'), m = h.match(/^([a-z]+)(\d?)$/), k = m[1];
      if (k === 'on') return nounEn(x['P' + m[2]].ne, path); if (k === 'v') return path[0] === 'first' ? x['P' + m[2]].en.split(' ')[0] : verb(x['P' + m[2]].en, path[0] || ''); if (k === 'i' || k === 'na') { const a = x[fillers[k]]; return !path.length ? a.ae : path[0] === 'pl' ? noun(a.ne).preds(a.ae) : (path[0] === 'ex' ? (noun(a.ne).many ? 'are ' : 'is ') : '') + noun(a.ne).pred(a.ae); }
      if (k === 'in' || k === 'nn') return nounEn(x[fillers[k]].ne, path); return nounEn(x[k + m[2]].e, path); });
    s = s.replace(/\* /g, own + ' ');
    return s.replace(/(^|[.?!] |^\(|, ")([a-z])/g, (_, a, b) => a + b.toUpperCase());
  }
  // Wrong options for a verb or adjective form inside a sentence: slips in making it, then the opposite (not / did).
  // Forms that would also translate the English (the polite form, ている for a past) are never offered.
  function wrongForms(w, g, ops) {
    const C = window.Conj, r = C.build(w, g, ops); if (!r) return null; const ok = new Set([r.s, ...r.alt].flatMap(x => [plain(x), C.kana(x)])), out = [], has = o => ops.includes(o), without = o => ops.filter(x => x !== o);
    const push = x => { if (x && out.length < 3 && !ok.has(plain(x)) && !ok.has(C.kana(x)) && !out.some(y => plain(y) === plain(x) || C.kana(y) === C.kana(x))) out.push(x); };
    const b = o => { const z = C.build(w, g, o); return z && z.s; }, sl = C.slips([w, g, '', 1], ops).sort(() => Math.random() - 0.5); sl.slice(0, 2).forEach(push);
    if (has('neg')) push(b(without('neg'))); if (has('past')) push(b(without('past'))); sl.forEach(push);
    if (!has('neg') && has('past')) push(b(without('past').concat('neg', 'past'))); if (!has('neg') && ops.length === 1) push(b(has('pol') ? ['pol', 'neg'] : ['neg']));
    if (!has('pol')) push(w); return out.length === 3 ? out : null;
  }
  // One skeleton with chosen words → {src: [sentence with [tested] part], en, bad, hint, words, parts}, or null
  function fill(f, x, taught) {
    let src = '', parts = '', cur = null, ans = [], last = null;
    for (const seg of f.j) {
      if (seg === '[') { src += '['; cur = ''; continue; } if (seg === ']') { src += ']'; ans.push(cur); cur = null; continue; }
      const t = Array.isArray(seg) ? slotJp(seg[0], x) : seg; if (t == null || t === false) return null;
      src += t; if (cur != null) cur += t; const pc = Array.isArray(seg) ? slotParts(seg[0], x) : null;
      last = Array.isArray(seg) ? seg[0] : last; parts += pc != null ? pc : f.c[f.j.indexOf(seg)] || (/^[。、！？「」]+$/.test(seg) ? seg.length + 's' : '');
    }
    let bad;
    if (f.b === 'auto') {
      const [, s, n, ops] = f.t.match(/^([a-z]+)(\d?):(.+)$/), isA = s === 'i', p = isA ? x.I : x['P' + n];
bad = wrongForms(isA ? p.a : p.v, isA ? 'a' : p.g, ops.split('.')); if (!bad) return null;
    } else bad = f.b.map(b => putJp(b, x));
    const right = plain(ans.join('…')); if (bad.some(b => !b) || bad.some(b => plain(b) === right) || new Set(bad.map(plain)).size !== bad.length) return null;
    const words = f.w.slice(); for (const k in x) words.push(...x[k].words);
    return { src, en: putEn(f.e, x), bad, hint: f.h == null ? null : putJp(f.h, x), words, parts: f.np ? null : parts };
  }

  // The same sentence with a word that has the same English (友達/友人, 学ぶ/勉強する): also right when you write it yourself
  function twins(f, x, sl, r) {
    const out = [], en = c => c.e || c.en || c.ae + '/' + c.ne;
    for (const k in x) for (const c of sl[k]) if (c.id !== x[k].id && en(c) === en(x[k]) && out.length < 4) { const z = fill(f, { ...x, [k]: c }); if (z && z.en === r.en) out.push(z.src.replace(/[[\]]/g, '')); }
    return out;
  }

  // ---- which words to use ----
  // days: since the learner started the word; stage: 1–9 on WaniKani, 0 for words taught here; idle: days since it was
  // last in a sentence (null = never). New words count most, long-known and burned ones a little extra.
  const DAY = 86400000;
  function need({ days = 30, stage = 0, idle = null }) {
    const w = days <= 7 ? 4 : days <= 21 ? 3 : stage && stage <= 4 ? 2.5 : stage >= 8 || days > 180 ? 1.7 : days > 90 ? 1.3 : 1;
    return w * (idle == null ? 1.6 : 0.12 + Math.min(1.5, idle / (days <= 21 ? 1.5 : 5)));
  }
  // Fill every skeleton allowed by ok(frame) up to `per` times. known(word, reading) → may it be used; want(word) → its need.
  // Words already used in this batch count for less, so a batch spreads over the whole list.
  function make({ ok = () => true, known, want = () => 1, taught = () => true, per = 6 }) {
    const used = new Map(), memo = new Map(), can = w => { if (!memo.has(w[0])) memo.set(w[0], !!known(w[0], w[1])); return memo.get(w[0]); };
    const lists = new Map(), usable = l => { if (!lists.has(l)) lists.set(l, l.filter(x => x.words.every(can))); return lists.get(l); };
    const wmemo = new Map(), wantOf = w => { if (!wmemo.has(w)) wmemo.set(w, want(w)); return wmemo.get(w); };
    const score = x => { let m = 0; for (const [w] of x.words) m = Math.max(m, wantOf(w) / (1 + (used.get(w) || 0) * 0.8)); return m; };
    const pick = (l, not) => { // weighted: the odds grow with need
      const c = []; for (let k = 0; k < 14; k++) { const x = l[Math.floor(Math.random() * l.length)]; if (!x.words.some(([w]) => not.has(w)) && !not.has('=' + (x.e || ''))) c.push(x); }
      if (!c.length) return null; let best = null, bs = -1; for (const x of c) { const s = score(x) * (0.35 + Math.random()); if (s > bs) { bs = s; best = x; } } return best; };
    const out = [], order = D.f.map((f, i) => [f, i, Math.random()]).sort((a, b) => a[2] - b[2]);
    for (const [f, i] of order) {
      if (!ok(f) || !f.w.every(can)) continue;
      const sl = slots(f), names = Object.keys(sl), ls = names.map(n => usable(sl[n])); if (ls.some(l => !l.length)) continue;
      const seen = new Set(), room = Math.min(per, Math.max(...ls.map(l => l.length)) * (ls.length > 1 ? 2 : 1));
      for (let t = 0; t < room * 3 && seen.size < room; t++) {
        const x = {}, not = new Set(f.w.map(w => w[0])); let good = true;
        for (let k = 0; k < names.length; k++) { const c = pick(ls[k], not); if (!c) { good = false; break; } x[names[k]] = c; c.words.forEach(([w]) => not.add(w)); if (c.e) not.add('=' + c.e); }
        if (!good) continue; const r = fill(f, x, taught); if (!r || seen.has(plain(r.src))) continue;
        r.alts = twins(f, x, sl, r); seen.add(plain(r.src)); r.words.forEach(([w]) => used.set(w, (used.get(w) || 0) + 1)); out.push({ ...r, f, n: i });
      }
    }
    return out;
  }
  // every word the skeletons can use
  const allWords = () => { const m = new Map(); const add = x => x.words.forEach(([w, r]) => m.set(w, r)); Object.values(NOUNS).forEach(l => l.forEach(add)); Object.values(P).forEach(l => l.forEach(add)); ADJ.i.concat(ADJ.na).forEach(add); return m; };
  // verbs a person does, and い-adjectives, for "change the word to this form": [word, reading, group, takes an object]
  const formList = () => { const m = new Map(); for (const k of ['vt', 'vm', 'vi']) for (const p of P[k] || []) { const o = m.get(p.vid); m.set(p.vid, [p.vid, D.v[p.vid][0], p.g, (k === 'vt' && p.op === 'を') || (o && o[3]) ? 1 : 0]); } return [...m.values(), ...D.i.map(([w, r]) => [w, r, 'a', 1])]; };
  window.MyWords = { formList, make, need, fill, slots, mark, verb, nounEn, allWords, frames: D.f, DAY, P, NOUNS, ADJ };
})();
