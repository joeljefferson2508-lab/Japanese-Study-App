/* Real books for Media checkpoints: turns the Aozora Bunko texts in tools/media/*.txt into data/media-texts.js, with
   the book's own furigana and a look-up entry for every word (same format as data/glossary.js):
     MEDIA_WORDS (data/media-words.js) = the words and expressions to know before each book
     MEDIA_TEXTS.t = { id: { paras: [{ k: 'h' heading | 's' sign or song | 'p', s: [[japanese with {kanji|reading}, "len.key ..."], ...] }], src: [colophon lines] } }
   Run: NODE_PATH=<kuromoji>/node_modules JMDICT=/tmp/jmdict.jsonl node tools/media_texts.js  (see tools/glossary.js for both)
   Texts: public domain, from Aozora Bunko (https://www.aozora.gr.jp/). JMdict: (c) EDRDG, CC BY-SA 4.0. */
const fs = require('fs'), path = require('path'), kuromoji = require('kuromoji');
const R = path.join(__dirname, '..') + '/', DIR = __dirname + '/media/';
const plain = s => s.replace(/\{([^|}]+)\|[^}]+\}/g, '$1');
const hira = s => (s || '').replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));

// fixes.json: `whole` = pieces of text to keep together that the tokenizer splits badly, `word` = dictionary forms whose
// first JMdict match is the wrong word here. Both are [reading, meaning].
const { whole: FIX, word: WORD, basic, phrases: PHRASES } = JSON.parse(fs.readFileSync(DIR + 'fixes.json', 'utf8'));
const BASIC = new Set(basic.split(' ')); // `basic` = words the grammar lessons teach: nothing to learn before reading

// ---------- Aozora format ----------
function parse(file) {
  const raw = fs.readFileSync(DIR + file, 'utf8').replace(/\r/g, '');
  const [top, ...end] = raw.split(/\n(?=底本：)/), body = top.split(/-{20,}\n/).pop().replace(/^(?!　)[^\n]*\n[^\n]*\n\n/, m => /^.{1,12}\n.{1,8}\n\n$/.test(m) && !/-{20,}/.test(top) ? '' : m);
  const paras = []; let block = false;
  for (let line of body.split('\n')) {
    if (/^［＃ここから/.test(line)) { block = true; continue; }
    if (/^［＃ここで字下げ終わり］/.test(line)) { block = false; continue; }
    if (/大見出し|地から/.test(line)) continue;
    const head = /中見出し/.test(line);
    line = line.replace(/※［＃「特のへん＋廴＋聿」[^］]*］/g, '犍').replace(/［＃[^］]*］/g, '');
    if (!line.trim()) continue;
    const ruby = line.replace(/｜([^《]+)《([^》]+)》/g, '{$1|$2}').replace(/([一-龯々〆ヶ犍]+)《([^》]+)》/g, '{$1|$2}').replace(/([ァ-ヶー]+)《([^》]+)》/g, '{$1|$2}');
    if (/[《》｜※]/.test(ruby)) throw new Error(file + ': ' + ruby);
    const text = ruby.replace(/^　+/, ''), prev = paras[paras.length - 1];
    if (block && prev && prev.k === 's' && prev.open && /^　/.test(line) && !/[。」]$/.test(prev.text)) { prev.text += text; continue; }
    if (!block && prev) prev.open = false;
    paras.push({ k: head ? 'h' : block ? 's' : 'p', text, open: block });
  }
  return { paras, src: (end.join('\n')).trim().split('\n').map(x => x.trim()).filter(Boolean) };
}
const sentences = t => t.match(/(?:\{[^}]*\}|[^。！？])+(?:[。！？]+[」』）]*(?:と(?=[、\s])、?)?|$)/g) || [t];

