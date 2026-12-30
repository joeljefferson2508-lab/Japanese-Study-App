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
console.log(`${bad} problem${bad === 1 ? '' : 's'}. Questions left: ${Object.keys(PAIRS).map(t => t + ' ' + (left[t] || new Set()).size).join(', ')}.`);
process.exit(bad ? 1 : 0);
