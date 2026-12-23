/* Tap-to-look-up data for stories and lesson readings: splits every sentence into tappable words (a word plus the
   endings that hang on it, or a particle) and looks each word up in JMdict. Writes data/glossary.js:
     GLOSS.w = [[dictionary form, reading, meaning], ...]
     GLOSS.s = { plain sentence: "len.key len.key ..." }  key: word index, p = particle, - = nothing to look up
   Run: npm i kuromoji (anywhere); make the JMdict export with tools/jmdict_export.py; then
        NODE_PATH=<that>/node_modules JMDICT=/tmp/jmdict.jsonl node tools/glossary.js
   JMdict: (c) EDRDG, CC BY-SA 4.0 (credited in Settings › Credits). */
const fs = require('fs'), vm = require('vm'), path = require('path'), kuromoji = require('kuromoji');
const R = path.join(__dirname, '..') + '/', ctx = { window: {} }; vm.createContext(ctx);
for (const f of ['lessons', 'unit2a', 'unit2b', 'unit3a', 'unit3b', 'unit4a', 'unit4b', 'drills', 'stories', 'kanavocab']) vm.runInContext(fs.readFileSync(R + 'data/' + f + '.js', 'utf8'), ctx);
const drillSents = ids => ids.flatMap(id => (ctx.window.DRILLS[id] || { e: [] }).e.map(e => e[0].replace(/[\[\]]/g, ''))); // practice sentences (data/drills.js)
const plain = s => s.replace(/\{([^|}]+)\|[^}]+\}/g, '$1');
const hira = s => (s || '').replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
// readings the sentences themselves give ({kanji|reading}), to pick the right dictionary entry
const rubyR = new Map();
// app meanings for kana words (data/kanavocab.js) win over JMdict's
const KV = new Map(); for (const list of Object.values(ctx.window.KANA_VOCAB)) for (const [w, m] of list) KV.set(w, m);
const byK = new Map(), byR = new Map();
for (const line of fs.readFileSync(process.env.JMDICT, 'utf8').split('\n')) {
  if (!line) continue; const e = JSON.parse(line);
  e.k.forEach(k => { if (!byK.has(k)) byK.set(k, []); byK.get(k).push(e); });
  e.r.forEach(r => { if (!byR.has(r)) byR.set(r, []); byR.get(r).push(e); });
}
function look(lemma, readHint) {
  const kanjiWord = /[一-龯々]/.test(lemma);
  let cands = kanjiWord ? byK.get(lemma) || [] : (byR.get(lemma) || []).filter(e => !e.k.length || e.uk || e.k.includes(lemma));
  if (!kanjiWord && !cands.length) cands = byR.get(lemma) || byK.get(lemma) || [];
  if (!cands.length) return null;
  const score = e => e.p * 10 + (readHint && e.r.some(r => r[0] === readHint[0]) ? 25 : 0) + (readHint && e.r.includes(readHint) ? 10 : 0) + (!kanjiWord && (e.uk || !e.k.length) ? 5 : 0);
  const e = cands.slice().sort((a, b) => score(b) - score(a))[0];
  const r = kanjiWord ? (readHint && e.r.find(x => x === readHint)) || (readHint && e.r.find(x => x[0] === readHint[0])) || e.r[0] : lemma;
  const g = e.g[0].join('; ');
  return [r, g.length > 90 ? g.slice(0, 88).replace(/;[^;]*$/, '') : g];
}
kuromoji.builder({ dicPath: path.dirname(require.resolve('kuromoji')) + '/../dict' }).build((err, tk) => {
  if (err) throw err;
  const L = ctx.window.LESSONS, S = ctx.window.STORIES;
  const drills = new Set(drillSents(Object.keys(ctx.window.DRILLS)).map(plain)); // practice sentences: words only
  const all = L.flatMap(l => l.ex.concat(l.read.lines)).concat(S.flatMap(st => st.paras.flat())).concat(drillSents(Object.keys(ctx.window.DRILLS)).map(jp => [jp]));
  for (const [jp] of all) jp.replace(/\{([^|}]+)\|([^}]+)\}/g, (_, b, r) => { rubyR.set(b, r); return ''; });
  const shown = new Set(L.flatMap(l => l.ex.concat(l.read.lines)).concat(S.flatMap(st => st.paras.flat())).map(x => plain(x[0])));
  const words = [], wIdx = new Map(), sents = {}; let miss = new Set();
  const key = (lemma, hint) => {
    const id = lemma + '|' + (hint || ''); if (wIdx.has(id)) return wIdx.get(id);
    let hit = KV.has(lemma) ? [lemma, KV.get(lemma)] : look(lemma, hint);
    // potential forms (読める), honorific お/ご, and a word with a particle stuck on (本当は): look up the base word
    const U = { え: 'う', け: 'く', げ: 'ぐ', せ: 'す', て: 'つ', ね: 'ぬ', べ: 'ぶ', め: 'む', れ: 'る' };
    if (!hit && /[えけげせてねべめれ]る$/.test(lemma)) { const b = lemma.slice(0, -2) + U[lemma.slice(-2, -1)]; const h = look(b, hint); if (h) hit = [h[0].slice(0, -1) + lemma.slice(-2), 'can ' + h[1].replace(/^to /, '').split(';')[0]]; }
    if (!hit && /^[おご]/.test(lemma)) hit = look(lemma.slice(1), null);
    if (!hit && /[とは]$/.test(lemma)) hit = look(lemma.slice(0, -1), null);
    if (!hit) { miss.add(lemma); wIdx.set(id, '-'); return '-'; }
    const row = [lemma, hit[0] === lemma ? '' : hit[0], hit[1]], same = words.findIndex(x => x.join('|') === row.join('|'));
    if (same >= 0) { wIdx.set(id, same); return same; }
    words.push(row); wIdx.set(id, words.length - 1); return words.length - 1;
  };
  for (const [jp] of all) {
    const t = plain(jp); if (sents[t]) continue;
    const units = [], rAt = new Map(); let at = 0;
    jp.replace(/\{([^|}]+)\|([^}]+)\}|[\s\S]/g, (m, b, r) => { if (b) { rAt.set(at, r); at += b.length; } else at += m.length; return ''; });
    let pos = 0;
    for (const w of tk.tokenize(t)) {
      const wpos = pos; pos += w.surface_form.length;
      const p = w.pos, d = w.pos_detail_1, len = w.surface_form.length, prev = units[units.length - 1];
      if (p === '記号') { units.push({ len, k: '-' }); continue; }
      if (p === '助詞' && !(prev && prev.content && d === '接続助詞' && /^[てで]$/.test(w.surface_form))) { units.push({ len, k: 'p' }); continue; }
      const hangs = p === '助動詞' || d === '非自立' || d === '接尾' || (p === '動詞' && prev && prev.verb && d === '非自立') || (p === '助詞');
      if (hangs && prev && prev.content) { prev.len += len; continue; }
      const lemma = w.basic_form && w.basic_form !== '*' ? w.basic_form : w.surface_form;
      if (d === '固有名詞' || d === '数') { units.push({ len, k: '-', content: true }); continue; }
      const fix = { 来る: 'くる', する: 'する' }[lemma], hint = fix || (rubyR.get(lemma) || rAt.get(wpos) || hira(w.reading) || '').slice(0, rAt.has(wpos) && !rubyR.has(lemma) ? 1 : 99);
      units.push({ len, k: key(lemma, hint), content: true, verb: p === '動詞' });
    }
    sents[t] = units.map(u => u.len + '.' + u.k).join(' ');
  }
  for (const t of drills) if (!shown.has(t)) delete sents[t];
  fs.writeFileSync(R + 'data/glossary.js', '/* Generated by tools/glossary.js. Meanings from JMdict (c) EDRDG, CC BY-SA 4.0. */\nwindow.GLOSS = ' + JSON.stringify({ w: words, s: sents }) + ';\n');
  console.log(Object.keys(sents).length + ' sentences, ' + words.length + ' words; not found: ' + [...miss].join(' '));
});
