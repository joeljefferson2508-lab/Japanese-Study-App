/* Builds data/drills.js, the question bank behind each lesson's practice, the lesson tests, the group tests and
   the grammar reviews, from the plain-text files in tools/drills/.
   Format:  @ lesson-id
            # Title | the rule, one or two sentences | numbers of the lesson's old quiz questions on this point
            sentence with [the tested part] | English | wrong / options / here
            # +                      (from here on: sentences that combine this lesson with earlier ones)
   [part~] can also be typed; [part~辞書形] shows the word to change. Two [parts] make a double blank; its wrong
   options are written a…b. Kanji get their readings from the lessons, so a word no lesson uses is reported.
   Files named more*.txt add sentences to points that exist already: "= 2" goes to the lesson's second point and "= +"
   to the combinations. Their lines are frames: each <a/b/c> stands for one of its parts, and the nth <…> of the
   Japanese goes with the nth of the English; <2:a/b/c> names its number. {eat} is "eat" or "eats" to suit the subject.
   Up to CAP sentences are made from a frame. Sentences of one frame share its number, so reviews can spread them out.
   It also checks every sentence only needs grammar taught by then, and that no wrong option equals the answer.
   Run: node tools/drills_build.js   then sentence_words.js, sentence_parts.js, kana_vocab.js and glossary.js */
