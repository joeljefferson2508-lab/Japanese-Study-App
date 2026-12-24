// Checks the sentences made from the learner's words (js/mywords.js, data/frames.js) for learners who know few, some and
// all of the words: only known words, right grammar for the lesson, no wrong option that is also right, sentence parts
// that add up, and new and burned words coming up more than the ones in between. Run: node tools/mywords_test.js
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
global.window = global;
for (const f of ['data/lessons', 'data/unit2a', 'data/unit2b', 'data/unit3a', 'data/unit3b', 'data/unit4a', 'data/unit4b', 'data/frames', 'js/grammar', 'js/conj', 'js/mywords']) (0, eval)(fs.readFileSync(path.join(R, f + '.js'), 'utf8'));
const L = window.LESSONS, plain = s => s.replace(/\{([^|}]+)\|[^}]+\}/g, '$1'), unmark = s => s.replace(/[[\]]/g, '');
let bad = 0, n = 0, unfit = 0; const err = (m, x) => { if (bad++ < 30) console.log(m + ': ' + plain(x.src) + ' | ' + x.en + ' | ' + x.bad.map(plain).join(' / ')); };
const fixed = new Set(MyWords.frames.flatMap(f => f.w.map(w => w[0]))), words = [...MyWords.allWords().keys()], shuffled = words.slice().sort(() => Math.random() - 0.5);
for (const size of [60, 200, words.length]) {
  const know = new Set([...fixed, ...shuffled.slice(0, size)]), seen = new Set(); let made = 0;
  for (let run = 0; run < 6; run++) for (const x of MyWords.make({ known: w => know.has(w), per: 6 })) {
    n++; made++; seen.add(x.f.l + x.f.p);
    const i = L.findIndex(l => l.id === x.f.l), allowed = new Set(L.slice(0, i + 1).map(l => l.id)), jp = unmark(x.src), ans = [...x.src.matchAll(/\[([^\]]+)\]/g)].map(m => plain(m[1])).join('…');
    if (x.words.some(([w]) => !know.has(w))) err('unknown word', x);
    if (!Grammar.fits(jp, allowed)) unfit++; // the app leaves these out
    if (/undefined|null|<|>|\*|  /.test(x.src + x.en + x.bad.join())) err('unfilled', x);
    if (!/[.?!)"]$/.test(x.en) || !/^[("]?[A-Z(]/.test(x.en)) err('English', x);
    if (x.bad.some(b => plain(b) === ans) || new Set(x.bad.map(plain)).size !== x.bad.length || x.bad.length < 2) err('options', x);
    for (const b of x.bad) { let k = 0; const ps = plain(b).split('…'), s = plain(x.src).replace(/\[[^\]]+\]/g, () => ps[k++] || ''); if (x.alts.some(a => plain(a) === s)) err('wrong option is right', x); }
    if (x.parts) { const len = [...x.parts.matchAll(/(\d+)[a-zA-Z]/g)].reduce((a, m) => a + +m[1], 0); if (len !== plain(jp).length) err('parts ' + x.parts, x); }
  }
  console.log(`${size} words: ${Math.round(made / 6)} sentences at a time, on ${seen.size} grammar points`);
}
if (unfit > n * 0.02) { bad++; console.log(`${unfit} of ${n} use grammar the checker doesn't expect`); }
// how often each kind of word comes up: new (3 days), middle (60 days), old (400 days, burned)
const kind = new Map(words.map((w, i) => [w, i % 3])), spec = [{ days: 3, stage: 2 }, { days: 60, stage: 6 }, { days: 400, stage: 9 }], use = [0, 0, 0], last = new Map();
for (let d = 0; d < 12; d++) {
  const made = MyWords.make({ known: () => true, per: 2, want: w => MyWords.need({ ...(spec[kind.get(w)] || spec[1]), idle: last.has(w) ? d - last.get(w) : null }) });
  for (const x of made.slice(0, 80)) for (const [w] of x.words) if (kind.has(w) && !x.f.w.some(f => f[0] === w)) { use[kind.get(w)]++; last.set(w, d); }
}
console.log(`used: new ${use[0]}, in between ${use[1]}, long known ${use[2]}; ${Math.round(last.size / words.length * 100)}% of all words within 12 rounds`);
if (!(use[0] > use[1] * 1.2 && use[2] > use[1] * 1.05)) { bad++; console.log('new and long-known words should come up more'); }
console.log(`${n} sentences checked, ${bad} problems.`); process.exit(bad ? 1 : 0);
