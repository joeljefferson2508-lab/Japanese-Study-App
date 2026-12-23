// Checks the drills in js/extra-drills.js: number and counter readings, dictation marking, and that every sentence and
// kanji entry in data/extra-drills.js is usable. Run: node tools/extra_drills_test.js
global.window = global; const R = __dirname + '/../';
for (const f of ['data/lessons', 'data/unit2a', 'data/unit2b', 'data/unit3a', 'data/unit3b', 'data/unit4a', 'data/unit4b', 'data/drills', 'js/grammar', 'js/conj', 'data/extra-drills', 'js/extra-drills']) require(R + f + '.js');
const X = window.XDrills, D = window.XDATA, L = window.LESSONS; let bad = 0, n = 0;
const is = (what, got, want) => { n++; if (JSON.stringify(got) !== JSON.stringify(want)) { bad++; console.log(what, 'gave', JSON.stringify(got), 'not', JSON.stringify(want)); } };
for (const [v, r] of [[7, 'なな'], [14, 'じゅうよん'], [300, 'さんびゃく'], [365, 'さんびゃくろくじゅうご'], [1000, 'せん'], [3600, 'さんぜんろっぴゃく'], [8888, 'はっせんはっぴゃくはちじゅうはち'], [10000, 'いちまん'], [250000, 'にじゅうごまん'], [10000000, 'いっせんまん'], [11500, 'いちまんせんごひゃく']]) is(v, X.readNum(v)[0], r);
for (const [id, v, r] of [['hon', 1, 'いっぽん'], ['hon', 13, 'じゅうさんぼん'], ['hon', 20, 'にじゅっぽん'], ['nin', 2, 'ふたり'], ['nin', 12, 'じゅうににん'], ['nin', 14, 'じゅうよにん'], ['sai', 20, 'はたち'], ['sai', 18, 'じゅうはっさい'], ['fl', 3, 'さんがい'], ['fun', 45, 'よんじゅうごふん'], ['ji', 12, 'じゅうにじ'], ['gatsu', 11, 'じゅういちがつ'], ['gatsu', 4, 'しがつ']]) is(id + v, X.readCount(id, v)[0], r);
is('4/20', X.readDate(4, 20)[0], 'しがつはつか'); is('7:30', X.readTime(7, 30)[0], 'しちじはん'); is('4:10', X.readTime(4, 10)[0], 'よじじゅっぷん');
const d = (jp, t, want) => { const parts = []; const pl = X.plain(jp); [...pl].forEach((c, i) => { if ('はがをにで'.includes(c)) parts.push({ s: i, e: i + 1, tag: 'p' }); }); const r = X.dictate(jp, t, parts); is(jp + ' / ' + t, [r.ok, r.miss.map(([s, e]) => pl.slice(s, e)).join('|'), r.particles.filter(p => !p.hit).map(p => p.want + '<' + p.got).join()], want); };
d('{私|わたし}は{本|ほん}を{買|か}った。', 'わたしはほんをかった', [true, '', '']);
d('{私|わたし}は{本|ほん}を{買|か}った。', '私は本を買った。', [true, '', '']);
d('{私|わたし}は{本|ほん}を{買|か}った。', 'わたしわほんをかった', [false, 'は', 'は<わ']);
d('{私|わたし}は{本|ほん}を{買|か}った。', 'わたしはほんかった', [false, 'を', 'を<']);
d('コーヒーが{好|す}きだ。', 'こおひいがすきだ', [true, '', '']); d('コーヒーが{好|す}きだ。', 'コーヒーがすき', [false, 'だ', '']);
d('{公園|こうえん}で{遊|あそ}ぶ。', 'こうえんにあそぶ', [false, 'で', 'で<に']);
for (const s in D.sets) for (let t = 0; t < 40; t++) for (const x of X.countItems(s, {}, 10)) { n++; if (!x.show || !x.ok.length || x.ok.some(r => !/^[ぁ-んー]+$/.test(r)) || !x.parts.length || !x.parts.every(p => p.r.some(r => x.ok.some(o => o.includes(r))))) { bad++; console.log('counter item', s, JSON.stringify(x)); } }
for (const s of ['base', 'h', 'k', 's']) for (const x of X.whichItems(s, {}, 10)) { n++; if (new Set(x.o.map(id => D.counters[id][0])).size !== 4) { bad++; console.log('which', x); } }
const at = id => L.findIndex(l => l.id === id), pairs = {};
for (const tag in X.PAIRS) { const it = X.pairItems(tag, () => true, () => true); pairs[tag] = it.length; for (const x of it) { n++; const p = X.particleOf(x.src); if (!X.PAIRS[tag].includes(p) || /undefined/.test(x.jp + x.en + x.why)) { bad++; console.log('pair', tag, x.jp, x.en); } if (x.rule !== 'bank') for (const g of Grammar.needs(x.jp)) if (at(g.id) > at(x.lid)) { bad++; console.log('uses later grammar', g.id, x.jp); } } }
for (const g of D.kanji) for (const m of g.slice(1)) { n++; if (m.length !== 4 || !m[2].includes(m[0])) { bad++; console.log('kanji', m); } }
const forms = X.formsFor(() => true); for (const f of forms) for (const w of Conj.WORDS.filter(w => (w[1] === 'a') === f.isA)) { n++; const st = X.stepsOf(w, f.ops), r = Conj.build(w[0], w[1], f.ops); if (!r || st[st.length - 1] !== r.s) { bad++; console.log('steps', w[0], f.ops, st); } }
console.log(`${n} checks, ${bad} problem${bad === 1 ? '' : 's'}. Particle questions: ${JSON.stringify(pairs)}. Forms: ${forms.length}.`);
process.exit(bad ? 1 : 0);