// ---------- dictionary ----------
const byK = new Map(), byR = new Map();
for (const line of fs.readFileSync(process.env.JMDICT, 'utf8').split('\n')) {
  if (!line) continue; const e = JSON.parse(line);
  e.k.forEach(k => { if (!byK.has(k)) byK.set(k, []); byK.get(k).push(e); });
  e.r.forEach(r => { if (!byR.has(r)) byR.set(r, []); byR.get(r).push(e); });
}
// pos (from the tokenizer) keeps みる "to see" from turning into みる "seaweed": verbs need a "to …" meaning, others don't
function look(lemma, hint, pos) {
  const kanji = /[一-龯々]/.test(lemma), c = (kanji ? byK.get(lemma) : byR.get(lemma) || byK.get(lemma)) || [];
  if (!c.length) return null;
  const verb = e => e.g[0][0].startsWith('to ');
  const score = e => e.p * 10 + (kanji && hint && e.r.some(r => r[0] === hint[0]) ? 25 : 0) + (kanji && hint && e.r.includes(hint) ? 10 : 0) + (!kanji && (e.uk || !e.k.length) ? 12 : 0) + (pos && (pos === '動詞') === verb(e) ? 40 : 0);
  const e = c.slice().sort((a, b) => score(b) - score(a))[0];
  if (!kanji && !e.p && !e.uk && e.k.length) return null; // a rare kanji word is never what a kana word means
  const r = kanji ? (hint && e.r.find(x => x === hint)) || (hint && e.r.find(x => x[0] === hint[0])) || e.r[0] : lemma, g = e.g[0].join('; ');
  return [r, g.length > 90 ? g.slice(0, 88).replace(/;[^;]*$/, '') : g, forms(e, lemma)];
}
// other spellings of a word, so knowing 言う counts for 云う, and 暖かい for あたたかい
const forms = (e, lemma) => [...new Set([...e.k, ...(e.uk ? e.r : [])])].filter(x => x !== lemma && !/[ァ-ヶ]/.test(x));
// a hand-written meaning still gets its spellings from the dictionary entry with the same reading
function formsOf(lemma, r) {
  const es = (byK.get(lemma) || []).filter(e => e.r.includes(r || lemma)), e = es.length ? es : (byR.get(lemma) || []).filter(e => e.p && e.uk);
  return e.length === 1 ? forms(e[0], lemma) : [];
}
const words = [], wIdx = new Map(), miss = new Map();
function key(lemma, hint, where, pos) {
  const id = lemma + '|' + (hint || '') + '|' + (pos === '動詞'); if (wIdx.has(id)) return wIdx.get(id);
  let hit = FIX[lemma] || WORD[lemma + (pos === '動詞' ? ':v' : '')] || WORD[lemma] || (/^[ぁ-んァ-ヶ]$/.test(lemma) ? null : look(lemma, hint, pos));
  const U = { え: 'う', け: 'く', げ: 'ぐ', せ: 'す', て: 'つ', ね: 'ぬ', べ: 'ぶ', め: 'む', れ: 'る' };
  if (!hit && /[えけげせてねべめれ]る$/.test(lemma)) { const h = look(lemma.slice(0, -2) + U[lemma.slice(-2, -1)], hint); if (h) hit = [h[0].slice(0, -1) + lemma.slice(-2), 'can ' + h[1].replace(/^to /, '').split(';')[0], [lemma.slice(0, -2) + U[lemma.slice(-2, -1)], ...h[2]]]; }
  if (!hit && /^[おご御]/.test(lemma)) hit = look(lemma.slice(1), null);
  if (!hit && /[とはに]$/.test(lemma)) hit = look(lemma.slice(0, -1), null);
  if (hit && !hit[1]) { wIdx.set(id, '-'); return '-'; } // listed as "nothing to look up"
  if (!hit) { miss.set(lemma, where); wIdx.set(id, '-'); return '-'; }
  const row = [lemma, hit[0] === lemma ? '' : hit[0], hit[1]], same = words.findIndex(x => x.slice(0, 3).join('|') === row.join('|'));
  if (same < 0) words.push([...row, BASIC.has(lemma) ? '*' : (hit[2] || formsOf(lemma, row[1])).join(' ')]);
  const n = same < 0 ? words.length - 1 : same; wIdx.set(id, n); return n;
}
const WHOLE = new RegExp('(' + Object.keys(FIX).filter(w => w.length > 1).sort((a, b) => b.length - a.length).join('|') + ')');

