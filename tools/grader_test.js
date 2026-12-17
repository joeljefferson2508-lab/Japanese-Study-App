// Checks the built-in answer checker (js/grader.js) against every lesson example:
// each sentence must accept its own kana and kanji spelling, must reject another lesson sentence,
// and a set of hand-picked answers must get the expected verdict. Run: node tools/grader_test.js
global.window = global; const R = __dirname + '/../';
require(R + 'js/kana.js'); require(R + 'js/grader.js'); require(R + 'data/lessons.js');
for (const f of ['unit2a', 'unit2b', 'unit3a', 'unit3b', 'unit4a', 'unit4b']) require(R + 'data/' + f + '.js');
require(R + 'data/sentparts.js');
const G = window.Grader, L = window.LESSONS;
const plain = s => s.replace(/\{([^|}]+)\|[^}]+\}/g, '$1'), kana = s => s.replace(/\{([^|}]+)\|([^}]+)\}/g, '$2');
const parts = jp => { const code = window.SENT_PARTS[plain(jp)]; if (!code) return null; const out = []; let i = 0; code.replace(/(\d+)([a-zA-Z])/g, (_, n, g) => { out.push({ s: i, e: i + +n, tag: g.toLowerCase() }); i += +n; return ''; }); return out; };
let bad = 0;
const ex = L.flatMap(l => l.ex.map(e => e[0]));
ex.forEach((jp, k) => {
  for (const a of [kana(jp), plain(jp)]) if (!G.check(a, jp, { parts: parts(jp) }).ok) { bad++; console.log('rejects itself:', jp, a); }
  const other = ex[(k * 7 + 3) % ex.length]; if (plain(other) !== plain(jp) && G.check(kana(other), jp, { parts: parts(jp) }).ok) { bad++; console.log('accepts another sentence:', jp, other); }
});
const cases = [
  ['がくせいです', '{学生|がくせい}だ。', true], ['すしをたべます', '{寿司|すし}を{食|た}べる。', true], ['ほんをよみました', '{本|ほん}を{読|よ}んだ。', true],
  ['としょかんでともだちとべんきょうしました', '{友達|ともだち}と{図書館|としょかん}で{勉強|べんきょう}した。', true], ['がっこおにいきました', '{学校|がっこう}に{行|い}きました。', true],
  ['たかくありません', '{高|たか}くない。', true], ['がくせい?', '{学生|がくせい}ですか。', true], ['あしたきます', '{明日|あした}{来|く}る。', true],
  ['すしをたべる', '{寿司|すし}を{食|た}べた。', false], ['すしがたべる', '{寿司|すし}を{食|た}べる。', false], ['にほんごをはなします', '{日本語|にほんご}を{話|はな}さない。', false],
  ['がくせいです', '{学生|がくせい}ですか。', false], ['ねこはすきです', '{猫|ねこ}が{好|す}きだ。', false], ['あなたはがくせいです', '{私|わたし}は{学生|がくせい}です。', false]
];
for (const [a, m, want] of cases) { const r = G.check(a, m); if (r.ok !== want) { bad++; console.log(want ? 'should accept:' : 'should reject:', a, m, r.kind); } }
console.log(`${ex.length} lesson sentences and ${cases.length} hand-picked answers checked, ${bad} problem${bad === 1 ? '' : 's'}.`);
process.exit(bad ? 1 : 0);
