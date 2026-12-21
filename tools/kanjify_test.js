// Checks js/kanjify.js (typed kana answers shown in kanji). Every lesson example typed in kana must come back with the
// model's kanji, and hand-picked answers must convert as expected. Run: node tools/kanjify_test.js
global.window = global; const R = __dirname + '/../';
require(R + 'js/kanjify.js'); require(R + 'data/glossary.js'); require(R + 'data/lessons.js');
for (const f of ['unit2a', 'unit2b', 'unit3a', 'unit3b', 'unit4a', 'unit4b']) require(R + 'data/' + f + '.js');
const K = window.Kanjify, L = window.LESSONS, words = window.GLOSS.w.filter(x => x[1]).map(x => [x[0], x[1]]);
const plain = s => s.replace(/\{([^|}]+)\|[^}]+\}/g, '$1'), kana = s => s.replace(/\{([^|}]+)\|([^}]+)\}/g, '$2');
const P = /[\s。、．，,.!！?？「」『』…]/g;
let bad = 0;
const ex = L.flatMap(l => l.ex.map(e => e[0]));
for (const jp of ex) {
  const typed = kana(jp).replace(P, ''), got = plain(K.convert(typed, { models: [jp], words }));
  if (got !== plain(jp).replace(P, '')) { bad++; console.log('model not followed:', plain(jp), '→', got); }
}
const cases = [
  // [typed, model, expected (plain)]
  ['ねこがすきだ', '{犬|いぬ}が{好|す}きだ。', '猫が好きだ'],          // a different word than the model: still in kanji
  ['ほんがよみたい', '{本|ほん}を{読|よ}みたい。', '本が読みたい'],      // a swapped particle stays as typed
  ['すしをたべる', '{寿司|すし}を{食|た}べた。', '寿司を食べる'],
  ['はしをわたった', '', 'はしをわたった'],                            // a verb stem (走る) is not read into はしを
  ['にほんごをべんきょうしている', '{英語|えいご}を{勉強|べんきょう}している。', '日本語を勉強している'],
  ['たなかさんはがくせいだ', '{田中|たなか}さんは{先生|せんせい}だ。', '田中さんは学生だ'],
  ['ひとはしらない', 'そんな{人|ひと}は{知|し}らない。', '人は知らない'],   // not 走らない
  ['ことがある', '', 'ことがある'],                                   // grammar words stay in kana
];
for (const [a, m, want] of cases) { const got = plain(K.convert(a, { models: m ? [m] : [], words })); if (got !== want) { bad++; console.log('expected', want, 'got', got, 'for', a); } }
console.log(`${ex.length} lesson sentences and ${cases.length} hand-picked answers checked, ${bad} problem${bad === 1 ? '' : 's'}.`);
process.exit(bad ? 1 : 0);
