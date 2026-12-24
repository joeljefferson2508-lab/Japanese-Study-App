/* Builds data/frames.js (sentence skeletons and the words that fit them) from tools/words/words.txt and frames.txt.
   Checks the word lists, the grammar each skeleton needs, and that every slot exists.
   Run: npm i kuromoji (anywhere), then  NODE_PATH=<that>/node_modules node tools/frames_build.js [-v]
   then node tools/mywords_test.js */
global.window = global; const fs = require('fs'), path = require('path'), kuromoji = require('kuromoji'), R = path.join(__dirname, '..') + '/';
for (const f of ['lessons', 'unit2a', 'unit2b', 'unit3a', 'unit3b', 'unit4a', 'unit4b', 'drills', 'glossary']) require(R + 'data/' + f + '.js');
require(R + 'js/grammar.js'); require(R + 'js/conj.js');
const warn = [], L = LESSONS, K = /[一-龯々]/, hira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60)), plain = s => s.replace(/\{([^|}]+)\|[^}]+\}/g, '$1');
const READ = { 人: 'ひと', 三人: 'さんにん', 三匹: 'さんびき', 二匹: 'にひき', 私: 'わたし', 一度: 'いちど', 頃: 'ころ', 何: 'なに', 一番: 'いちばん', 大丈夫: 'だいじょうぶ', 三つ: 'みっつ', 三本: 'さんぼん', 三枚: 'さんまい', 二枚: 'にまい', 二人: 'ふたり', 二本: 'にほん', 二度: 'にど', 日: 'ひ', 方: 'ほう', 今日: 'きょう', 昨日: 'きのう', 田中: 'たなか', 一緒: 'いっしょ', 間: 'あいだ', 今: 'いま', 後: 'あと', 誰: 'だれ', 家: 'いえ', 召し上がる: 'めしあがる', 上: 'うえ', 気: 'き', 二: 'に' };
// ---- words ----
const D = { n: {}, i: [], na: [], v: {}, p: {}, f: [] }; let sec = null;
fs.readFileSync(R + 'tools/words/words.txt', 'utf8').split('\n').forEach((l, k) => {
  l = l.trim(); if (!l || l.startsWith('//')) return; const m = l.match(/^\[(.+)\]$/), at = `words.txt:${k + 1} `; if (m) { sec = m[1]; return; }
  if (sec.startsWith('n:')) { const c = sec.slice(2), [w, r, e] = l.split('|'); if (!e) warn.push(at + l); (D.n[c] = D.n[c] || []).push([w, r, e]); }
  else if (sec === 'v') { const [w, r, g] = l.split('|'); if (!/^[15sk]$/.test(g)) warn.push(at + l); D.v[w] = [r, g]; }
  else if (sec === 'i' || sec === 'na') { const [w, r, x] = l.split('|'), [e, ns] = x.split(':'); D[sec].push([w, r, e.trim(), ns.trim().split(/\s+/).filter(Boolean)]); }
  else { const [jp, en] = l.split(' = '); if (!en) return warn.push(at + l); const vs = Object.keys(D.v).filter(v => jp.endsWith(v)).sort((a, b) => b.length - a.length); const v = vs[0]; if (!v) return warn.push(at + 'no verb: ' + l);
    const rest = jp.slice(0, -v.length), op = rest && 'をにでがと'.includes(rest.slice(-1)) ? rest.slice(-1) : ''; if (rest && !op) warn.push(at + 'no particle: ' + l); (D.p[sec] = D.p[sec] || []).push([op ? rest.slice(0, -1) : rest, op, v, en]); }
});
const nouns = new Set(Object.values(D.n).flat().map(x => x[0])); for (const t of ['i', 'na']) for (const [w, , , ns] of D[t]) for (const n of ns) if (!nouns.has(n)) warn.push(`${w}: no noun ${n}`);
for (const k in D.p) for (const [o, , v] of D.p[k]) if (o && !nouns.has(o)) warn.push(`${k}: no noun ${o} (${v})`);
const rd = {}; for (const c in D.n) for (const [w, r] of D.n[c]) { if (rd[w] != null && rd[w] !== r) warn.push(`two readings: ${w} ${rd[w]} ${r}`); rd[w] = r; }
fs.writeFileSync(R + 'data/frames.js', 'window.FRAMES = ' + JSON.stringify(D)); require(R + 'data/frames.js'); require(R + 'js/mywords.js'); const M = window.MyWords;
kuromoji.builder({ dicPath: path.dirname(require.resolve('kuromoji')) + '/../dict' }).build((err, tk) => {
  if (err) throw err;
  const J = new Map(GLOSS.w.map(x => [x[0], x[1]])); if (process.argv.includes('-v')) for (const [w, r] of [...M.allWords()]) { if (!K.test(w)) continue; const g = J.get(w), t = tk.tokenize(w).map(x => hira(x.reading || '?')).join(''); if (r !== t && r !== g) console.log('reading?', w, r, 'kuromoji', t, g ? 'gloss ' + g : ''); }
  const tagOf = w => { const p = w.pos, d = w.pos_detail_1; return p === '助詞' ? 'p' : p === '助動詞' ? 'a' : p === '記号' ? 's' : p === '動詞' || p === '形容詞' ? (d === '非自立' || d === '接尾' ? 'a' : 'v') : 'n'; };
  const readOf = (surf, base, reading) => { if (READ[surf]) return READ[surf]; return hira(reading || ''); };
  // a fixed piece of text with furigana, and its kanji words
  const words = new Map(); const markup = (s, note) => s.split(/(\{[^}]+\}|<[^>]+>)/).map(x => { if (/^[{<]/.test(x)) return x; if (!K.test(x)) return x;
    let out = ''; const ts = tk.tokenize(x); for (let i = 0; i < ts.length; i++) { let t = ts[i], sf = t.surface_form, rdg = t.reading, b = t.basic_form;
      for (let n = 3; n > 1; n--) { const j = ts.slice(i, i + n).map(y => y.surface_form).join(''); if (ts.length >= i + n && READ[j]) { sf = j; rdg = null; b = j; i += n - 1; break; } }
      if (!K.test(sf)) { out += sf; continue; } const r = readOf(sf, b, rdg); out += M.mark(sf, r); if (note) { const bb = b === '*' ? sf : b; let br = r; if (bb !== sf) { const m = J.get(bb); br = m || ''; } words.set(bb, br); } }
    return out; }).join('');
  let lid = null, li = -1, pt = null; const seenRead = new Map();
  fs.readFileSync(R + 'tools/words/frames.txt', 'utf8').split('\n').forEach((l, k) => {
    l = l.trim(); const at = `frames.txt:${k + 1} `; if (!l || l.startsWith('//')) return;
    if (l[0] === '@') { lid = l.slice(2); li = L.findIndex(x => x.id === lid); if (li < 0) warn.push(at + lid); return; } if (l[0] === '=') { pt = l.slice(2) === '+' ? -1 : +l.slice(2) - 1; if (pt >= 0 && !DRILLS[lid].p[pt]) warn.push(at + 'no point'); return; }
    let kind = ''; const km = l.match(/^([a-z]+(?:1s|1|5|s)?(?:\([^)]*\))?): (.*)$/); if (km) { kind = km[1]; l = km[2]; }
    const [jp, en, bads] = l.split(' | '); if (!bads) return warn.push(at + 'fields: ' + l);
    let h = null; const clean = jp.replace(/~([^\]]*)\]/, (_, x) => { h = x; return ']'; }); words.clear();
    const toks = clean.split(/(\[|\]|<[^>]+>)/).filter(Boolean), j = toks.map(t => t[0] === '<' ? [t.slice(1, -1)] : /^[\[\]]$/.test(t) ? t : markup(t, true));
    const f = { l: lid, p: pt, k: kind, j, e: en, b: bads === 'auto' ? 'auto' : bads.split(' / ').map(b => markup(b.trim())), h: h == null ? null : markup(h), w: [...words], c: {}, n: [] };
    if (f.b === 'auto') { const m = clean.match(/\[<((?:v|i)\d?:[^>]+)>\]/); if (!m) return warn.push(at + 'auto needs one form'); f.t = m[1]; } else if (f.b.length !== 3) warn.push(at + 'needs 3 wrong options');
    if (f.b !== 'auto' && f.b.some(b => b.split('…').length !== (clean.match(/\[/g) || []).length)) warn.push(at + 'blanks do not match');
    // try it with a few fillings: the grammar it needs, and where words start
    let sl; try { sl = M.slots(f); } catch (e) { return warn.push(at + e.message); } if (Object.keys(sl).some(s => !sl[s].length)) return warn.push(at + 'empty slot ' + Object.keys(sl).filter(s => !sl[s].length));
    const need = new Set(); let made = 0, partsOk = true;
    for (let n = 0; n < 40; n++) { const x = {}; for (const s in sl) x[s] = sl[s][Math.floor(Math.random() * sl[s].length)]; let r; try { r = M.fill({ ...f, np: 1 }, x, () => true); } catch (e) { warn.push(at + e.message); return; } if (!r) continue; made++;
      if (/undefined|NaN|null|<|>/.test(r.src + r.en)) return warn.push(at + 'unfilled: ' + r.src + ' / ' + r.en);
      const jpc = plain(r.src).replace(/[\[\]]/g, ''); for (const g of Grammar.needs(jpc)) { const gi = L.findIndex(q => q.id === g.id); if (gi > li) { if (n < 40 && !need.has('!' + g.id)) warn.push(`${at}needs ${g.label}: ${jpc}`); need.add('!' + g.id); } }
      if (n < 3) { const st = []; let p = 0; f.j.forEach((s, q) => { if (/^[\[\]]$/.test(s)) return; const t = Array.isArray(s) ? plain(M.fill({ ...f, j: [s], np: 1, b: ['x', 'y', 'z'], w: [], h: null }, x, () => true).src) : plain(s); st.push([q, p, p + t.length, Array.isArray(s)]); p += t.length; });
        let q = 0, prev = null; const code = {}; for (const w of tk.tokenize(jpc)) { const s0 = q, e0 = q + w.surface_form.length; q = e0; const sp = st.find(z => s0 >= z[1] && s0 < z[2]); if (!sp) continue; if (!sp[3]) { if (e0 > sp[2]) { partsOk = false; } const tag = tagOf(w), d = w.pos_detail_1, start = s0 === 0 || (!'pas'.includes(tag) && d !== '非自立' && d !== '接尾' && !(prev && prev.pos === '接頭詞')); code[sp[0]] = (code[sp[0]] || '') + w.surface_form.length + (start ? tag.toUpperCase() : tag); } else if (e0 > sp[2]) partsOk = false; prev = w; }
        if (n === 0 || !Object.keys(f.c).length) f.c = code; } }
    if (!made) return warn.push(at + 'never fills'); if (!partsOk) f.np = 1;
    // which grammar the fixed part shows, for "combined" questions
    { const x = {}; for (const s in sl) x[s] = sl[s][0]; const r = M.fill({ ...f, np: 1 }, x, () => true); if (r) f.n = [...new Set(Grammar.needs(plain(r.src).replace(/[\[\]]/g, '')).map(g => g.id))].filter(id => id !== lid && L.findIndex(q => q.id === id) <= li); }
    f.j.concat(f.b === 'auto' ? [] : f.b).forEach(s => typeof s === 'string' && s.replace(/\{([^}]+)\}/g, (_, x) => { seenRead.set(x, (seenRead.get(x) || 0) + 1); }));
    D.f.push(f);
  });
  if (process.argv.includes('-v')) console.log('fixed readings: ' + [...seenRead.keys()].join(' ')), console.log('no parts: ' + D.f.filter(f => f.np).length);
  fs.writeFileSync(R + 'data/frames.js', '/* Generated by tools/frames_build.js from tools/words/. */\nwindow.FRAMES = ' + JSON.stringify(D) + ';\n');
  const pts = L.flatMap(l => DRILLS[l.id].p.map((_, p) => [l.id, p])), miss = pts.filter(([a, b]) => !D.f.some(f => f.l === a && f.p === b));
  if (warn.length) { console.error(warn.join('\n')); process.exitCode = 1; }
  console.log(`${D.f.length} skeletons on ${pts.length - miss.length} of ${pts.length} points, ${M.allWords().size} words. None yet: ${miss.map(([a, b]) => a + ':' + (b + 1)).join(' ')}`);
});
