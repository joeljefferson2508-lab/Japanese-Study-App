// Verb and adjective forms, built by rule. Makes "put this word in this form" questions from words the lessons have
// used, alone (食べる → past) or stacked with other forms already learned (食べる → want to, negative, past).
// Wrong options are the mistakes people make: the wrong verb group, a step left out, or a step too many.
// Test: node tools/drill_test.js
(function () {
  // [word, group (1 = る-verb, 5 = う-verb, s = する, k = 来る), English, takes を?]
  const VERBS = [
    ['{食|た}べる', '1', 'to eat', 1], ['{見|み}る', '1', 'to see, to watch', 1], ['{寝|ね}る', '1', 'to sleep'], ['{起|お}きる', '1', 'to get up'], ['{開|あ}ける', '1', 'to open', 1], ['{閉|し}める', '1', 'to close', 1],
    ['{教|おし}える', '1', 'to teach', 1], ['{忘|わす}れる', '1', 'to forget', 1], ['{出|で}る', '1', 'to leave, to go out'], ['{入|い}れる', '1', 'to put in', 1], ['{調|しら}べる', '1', 'to look up', 1],
    ['{行|い}く', '5', 'to go'], ['{帰|かえ}る', '5', 'to go home'], ['{待|ま}つ', '5', 'to wait', 1], ['{遊|あそ}ぶ', '5', 'to play'], ['{話|はな}す', '5', 'to talk', 1], ['{休|やす}む', '5', 'to rest'], ['{飲|の}む', '5', 'to drink', 1],
    ['{読|よ}む', '5', 'to read', 1], ['{買|か}う', '5', 'to buy', 1], ['{会|あ}う', '5', 'to meet'], ['{歩|ある}く', '5', 'to walk'], ['{書|か}く', '5', 'to write', 1], ['{聞|き}く', '5', 'to listen, to ask', 1], ['{働|はたら}く', '5', 'to work'],
    ['{泳|およ}ぐ', '5', 'to swim'], ['{作|つく}る', '5', 'to make', 1], ['{使|つか}う', '5', 'to use', 1], ['{持|も}つ', '5', 'to hold', 1], ['{撮|と}る', '5', 'to take (a photo)', 1], ['{洗|あら}う', '5', 'to wash', 1], ['{走|はし}る', '5', 'to run'],
    ['{勉強|べんきょう}する', 's', 'to study', 1], ['{掃除|そうじ}する', 's', 'to clean', 1], ['{来|く}る', 'k', 'to come']
  ];
  const ADJS = [['{高|たか}い', 'high, expensive'], ['{暑|あつ}い', 'hot (weather)'], ['{面白|おもしろ}い', 'interesting, funny'], ['{安|やす}い', 'cheap'], ['{大|おお}きい', 'big'], ['{楽|たの}しい', 'fun'], ['{難|むずか}しい', 'difficult'], ['{寒|さむ}い', 'cold (weather)'], ['{忙|いそが}しい', 'busy']];
  const ROW = { う: 'わいえお', く: 'かきけこ', ぐ: 'がぎげご', す: 'さしせそ', つ: 'たちてと', ぬ: 'なにねの', ぶ: 'ばびべぼ', む: 'まみめも', る: 'らりれろ' };
  const TE = { う: 'って', つ: 'って', る: 'って', む: 'んで', ぶ: 'んで', ぬ: 'んで', く: 'いて', ぐ: 'いで', す: 'して' };
  const cut = (s, n) => s.slice(0, s.length - n);
  // the bases every form hangs on
  function bases(w) {
    const s = w.s;
    if (w.g === '1') { const b = cut(s, 1); return { a: b, i: b, e: b + 'れ', te: b + 'て', vol: b + 'よう', pot: b + 'られる', rec: b + 'られる', cau: b + 'させる', imp: b + 'ろ', cp: b + 'させられる' }; }
    if (w.g === 's') { const b = cut(s, 2); return { a: b + 'し', i: b + 'し', e: b + 'すれ', te: b + 'して', vol: b + 'しよう', pot: b + 'できる', rec: b + 'される', cau: b + 'させる', imp: b + 'しろ', cp: b + 'させられる', zu: b + 'せ' }; }
    if (w.g === 'k') { const ko = '{来|こ}', ki = '{来|き}'; return { a: ko, i: ki, e: '{来|く}れ', te: ki + 'て', vol: ko + 'よう', pot: ko + 'られる', rec: ko + 'られる', cau: ko + 'させる', imp: ko + 'い', cp: ko + 'させられる' }; }
    const u = s.slice(-1), b = cut(s, 1), [a, i, e, o] = ROW[u];
    const te = /\{行\|い\}$/.test(b) ? b + 'って' : b + TE[u];
    return { a: b + a, i: b + i, e: b + e, te, vol: b + o + 'う', pot: b + e + 'る', rec: b + a + 'れる', cau: b + a + 'せる', imp: b + e, cp: u === 'す' ? b + a + 'せられる' : b + a + 'される' };
  }
  const v = (s, g) => ({ s, k: 'v', g }), adj = s => ({ s, k: 'a' }), fin = (s, alt) => ({ s, k: 'f', alt }), ta = te => te.replace(/て$/, 'た').replace(/で$/, 'だ');
  const onV = f => w => w.k === 'v' ? f(bases(w), w) : null, both = (f, h) => w => w.k === 'v' ? f(bases(w), w) : w.k === 'a' ? h(cut(w.s, 1), w) : null;
  // id: [lesson that teaches it, what to call it, how to build it]
  const OPS = {
    neg: ['negative-verbs', 'negative', w => w.k === 'm' ? { s: w.s + 'せん', k: 'mn' } : both(b => adj(b.a + 'ない'), b => adj(b + 'くない'))(w)],
    past: ['past-tense', 'past', w => w.k === 'm' ? fin(w.s + 'した') : w.k === 'mn' ? fin(w.s + 'でした') : both(b => ({ s: ta(b.te), k: 'p' }), b => ({ s: b + 'かった', k: 'p' }))(w)],
    pol: ['polite-form', 'polite', w => w.k === 'v' ? { s: bases(w).i + 'ま', k: 'm' } : w.k === 'a' || (w.k === 'p' && /かった$/.test(w.s)) ? fin(w.s + 'です', /ない$/.test(w.s) ? [cut(w.s, 2) + 'ありません'] : /なかった$/.test(w.s) ? [cut(w.s, 4) + 'ありませんでした'] : []) : null],
    te: ['te-form', 'て-form', w => w.k === 'a' && /ない$/.test(w.s) ? fin(cut(w.s, 1) + 'くて') : both(b => fin(b.te), b => fin(b + 'くて'))(w)],
    iru: ['te-iru', 'ている (ongoing)', onV(b => v(b.te + 'いる', '1'))],
    shimau: ['te-iru', 'てしまう (all done, or oops)', onV(b => v(b.te + 'しまう', '5'))],
    pot: ['potential', 'can do', onV(b => v(b.pot, '1'))],
    naru: ['naru-suru', 'なる (become)', w => w.k === 'a' ? v(cut(w.s, 1) + 'くなる', '5') : null],
    younaru: ['naru-suru', 'ようになる (come to)', w => w.k === 'v' ? v(w.s + 'ようになる', '5') : null],
    ba: ['conditionals', 'if (ば)', both(b => fin(b.e + 'ば'), b => fin(b + 'ければ'))],
    tara: ['conditionals', 'if / when (たら)', both(b => fin(ta(b.te) + 'ら'), b => fin(b + 'かったら'))],
    must: ['must-may', 'have to', onV(b => fin(b.a + 'なければならない', ['なければいけない', 'なければだめ', 'なければだめだ', 'なければなりません', 'なければいけません', 'なくてはならない', 'なくてはいけない', 'なくてはいけません', 'ないといけない', 'ないとだめ', 'なきゃ', 'なくちゃ', 'なきゃいけない', 'なきゃならない', 'なくちゃいけない'].map(x => b.a + x)))],
    may: ['must-may', 'may (it\'s OK to)', onV(b => fin(b.te + 'もいい', [b.te + 'もいいです', b.te + 'もかまわない']))],
    mustnt: ['must-may', 'must not', onV(b => fin(b.te + 'はいけない', [b.te + 'はいけません', b.te + 'はだめ', b.te + 'はだめだ', b.te.replace(/て$/, 'ちゃだめ').replace(/で$/, 'じゃだめ'), b.te.replace(/て$/, 'ちゃいけない').replace(/で$/, 'じゃいけない')]))],
    neednt: ['must-may', 'don\'t have to', onV(b => fin(b.a + 'なくてもいい', [b.a + 'なくてもいいです', b.a + 'なくてもかまわない', b.a + 'なくて{大丈夫|だいじょうぶ}']))],
    tai: ['desire-volitional', 'want to', onV(b => adj(b.i + 'たい'))],
    vol: ['desire-volitional', 'let\'s (よう)', onV(b => fin(b.vol, [b.i + 'ましょう']))],
    miru: ['trying', 'てみる (try it)', onV(b => v(b.te + 'みる', '1'))],
    kudasai: ['requests-commands', 'please do', onV(b => fin(b.te + 'ください', [b.te + '{下|くだ}さい']))],
    naidek: ['requests-commands', 'please don\'t', onV(b => fin(b.a + 'ないでください', [b.a + 'ないで{下|くだ}さい']))],
    nasai: ['requests-commands', 'do it! (なさい)', onV(b => fin(b.i + 'なさい'))],
    imp: ['requests-commands', 'rough command', onV((b, w) => fin(b.imp, w.g === 's' ? [cut(w.s, 2) + 'せよ'] : []))],
    kin: ['requests-commands', 'don\'t! (な)', w => w.k === 'v' ? fin(w.s + 'な') : null],
    chau: ['casual-speech', 'ちゃう / じゃう (casual てしまう)', onV(b => v(b.te.replace(/て$/, 'ちゃう').replace(/で$/, 'じゃう'), '5'))],
    rec: ['receptive', 'receptive (be done to)', onV(b => v(b.rec, '1'))],
    cau: ['causative', 'causative (make or let do)', onV(b => v(b.cau, '1'))],
    cp: ['causative', 'causative-receptive (be made to)', onV((b, w) => ({ ...v(b.cp, '1'), alt: w.g === '5' && w.s.slice(-1) !== 'す' ? [cut(b.cau, 1) + 'られる'] : [] }))],
    sugi: ['amounts', 'too much (すぎる)', both(b => v(b.i + 'すぎる', '1'), b => v(b + 'すぎる', '1'))],
    yasui: ['easy-hard', 'easy to', onV(b => adj(b.i + 'やすい'))],
    nikui: ['easy-hard', 'hard to (にくい)', onV(b => adj(b.i + 'にくい'))],
    naide: ['negatives-2', 'without doing (ないで)', onV(b => fin(b.a + 'ないで'))],
    zuni: ['negatives-2', 'without doing (ずに)', onV(b => fin((b.zu || b.a) + 'ずに'))],
    nagara: ['timing', 'while doing (ながら)', onV(b => fin(b.i + 'ながら'))],
    hajime: ['timing', 'start to (はじめる)', onV(b => v(b.i + '{始|はじ}める', '1'))],
    owaru: ['timing', 'finish (おわる)', onV(b => v(b.i + '{終|お}わる', '5'))],
    naosu: ['compound-verbs', 'do again (なおす)', onV(b => v(b.i + '{直|なお}す', '5'))]
  };
  // Forms that sound natural on top of each other. Endings go last.
  const END = [[], ['neg'], ['past'], ['neg', 'past'], ['pol'], ['pol', 'neg'], ['pol', 'past'], ['pol', 'neg', 'past'], ['te'], ['ba'], ['tara']];
  const CORE = [[], ['iru'], ['shimau'], ['pot'], ['tai'], ['miru'], ['rec'], ['cau'], ['cp'], ['sugi'], ['yasui'], ['nikui'], ['hajime'], ['owaru'], ['naosu'], ['chau'], ['pot', 'younaru'], ['miru', 'tai'], ['rec', 'iru'], ['rec', 'shimau'], ['sugi', 'shimau'], ['cau', 'tai'], ['iru', 'tai'], ['naosu', 'tai']];
  const LAST = [['must'], ['may'], ['mustnt'], ['neednt'], ['vol'], ['kudasai'], ['naidek'], ['nasai'], ['imp'], ['kin'], ['naide'], ['zuni'], ['nagara'], ['miru', 'vol'], ['miru', 'kudasai'], ['miru', 'may'], ['cau', 'kudasai'], ['cau', 'mustnt'], ['cau', 'may'], ['cau', 'naidek'], ['sugi', 'naidek'], ['sugi', 'mustnt'], ['naosu', 'must'], ['naosu', 'kudasai'], ['hajime', 'vol'], ['cp', 'must'], ['iru', 'kudasai'], ['shimau', 'vol'], ['naosu', 'vol']];
  const NOT = new Set(['yasui pol neg', 'nikui pol neg', 'tai pol neg', 'tai pol past', 'tai pol neg past', 'yasui pol past', 'nikui pol past', 'yasui pol neg past', 'nikui pol neg past', 'shimau neg', 'shimau neg past', 'shimau pol neg', 'shimau pol neg past', 'chau neg', 'chau neg past', 'chau pol neg', 'chau pol neg past', 'pot younaru neg', 'pot younaru neg past', 'pot younaru pol neg', 'pot younaru pol neg past', 'iru tai pol', 'iru tai te', 'rec shimau neg', 'rec shimau neg past', 'rec shimau pol neg', 'rec shimau pol neg past', 'sugi shimau neg', 'sugi shimau neg past', 'sugi shimau pol neg', 'sugi shimau pol neg past', 'pol', 'pot ba']);
  const CHAINS = CORE.flatMap(c => END.map(e => [...c, ...e])).concat(LAST, [['tai', 'neg', 'pol'], ['tai', 'past', 'pol'], ['tai', 'neg', 'past', 'pol'], ['yasui', 'past', 'pol'], ['nikui', 'past', 'pol'], ['pol'], ['pot', 'ba'], ['neg', 'tara'], ['neg', 'ba'], ['pot', 'neg', 'tara'], ['pot', 'neg', 'te'], ['neg', 'te'], ['tai', 'neg', 'te'], ['tai', 'neg', 'tara'], ['rec', 'neg', 'ba'], ['pot', 'neg', 'ba']]).filter(c => c.length && !NOT.has(c.join(' ')));
  const ACHAINS = [['neg'], ['past'], ['neg', 'past'], ['pol'], ['neg', 'pol'], ['past', 'pol'], ['neg', 'past', 'pol'], ['te'], ['neg', 'te'], ['ba'], ['tara'], ['neg', 'ba'], ['neg', 'tara'], ['naru'], ['naru', 'past'], ['naru', 'pol', 'past'], ['naru', 'iru'], ['naru', 'ba'], ['naru', 'tara'], ['naru', 'neg'], ['naru', 'shimau', 'past'], ['sugi'], ['sugi', 'past'], ['sugi', 'te'], ['sugi', 'ba'], ['sugi', 'neg']];
  const ADJ_LESSON = { neg: 'adjectives', past: 'adjectives' };
  const lessonOf = (op, isAdj) => (isAdj && ADJ_LESSON[op]) || OPS[op][0];
  const label = ops => ops.map(o => OPS[o][1]).join(' · ');
  const plain = s => s.replace(/\{([^|}]+)\|[^}]+\}/g, '$1');
  // 食べる + [tai, neg, past] → 食べたくなかった. alt: other spellings of the same form that also count.
  function build(word, group, ops) {
    let ws = [group === 'a' ? adj(word) : v(word, group)];
    for (const o of ops) {
      const next = []; for (const w of ws) { const r = OPS[o][2](w); if (!r) continue; next.push({ ...r, alt: undefined }); for (const a of r.alt || []) next.push({ ...r, s: a, alt: undefined }); }
      ws = next; if (!ws.length) return null;
    }
    const out = ws.map(w => w.k === 'm' ? { ...w, s: w.s + 'す' } : w); return { s: out[0].s, alt: out.slice(1).map(w => w.s) };
  }
  // which forms each lesson's points drill: [lesson]: { point: [[chains], verb groups] }
  const POINTS = {
    'adjectives': { 2: [[['neg'], ['past'], ['neg', 'past']], 'a'] },
    'negative-verbs': { 0: [[['neg']], '1'], 1: [[['neg']], '5'], 2: [[['neg']], 'sk'] },
    'past-tense': { 0: [[['past']], '1sk'], 1: [[['past']], '5'], 2: [[['neg', 'past']], '15sk'] },
    'polite-form': { 0: [[['pol'], ['neg', 'pol'], ['past', 'pol'], ['neg', 'past', 'pol']], 'a'], 1: [[['pol']], '15sk'], 2: [[['pol', 'neg'], ['pol', 'past'], ['pol', 'neg', 'past']], '15sk'] },
    'te-form': { 0: [[['te']], '155sk'], 1: [[['te']], 'a'] },
    'te-iru': { 0: [[['iru'], ['iru', 'past'], ['iru', 'pol']], '15sk'], 3: [[['shimau'], ['shimau', 'past'], ['shimau', 'pol', 'past']], '15sk'] },
    'potential': { 0: [[['pot'], ['pot', 'pol']], '5'], 1: [[['pot'], ['pot', 'pol']], '1sk'], 2: [[['pot', 'neg'], ['pot', 'past'], ['pot', 'neg', 'past']], '15sk'] },
    'naru-suru': { 0: [[['naru'], ['naru', 'past'], ['naru', 'pol', 'past']], 'a'], 3: [[['pot', 'younaru'], ['pot', 'younaru', 'past']], '15sk'] },
    'conditionals': { 1: [[['ba'], ['neg', 'ba']], '15ska'], 2: [[['tara'], ['neg', 'tara']], '15ska'] },
    'must-may': { 0: [[['must']], '15sk'], 1: [[['may']], '15sk'], 2: [[['mustnt']], '15sk'], 3: [[['neednt']], '15sk'] },
    'desire-volitional': { 0: [[['tai'], ['tai', 'neg'], ['tai', 'past'], ['tai', 'neg', 'past']], '15sk'], 2: [[['vol']], '15sk'] },
    'trying': { 0: [[['miru'], ['miru', 'past'], ['miru', 'tai']], '15sk'] },
    'requests-commands': { 0: [[['kudasai'], ['naidek']], '15sk'], 2: [[['nasai'], ['imp']], '15sk'], 3: [[['kin']], '15sk'] },
    'casual-speech': { 0: [[['chau'], ['chau', 'past']], '15sk'] },
    'receptive': { 0: [[['rec'], ['rec', 'past'], ['rec', 'iru']], '15t'] },
    'causative': { 0: [[['cau'], ['cau', 'past']], '15sk'], 1: [[['cau', 'kudasai']], '15sk'], 2: [[['cp'], ['cp', 'past']], '15t'] },
    'amounts': { 2: [[['sugi'], ['sugi', 'past']], '15sa'] },
    'easy-hard': { 0: [[['yasui']], '15t'], 1: [[['nikui']], '15t'], 2: [[['yasui', 'past'], ['nikui', 'past'], ['nikui', 'neg'], ['yasui', 'neg']], '15t'] },
    'negatives-2': { 0: [[['naide']], '15sk'], 1: [[['zuni']], '15sk'] },
    'timing': { 0: [[['nagara']], '15s'], 3: [[['hajime'], ['owaru'], ['hajime', 'past'], ['owaru', 'past']], '15t'] },
    'compound-verbs': { 1: [[['naosu'], ['naosu', 'past']], '15t'] }
  };
  // forms that only make sense with an object (読まれる, 読み終わる), or not with "sleep" and the like
  const NEEDS_OBJ = new Set(['rec', 'naosu', 'owaru', 'yasui', 'nikui', 'hajime']);
  const okWith = (w, ops) => w[1] === 'a' || w[3] || !ops.some(o => NEEDS_OBJ.has(o));
  const WORDS = VERBS.concat(ADJS.map(([s, en]) => [s, 'a', en, 1]));
  // mistakes: the word treated as the other verb group, an い-adjective treated like a noun, た/て forms with the wrong sound change
  function slips(w, ops) {
    const out = [], s = w[0], add = x => { if (x) out.push(x.s); };
    if (w[1] === '5' && s.slice(-1) === 'る') add(build(s, '1', ops));
    if (w[1] === '5' && s.slice(-1) !== 'る') { const b = cut(s, 1), r = ROW[s.slice(-1)]; const te = b + TE[s.slice(-1)], bad = [b + r[1] + 'て', b + 'って', b + 'いて', b + 'んで'].filter(x => x !== te && !(/行/.test(s) && x === b + 'って')); const good = build(s, '5', ops); if (good && good.s.includes(te)) bad.forEach(x => out.push(good.s.replace(te, x))); const tt = ta(te); if (good && !good.s.includes(te) && good.s.includes(tt)) bad.forEach(x => out.push(good.s.replace(tt, ta(x)))); if (good && good.s.startsWith(b + r[0])) { out.push(b + r[1] + good.s.slice((b + r[0]).length)); out.push(b + r[2] + good.s.slice((b + r[0]).length)); } if (good && good.s.startsWith(b + r[1])) { out.push(s + good.s.slice((b + r[1]).length)); out.push(b + r[0] + good.s.slice((b + r[1]).length)); } if (good && good.s.startsWith(b + r[2])) { out.push(b + r[1] + good.s.slice((b + r[2]).length)); out.push(s + good.s.slice((b + r[2]).length)); } if (good && good.s.startsWith(b + r[3])) out.push(b + r[3] + 'よう', b + r[1] + 'よう'); }
    if (w[1] === '1') { add(build(s, '5', ops)); const g = build(s, '1', ops), b = cut(s, 1); if (g && g.s.startsWith(b)) out.push(s + g.s.slice(b.length)); }
    if (w[1] === 'a') { const g = build(s, 'a', ops), b = cut(s, 1); if (g) { if (g.s.includes('くな')) out.push(g.s.replace(b + 'くな', s + 'じゃな'), g.s.replace(b + 'くな', s + 'くな')); if (g.s.startsWith(b + 'かった')) out.push(s + 'だった' + g.s.slice((b + 'かった').length), s + 'かった' + g.s.slice((b + 'かった').length)); if (g.s.startsWith(b + 'く')) out.push(s + 'に' + g.s.slice((b + 'く').length), s + 'く' + g.s.slice((b + 'く').length)); if (g.s.startsWith(b + 'けれ')) out.push(s + 'ければ', b + 'くば'); if (g.s.startsWith(b + 'すぎ')) out.push(s + g.s.slice(b.length), b + 'く' + g.s.slice(b.length)); if (/です$/.test(g.s)) out.push(cut(g.s, 2) + 'ます'); if (/かったです$/.test(g.s)) out.push(s + 'でした'); } }
    if (w[1] === 's') { const g = build(s, 's', ops), b = cut(s, 2); if (g) { const r = g.s.slice(b.length); out.push(b + r.replace(/^し/, 'す'), b + r.replace(/^(し|さ)/, 'する'), b + r.replace(/^でき/, 'すられ'), b + r.replace(/^し/, 'さ')); } }
    if (w[1] === 'k') { add(build(s, '5', ops)); add(build('{来|く}る', '1', ops)); const g = build(s, 'k', ops); if (g) out.push(g.s.replace(/^\{来\|[^}]+\}/, '{来|く}る')); }
    return out;
  }
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // known(word markup) says whether a word may be used; taught(lesson id) whether a lesson counts as covered.
  function make(w, ops, { typed, taught }) {
    const isA = w[1] === 'a', r = build(w[0], w[1], ops); if (!r) return null;
    const ok = new Set([r.s, ...r.alt].map(plain)), okK = new Set([r.s, ...r.alt].map(kana));
    const chains = (isA ? ACHAINS : CHAINS).filter(c => c.join() !== ops.join() && c.every(o => taught(lessonOf(o, isA))));
    // near misses first: chains that share the most steps
    const near = shuffle(chains).sort((a, b) => dist(a, ops) - dist(b, ops)).slice(0, 8).map(c => build(w[0], w[1], c)).filter(Boolean).map(x => x.s);
    const wrong = [], push = s => { if (s && !ok.has(plain(s)) && !okK.has(kana(s)) && !wrong.some(x => plain(x) === plain(s) || kana(x) === kana(s))) wrong.push(s); };
    const sl = shuffle(slips(w, ops)); sl.slice(0, 2).forEach(push); near.forEach(x => { if (wrong.length < 3) push(x); }); sl.forEach(x => { if (wrong.length < 3) push(x); });
    if (wrong.length < 3 && ops[0] === 'neg' && !isA) push(w[0] + r.s.slice(r.s.lastIndexOf('な')));
    if (!typed && wrong.length < 3) { push(w[0]); if (wrong.length < 2) return null; }
    return { word: w[0], en: w[2], form: label(ops), ans: r.s, ok: [r.s, ...r.alt], wrong: wrong.slice(0, 3), ops, key: plain(w[0]) + '.' + ops.join('.') };
  }
  const kana = s => s.replace(/\{([^|}]+)\|([^}]+)\}/g, '$2');
  const dist = (a, b) => { const x = new Set(a), y = new Set(b); let d = 0; x.forEach(o => { if (!y.has(o)) d++; }); y.forEach(o => { if (!x.has(o)) d++; }); return d; };
  // words the learner knows from WaniKani join the ones above; want(word markup) says how much a word needs practice
  let mine = [], want = null;
  const setMine = (list, f) => { const have = new Set(WORDS.map(w => plain(w[0]))); mine = list.filter(w => !have.has(plain(w[0]))); want = f; };
  const all = () => WORDS.concat(mine);
  const pickW = ws => { if (!want) return pick(ws); let best = ws[0], bs = -1; for (let k = 0; k < 8; k++) { const w = pick(ws), s = want(plain(w[0])) * Math.random(); if (s > bs) { bs = s; best = w; } } return best; };
  const usable = (known, groups) => all().filter(w => (groups ? groups.includes(w[1]) && (!groups.includes('t') || w[3]) : true) && known(w[0]));
  // a question on one point of a lesson
  function point(lid, p, o) {
    const d = (POINTS[lid] || {})[p]; if (!d) return null;
    for (let t = 0; t < 12; t++) { const ws = usable(o.known, d[1]); if (!ws.length) return null; const w = pickW(ws), ops = pick(d[0]); if (!okWith(w, ops)) continue; const q = make(w, ops, o); if (q) return q; }
    return null;
  }
  // a question that stacks this lesson's form on forms from other finished lessons
  function mix(lid, o) {
    const has = isA => (isA ? ACHAINS : CHAINS).filter(c => c.length > 1 && c.every(x => o.taught(lessonOf(x, isA))) && c.some(x => lessonOf(x, isA) === lid) && new Set(c.map(x => lessonOf(x, isA))).size > 1);
    const vs = has(false), as = has(true); if (!vs.length && !as.length) return null;
    for (let t = 0; t < 12; t++) { const isA = !vs.length || (as.length && Math.random() < 0.3); const ws = usable(o.known).filter(w => (w[1] === 'a') === isA); if (!ws.length) continue; const w = pickW(ws), ops = pick(isA ? as : vs); if (!okWith(w, ops)) continue; const q = make(w, ops, o); if (q) return q; }
    return null;
  }
  window.Conj = { slips, kana, build, point, mix, POINTS, CHAINS, ACHAINS, WORDS, all, setMine, OPS, okWith, make, label, lessonOf };
})();
