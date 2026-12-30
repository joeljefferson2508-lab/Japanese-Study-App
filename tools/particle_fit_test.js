// Checks data/particle-fit.js: every listed sentence still exists in the lessons (an edited sentence has to be read again),
// and no "Which particle fits?" question can offer a second right choice that the lists rule out.
// Run: node tools/particle_fit_test.js
global.window = global; const R = __dirname + '/../';
for (const f of ['lessons', 'unit2a', 'unit2b', 'unit3a', 'unit3b', 'unit4a', 'unit4b', 'particle-fit']) require(R + 'data/' + f + '.js');
const plain = s => s.replace(/\{([^|}]+)\|[^}]+\}/g, '$1'), F = window.PARTICLE_FIT; let bad = 0; const fail = (...a) => { bad++; console.log(...a); };
const PAIRS = { wa_ga: 'はが', ni_de: 'にで', wo_ga: 'をが', ni_e: 'にへ', ni_wo: 'にを', to_ya: 'とや', mo_wa: 'もは' };
const seen = {}, left = {};
for (const l of LESSONS) for (const [jp] of l.ex.concat(l.read.lines)) for (const m of jp.matchAll(/\}([はがをにでへとやも])(?=\{|[ァ-ヴ]|、)/g)) {
  const s = plain(jp), i = plain(jp.slice(0, m.index + 1)).length; if (s[i] !== m[1]) fail('position', s, i);
  for (const t in PAIRS) if (PAIRS[t].includes(m[1])) { (seen[t] = seen[t] || new Set()).add(s.slice(0, i) + '[' + s[i] + ']' + s.slice(i + 1)); if (window.particleFair(t, s, i)) (left[t] = left[t] || new Set()).add(s + i); }
}
for (const lists of [F.only, F.both]) for (const t in lists) { if (new Set(lists[t]).size !== lists[t].length) fail('listed twice', t); for (const k of lists[t]) if (!seen[t].has(k)) fail('not in the lessons:', t, k); }
const meat = '肉は好きじゃない。'; if (window.particleFair('wa_ga', meat, 1)) fail('asked, but が works too:', meat);
for (const p of ['は', 'が', 'を', 'に', 'で', 'へ', 'と', 'も', 'の', 'から', 'まで', 'や']) { const n = (window.PARTICLE_NEAR[p] || '').split(' '); if (11 - n.length < 2) fail('too few wrong choices left for', p); }
// typed answers: another correct particle is right, a wrong one still isn't
require(R + 'js/kana.js'); require(R + 'js/grader.js');
for (const [a, m, want] of [
  ['にくがすきじゃない', '{肉|にく}は{好|す}きじゃない。', true], ['わたしはあめはすきじゃない', '{私|わたし}は{雨|あめ}が{好|す}きじゃない。', true],
  ['がっこうへいく', '{学校|がっこう}に{行|い}く。', true], ['がっこうにいきました', '{学校|がっこう}へ{行|い}きました。', true], ['みずをのみたいです', '{水|みず}が{飲|の}みたいです。', true],
  ['かんじをよめる', '{漢字|かんじ}が{読|よ}める。', true], ['ともだちとあった', '{友達|ともだち}に{会|あ}った。', true], ['せんせいからほんをもらった', '{先生|せんせい}に{本|ほん}をもらった。', true],
  ['おかねはない', 'お{金|かね}がない。', true], ['おかねはないから、かわない', 'お{金|かね}がないから、{買|か}わない。', false],
  ['ねこはすきだ', '{猫|ねこ}が{好|す}きだ。', false], ['だれはすき', '{誰|だれ}が{好|す}き？', false], ['わたしがわからない', '{私|わたし}は{分|わ}からない。', false], ['さいしょがぜんぜんわからなかった', '{最初|さいしょ}は{全然|ぜんぜん}{分|わ}からなかった。', false],
  ['さんじへねた', '{三時|さんじ}に{寝|ね}た。', false], ['えいがをみへいく', '{映画|えいが}を{見|み}に{行|い}く。', false], ['いっしょへいく', '{一緒|いっしょ}に{行|い}く。', false], ['さかなをすきだ', '{魚|さかな}が{好|す}きだ。', false],
  ['としょかんにべんきょうした', '{図書館|としょかん}で{勉強|べんきょう}した。', false], ['みずがつめたい', '{水|みず}は{冷|つめ}たい。', false], ['ねこがいもうとにねた', '{猫|ねこ}が{妹|いもうと}と{寝|ね}た。', false], ['ともだちとほんをあげた', '{友達|ともだち}に{本|ほん}をあげた。', false]
]) { const r = window.Grader.check(a, m, { also: window.particleAlso }); if (r.ok !== want) fail(want ? 'should accept:' : 'should reject:', a, m, r.kind); }
console.log(`${bad} problem${bad === 1 ? '' : 's'}. Questions left: ${Object.keys(PAIRS).map(t => t + ' ' + (left[t] || new Set()).size).join(', ')}.`);
process.exit(bad ? 1 : 0);