const fs = require('fs'), vm = require('vm'), path = require('path');
const R = path.join(__dirname, '..') + '/', ctx = { window: {} }; ctx.window.window = ctx.window; vm.createContext(ctx);
for (const f of ['data/lessons', 'data/unit2a', 'data/unit2b', 'data/unit3a', 'data/unit3b', 'data/unit4a', 'data/unit4b', 'data/guides', 'data/stories', 'js/grammar']) vm.runInContext(fs.readFileSync(R + f + '.js', 'utf8'), ctx);
const { LESSONS: L, GUIDES, STORIES, Grammar } = ctx.window;
// readings: every {kanji|reading} in the app, with the kana after it, and the first lesson that has it
const K = /[一-龯々]/, dict = new Map(), first = new Map();
const learn = (s, i) => String(s).replace(/\{([^|}]+)\|([^}]+)\}([ぁ-んー]{0,3})/g, (_, b, r, t) => { const m = dict.get(b) || dict.set(b, new Map()).get(b), x = m.get(r) || m.set(r, { n: 0, t: new Map() }).get(r); x.n++; for (let k = 1; k <= t.length; k++) { const p = t.slice(0, k); x.t.set(p, (x.t.get(p) || 0) + 1); } if (!first.has(b) || first.get(b) > i) first.set(b, i); return ''; });
const walk = (o, i) => { if (typeof o === 'string') learn(o, i); else if (Array.isArray(o)) o.forEach(x => walk(x, i)); else if (o && typeof o === 'object') Object.values(o).forEach(x => walk(x, i)); };
L.forEach((l, i) => { walk(l, i); walk(GUIDES[l.id] || [], i); }); walk(STORIES, 99);
const FORCE = JSON.parse(fs.readFileSync(__dirname + '/drills/readings.json', 'utf8')); // [text, kanji, reading]: readings the lessons can't settle
const warn = [];
function mark(src, i, where) {
  let out = '', p = 0;
  while (p < src.length) {
    if (!K.test(src[p])) { out += src[p++]; continue; }
    let e = p; while (e < src.length && K.test(src[e])) e++;
    let q = p;
    while (q < e) {
      const f = FORCE.find(([ctxt, b]) => src.startsWith(b, q) && (() => { let k = src.indexOf(ctxt); while (k >= 0) { if (k <= q && k + ctxt.length >= q + b.length) return true; k = src.indexOf(ctxt, k + 1); } return false; })());
      if (f) { out += `{${f[1]}|${f[2]}}`; q += f[1].length; continue; }
      let n = e - q; while (n > 0 && !dict.has(src.slice(q, q + n))) n--;
      if (!n) { warn.push(`${where}: no reading for ${src[q]} in ${src}`); out += src[q++]; continue; }
      const b = src.slice(q, q + n), tail = (src.slice(q + n).match(/^[ぁ-んー]*/) || [''])[0].slice(0, 3);
      const c = [...dict.get(b)]; let best = null;
      if (c.length === 1) best = c[0][0];
      else { for (let k = tail.length; k > 0 && !best; k--) { const h = c.filter(([, x]) => x.t.has(tail.slice(0, k))); if (h.length === 1) best = h[0][0]; else if (h.length) { h.sort((a, z) => z[1].t.get(tail.slice(0, k)) - a[1].t.get(tail.slice(0, k))); best = h[0][0]; if (h[0][1].t.get(tail.slice(0, k)) < 4 * h[1][1].t.get(tail.slice(0, k))) AMB.add(`${b}${tail}: ${h.map(x => x[0]).join('/')} → ${best}`); } } if (!best) { c.sort((a, z) => z[1].n - a[1].n); best = c[0][0]; AMB.add(`${b}${tail}: ${c.map(x => x[0] + x[1].n).join('/')} → ${best}`); } }
      if (first.get(b) > i && where) LATE.add(`${where} ${b} (first in ${first.get(b) === 99 ? 'stories' : first.get(b) + 1})`);
      out += `{${b}|${best}}`; q += n;
    }
    p = e;
  }
  return out;
}
const CAP = 12;
function frame(line, at) {
  const slots = new Map(), cut = line.split(' | '); if (cut.length !== 3) { warn.push(at + ' missing a field: ' + line); return []; }
  const parts = cut.map(f => { let n = 0; return f.replace(/<(?:(\d+):)?([^<>]+)>/g, (_, k, body) => { k = k ? +k : ++n; if (k > n) n = k; const v = body.split('/'), len = slots.get(k); if (len && len !== v.length) warn.push(`${at} <${k}> has ${v.length} parts, not ${len}`); slots.set(k, v.length); return `\u0001${k}\u0002${v.join('\u0003')}\u0001`; }); });
  const ks = [...slots.keys()].sort((a, b) => a - b), total = ks.reduce((a, k) => a * slots.get(k), 1), out = [], used = new Set();
  // walk the combinations so that every slot keeps changing
  for (let n = 0; out.length < Math.min(CAP, total) && n < total * 20; n++) {
    const ix = {}; let carry = n; ks.forEach((k, j) => { const len = slots.get(k); ix[k] = (n + (j ? Math.floor(carry / slots.get(ks[j - 1])) : 0)) % len; if (j) carry = Math.floor(carry / slots.get(ks[j - 1])); });
    const id = ks.map(k => ix[k]).join(); if (used.has(id)) continue; used.add(id);
    const [jp, en, bad] = parts.map(f => f.replace(/\u0001(\d+)\u0002([^\u0001]*)\u0001/g, (_, k, v) => v.split('\u0003')[ix[k]]));
    const many = /^(?:[A-Z][a-z]+ )?(?:I|We|They|You|The \w+s|\(I\)|\(They\)) /.test(en), es = v => ({ have: 'has', do: 'does', "don't": "doesn't", go: 'goes', am: 'is', are: 'is', want: 'wants', study: 'studies', watch: 'watches' }[v] || v + 's');
    out.push([jp, en.replace(/\{([^}]+)\}/g, (_, v) => many ? v : es(v)), bad].join(' | '));
  }
  return out;
}
const AMB = new Set(), LATE = new Set(), OUT = {}, have = new Set(); let count = 0, frames = 0;
for (const file of fs.readdirSync(__dirname + '/drills').filter(f => f.endsWith('.txt')).sort((a, b) => a.startsWith('more') - b.startsWith('more') || a.localeCompare(b))) {
  const more = file.startsWith('more'); let l = null, i = -1, pt = -1;
  fs.readFileSync(__dirname + '/drills/' + file, 'utf8').split('\n').flatMap((raw, ln) => { const line = raw.trim(), at = `${file}:${ln + 1}`; if (!line) return []; if (!more || /^[@#=]/.test(line)) return [[line, at, null]]; frames++; const f = frames; return frame(line, at).map(x => [x, at, f]); }).forEach(([line, at, fr]) => {
    if (line[0] === '@') { const id = line.slice(1).trim(); i = L.findIndex(x => x.id === id); if (i < 0) return warn.push(at + ' unknown lesson ' + id); l = more ? OUT[id] : OUT[id] = { p: [], e: [] }; pt = -1; return; }
    if (more && line[0] === '=') { const k = line.slice(1).trim(); pt = k === '+' ? -1 : +k - 1; if (pt >= 0 && !l.p[pt]) warn.push(at + ' no point ' + k); return; }
    if (line === '# +') { pt = -1; return; }
    if (line[0] === '#') { const [t, r, q] = line.slice(1).split('|').map(x => x.trim()); l.p.push([mark(t, i, ''), mark(r, i, ''), (q || '').split(',').filter(Boolean).map(Number)]); pt = l.p.length - 1; for (const k of l.p[pt][2]) if (!L[i].quiz[k]) warn.push(at + ' no quiz question ' + k); return; }
    const [jp, en, bad] = line.split(' | ').map(x => x.trim());
    if (!bad) return warn.push(at + ' missing a field: ' + line);
    const blanks = [...jp.matchAll(/\[([^\]~]+)(~[^\]]*)?\]/g)], ans = blanks.map(m => m[1]).join('…'), wrong = bad.split(' / ').map(x => x.trim());
    if (!blanks.length) return warn.push(at + ' no blank');
    if (wrong.includes(ans)) warn.push(at + ' wrong option equals the answer: ' + ans);
    if (new Set(wrong).size !== wrong.length || wrong.length !== 3) warn.push(at + ' needs 3 different wrong options: ' + bad);
    if (wrong.some(w => w.split('…').length !== blanks.length)) warn.push(at + ' blanks do not match: ' + bad);
    const clean = jp.replace(/\[([^\]~]+)(~[^\]]*)?\]/g, '$1');
    if (have.has(i + clean + ans)) return; have.add(i + clean + ans);
    for (const n of Grammar.needs(clean)) if (L.findIndex(x => x.id === n.id) > i) warn.push(`${at} needs ${n.label}: ${clean}`);
    // mark the clean sentence, then put the brackets back at the same plain-text positions
    const m = mark(clean, i, at), spans = []; let pos = 0, rest = jp; { let p = 0; for (const b of blanks) { const s = b.index - p; spans.push([s, s + b[1].length]); p += b[0].length - b[1].length; } }
    let o = '', k = 0; const open = new Set(spans.map(s => s[0])), close = new Set(spans.map(s => s[1]));
    m.replace(/\{([^|}]+)\|[^}]+\}|[\s\S]/g, (u, b) => { const len = b ? b.length : 1; if (close.has(k)) o += ']'; if (open.has(k)) o += '['; for (let z = 1; z < len; z++) if (open.has(k + z) || close.has(k + z)) warn.push(at + ' bracket inside a kanji word: ' + clean); o += u; k += len; return ''; }); if (close.has(k)) o += ']';
    const typed = blanks.length === 1 && blanks[0][2] ? mark(blanks[0][2].slice(1), i, at) : null;
    const e = [o, en, wrong.map(w => mark(w, i, '')), pt]; if (typed !== null || fr) e.push(typed); if (fr) e.push(fr);
    l.e.push(e); count++;
  });
}
for (const l of L) if (!OUT[l.id]) warn.push('no drills for ' + l.id);
if (process.argv.includes('-v')) { console.log([...AMB].join('\n')); console.log('--- words from later lessons (they will be taught as New words)'); console.log([...LATE].join('\n')); }
if (warn.length) { console.error(warn.join('\n')); process.exitCode = 1; }
fs.writeFileSync(R + 'data/drills.js', '/* Generated by tools/drills_build.js from tools/drills/*.txt. For each lesson: p = its grammar points [title, rule, quiz question numbers],\n   e = questions [sentence with [tested part], English, wrong options, point (-1 = combines earlier grammar), hint if it can be typed (else null), frame number]. */\nwindow.DRILLS = ' + JSON.stringify(OUT).replace(/\},"/g, '},\n"') + ';\n');
console.log(count + ' questions, ' + Object.keys(OUT).length + ' lessons, ' + LATE.size + ' later words');
