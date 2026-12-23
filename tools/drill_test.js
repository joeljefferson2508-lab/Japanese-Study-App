// Checks the grammar question bank: hand-picked word forms from js/conj.js, and for every lesson that its form
// questions never list a wrong option that is also right. Sentence questions are checked by tools/drills_build.js.
// Run: node tools/drill_test.js
global.window = global; const R = __dirname + '/../';
require(R + 'js/grammar.js');
for (const f of ['lessons', 'unit2a', 'unit2b', 'unit3a', 'unit3b', 'unit4a', 'unit4b', 'drills']) require(R + 'data/' + f + '.js');
require(R + 'js/conj.js');
const C = window.Conj, L = window.LESSONS, plain = s => s.replace(/\{([^|}]+)\|[^}]+\}/g, '$1');
let bad = 0; const fail = (...a) => { bad++; console.log(...a); };
const W = w => C.WORDS.find(x => plain(x[0]) === w);
const cases = [['食べる', ['tai', 'neg', 'past'], '食べたくなかった'], ['書く', ['neg'], '書かない'], ['行く', ['past'], '行った'], ['買う', ['neg'], '買わない'], ['する', ['pol', 'past'], 'しました'],
  ['来る', ['neg'], '来ない'], ['ある', ['neg'], 'ない'], ['読む', ['pot', 'neg'], '読めない'], ['飲む', ['past'], '飲んだ'], ['話す', ['past'], '話した'], ['泳ぐ', ['past'], '泳いだ'], ['いい', ['neg'], 'よくない'], ['高い', ['neg', 'past'], '高くなかった']];
let ran = 0;
for (const [w, ops, want] of cases) { const x = W(w); if (!x) continue; ran++; const r = C.build(x[0], x[1], ops); if (!r || plain(r.s) !== want) fail('form', w, ops.join('+'), r && plain(r.s), 'want', want); }
let n = 0, none = [];
L.forEach((l, i) => {
  const o = { typed: false, known: () => true, taught: id => L.findIndex(x => x.id === id) <= i };
  const jobs = window.DRILLS[l.id].p.map((_, p) => () => C.point(l.id, p, o)).concat(() => C.mix(l.id, o));
  jobs.forEach(f => { for (let k = 0; k < 40; k++) { const c = f(); if (!c) break; n++;
    const ok = c.ok.map(plain), wr = c.wrong.map(plain);
    if (wr.length !== 3 || new Set(c.wrong).size !== 3 || c.wrong.some(x => c.ok.includes(x))) fail('options', l.id, c.form, plain(c.ans), wr.join('/'));
    if (!ok.includes(plain(c.ans))) fail('answer not accepted', l.id, plain(c.ans)); } });
});
console.log(`${ran} hand-picked forms and ${n} form questions checked, ${bad} problem${bad === 1 ? '' : 's'}.`);
process.exit(bad ? 1 : 0);