kuromoji.builder({ dicPath: path.dirname(require.resolve('kuromoji')) + '/../dict' }).build((err, tk) => {
  if (err) throw err;
  const code = jp => {
    const t = plain(jp), rAt = new Map(); let at = 0;
    jp.replace(/\{([^|}]+)\|([^}]+)\}|[\s\S]/g, (m, b, r) => { if (b) { rAt.set(at, r); at += b.length; } else at += m.length; return ''; });
    // tokens; words in the fixes list are cut out whole first
    const toks = []; let pos = 0;
    for (const part of t.split(WHOLE)) {
      if (!part) continue;
      if (FIX[part] && part.length > 1) { toks.push({ w: { surface_form: part, basic_form: part, pos: '名詞', pos_detail_1: '一般' }, s: pos, e: pos += part.length }); continue; }
      for (const w of tk.tokenize(part)) toks.push({ w, s: pos, e: pos += w.surface_form.length });
    }
    const units = [];
    for (const { w, s, e } of toks) {
      const p = w.pos, d = w.pos_detail_1, len = e - s, prev = units[units.length - 1];
      if (p === '記号') { units.push({ len, k: '-' }); continue; }
      if (p === '助詞' && !(prev && prev.content && d === '接続助詞' && /^[てで]$/.test(w.surface_form))) { units.push({ len, k: 'p' }); continue; }
      if ((p === '助動詞' || d === '非自立' || d === '接尾' || p === '助詞') && prev && prev.content) { prev.len += len; continue; }
      const lemma = w.basic_form && w.basic_form !== '*' ? w.basic_form : w.surface_form;
      if (!FIX[lemma] && (d === '固有名詞' || d === '数')) { units.push({ len, k: '-', content: true }); continue; }
      const own = rAt.get(s), hint = { 来る: 'くる', する: 'する' }[lemma] || (own ? own.slice(0, lemma === w.surface_form ? 99 : 1) : hira(w.reading).slice(0, lemma === w.surface_form ? 99 : 1));
      units.push({ len, k: key(lemma, hint, t, p), content: true });
    }
    if (units.reduce((n, u) => n + u.len, 0) !== t.length) throw new Error('lengths: ' + t);
    return units.map(u => u.len + '.' + u.k).join(' ');
  };
  const out = {}, need = {};
  for (const f of fs.readdirSync(DIR).filter(x => x.endsWith('.txt')).sort()) {
    const { paras, src } = parse(f), id = f.slice(0, -4);
    out[id] = { paras: paras.map(p => ({ k: p.k, s: sentences(p.text).map(s => [s, p.k === 'h' ? '' : code(s)]) })), src };
    const join = out[id].paras.map(p => p.s.map(x => plain(x[0])).join('')).join(''); if (join !== plain(paras.map(p => p.text).join(''))) throw new Error(id + ': text lost while splitting');
    const units = out[id].paras.flatMap(p => p.s).flatMap(x => x[1].split(' ')).filter(u => /\.\d+$/.test(u));
    need[id] = [...new Set(units.map(u => +u.split('.')[1]))];
    for (const [w, , ex] of PHRASES[id] || []) if (!plain(join).includes(ex)) throw new Error(id + ': no "' + ex + '" for ' + w);
    console.log(id, join.length + ' characters,', units.length + ' words to look up,', new Set(units.map(u => u.split('.')[1])).size, 'different');
  }
  fs.writeFileSync(R + 'data/media-texts.js', '/* Generated by tools/media_texts.js. Books: public domain, from Aozora Bunko. Word meanings: JMdict (c) EDRDG, CC BY-SA 4.0. */\nwindow.MEDIA_TEXTS = ' + JSON.stringify({ t: out }) + ';\n');
  fs.writeFileSync(R + 'data/media-words.js', '/* Generated by tools/media_texts.js: what to know before each book. w: [word, reading, meaning, other spellings (* = taught by grammar lessons)], t: its words in order, x: expressions no lesson teaches. JMdict (c) EDRDG, CC BY-SA 4.0. */\nwindow.MEDIA_WORDS = ' + JSON.stringify({ w: words, t: need, x: PHRASES }) + ';\n');
  console.log(words.length + ' words; not found: ' + [...miss].map(([w, s]) => w + ' (' + s.slice(0, 40) + ')').join('\n  '));
});
