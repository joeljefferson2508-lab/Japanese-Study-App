/* Finds words written only in kana (or katakana loanwords) in lessons and stories, which the kanji-based
   "New words" check can't see, and writes data/kanavocab.js: for each lesson/story, the kana words it uses
   for the first time, with meanings, so the app teaches them before they're used.
   Run: npm i kuromoji (anywhere), then  NODE_PATH=<that>/node_modules node tools/kana_vocab.js
   A word with no meaning in M below stops the run: add it (or to STOP if it's grammar the lesson teaches). */
const fs = require('fs'), vm = require('vm'), path = require('path'), kuromoji = require('kuromoji');
const R = path.join(__dirname, '..') + '/', ctx = { window: {} }; vm.createContext(ctx);
for (const f of ['lessons', 'unit2a', 'unit2b', 'unit3a', 'unit3b', 'unit4a', 'unit4b', 'drills', 'stories']) vm.runInContext(fs.readFileSync(R + 'data/' + f + '.js', 'utf8'), ctx);
const drillSents = ids => ids.flatMap(id => (ctx.window.DRILLS[id] || { e: [] }).e.map(e => e[0].replace(/[\[\]]/g, ''))); // practice sentences (data/drills.js)
const L = ctx.window.LESSONS, S = ctx.window.STORIES;
// grammar words and fragments that lessons teach directly (or tokenizer misreads of grammar)
const STOP = new Set(('なする ない た だ です ます ん う つ ぬ べし まい らしい そう じゃん ござる たい いかる かく きく ひる しれる すれる のける ける かう よす ねる いう よる てる ずく だらける まみれる しようが いく すぎる みる しまる しまう なれる いただける つけ おる おろか あげく たび いる ある する なる いい よい くる こ そ あ ど ば す ぐ む ぶる くい り き ' +
  'あげる くれる もらう くださる いただく さしあげる いらっしゃる おっしゃる なさる いたす まいる できる ほしい かしこまる やる この その あの どの これ それ あれ どれ ここ そこ あそこ どこ こう ああ どう こんな そんな あんな どんな こちら そちら あちら どちら ジム いたい やす そうですね').split(' '));
const FIX = { 'かっこよい': 'かっこいい', 'はいる': 'いる', 'ついてる': 'つく', 'ばあちゃん': 'おばあちゃん' };
const M = {
  'ううん': 'no (casual)', 'うん': 'yeah, yes (casual)', 'アメリカ': 'America', 'ビル': 'building', 'かっこいい': 'cool, good-looking', 'きれい': 'pretty; clean', 'バス': 'bus',
  'つける': 'to turn on; to attach', 'つく': 'to come on (lights); to be attached', 'ドア': 'door', 'シャツ': 'shirt', 'いつも': 'always', 'ベンチ': 'bench', 'とても': 'very', 'あまり': '(not) very much',
  'ゆっくり': 'slowly', 'はじめまして': 'nice to meet you', 'よろしく': 'please treat me well (greeting)', 'トイレ': 'toilet, restroom', 'すみません': 'excuse me; sorry', 'おはよう': 'good morning', 'どうぞ': 'please, go ahead',
  'どうか': 'whether or not (かどうか)', 'いつか': 'someday', 'ホット': 'hot (drink)', 'コーヒー': 'coffee', 'いる': 'to need (要る)', 'いいえ': 'no', 'はい': 'yes', 'え': 'eh? huh?', 'たくさん': 'a lot, many',
  'タクシー': 'taxi', 'おいしい': 'tasty, delicious', 'パーティー': 'party', 'ビール': 'beer', 'ケーキ': 'cake', 'もう': 'already; (with a number) another', 'ずっと': 'the whole time; much more', 'シート': 'mat, sheet',
  'おにぎり': 'rice ball', 'ポケット': 'pocket', 'びしょびしょ': 'soaking wet', 'ピアノ': 'piano', 'やめる': 'to quit, to stop', 'ボタン': 'button', 'もし': 'if (by any chance)', 'まっすぐ': 'straight ahead',
  'コンビニ': 'convenience store', 'カレー': 'curry', 'おばあちゃん': 'grandma', 'うち': 'home, my house', 'まず': 'first (of all)', 'すぐ': 'right away, soon', 'じゃがいも': 'potato', 'りんご': 'apple', 'ジャム': 'jam',
  'よく': 'well; often', 'たばこ': 'cigarette, tobacco', 'だめ': 'no good, not allowed', 'カード': 'card', 'パソコン': 'computer (PC)', 'もっと': 'more', 'ゲーム': 'game', 'ありがとう': 'thank you', 'イギリス': 'Britain, the UK',
  'すごい': 'amazing; very', 'ちょっと': 'a little; a moment', 'わあ': 'wow', 'ニュース': 'news', 'レストラン': 'restaurant', 'におい': 'smell', 'チョコ': 'chocolate', 'ペン': 'pen', 'テレビ': 'TV',
  'なんで': 'why (casual)', 'マジ': 'seriously, for real (slang)', 'さすが': 'as expected (praise)', 'ねえ': 'hey (casual)', 'マフラー': 'scarf', 'プレゼント': 'present, gift', 'やっと': 'finally, at last',
  'クッキー': 'cookie', 'どうして': 'why, how come', 'ちゃんと': 'properly', 'メール': 'email, message', 'アルバイト': 'part-time job', 'かばん': 'bag', 'そういう': 'that kind of', 'ちょうど': 'exactly, just (then)',
  'たぶん': 'probably', 'ほら': 'look!, see?', 'ひく': 'to catch (a cold); to play (an instrument)', 'ギター': 'guitar', 'かける': 'to lock (a key); to hang', 'なくなる': 'to go missing, to be gone', 'おばあさん': 'old woman',
  'あら': 'oh! (surprise)', 'かかる': 'to cost, to take (time); to come in (a call)', 'みかん': 'mandarin orange', 'うれしい': 'happy, glad', 'ガラス': 'glass', 'アプリ': 'app', 'スマホ': 'smartphone', 'いきなり': 'suddenly, out of the blue',
  'メモ': 'memo, note', 'やむ': 'to stop (rain)', 'そのまま': 'as it is', 'いろいろ': 'various', 'つながり': 'connection, bond', 'そんなに': 'that much, so', 'こたつ': 'kotatsu (heated table)', 'そば': 'beside, near; soba noodles',
  'セール': 'sale', 'あいまい': 'vague, blurry', 'さぼる': 'to skip, to slack off', 'ほこり': 'dust', 'ベル': 'bell', 'ベッド': 'bed', 'パン': 'bread', 'なかなか': 'quite; (not) easily', 'ようやく': 'finally, at last',
  'カフェ': 'café', 'まさか': 'no way!, surely not', 'レポート': 'report, paper', 'だいぶ': 'a lot, considerably', 'こんなに': 'this much, so', 'まだ': 'still; (not) yet', 'ごめん': 'sorry (casual)', 'いかが': 'how about (polite)',
  'まだまだ': 'still far from it', 'びっくり': 'surprised', 'ホラー': 'horror', 'ピザ': 'pizza', 'スピーチ': 'speech', 'アニメ': 'anime', 'きっかけ': 'trigger, what got it started', 'ラッシュ': 'rush (hour)', 'けが': 'injury',
  'なんだか': 'somehow, kind of', 'ネット': 'the internet', 'ほとんど': 'almost all', 'ただ': 'just, ordinary', 'おじさん': 'middle-aged man, uncle', 'よみがえる': 'to come back (to life)', 'うまい': 'skillful; tasty',
  'シャッター': 'shutter', 'きっと': 'surely, certainly',
  'これから': 'from now on, now', 'よろしい': 'all right, fine (polite)', 'オーブン': 'oven', 'しばらく': 'for a while', 'ページ': 'page'
};
const SKIPK = ['points', 'core', 'why', 'blurb', 'tk', 'dolly', 'title', 'short', 'en', 'note', 'tip', 'table'];
const strs = (o, out = []) => { if (typeof o === 'string') { if (/[ぁ-んァ-ン]/.test(o)) out.push(o); } else if (Array.isArray(o)) o.forEach(x => strs(x, out)); else if (o && typeof o === 'object') for (const k in o) { if (!SKIPK.includes(k)) strs(o[k], out); } return out; };
kuromoji.builder({ dicPath: path.dirname(require.resolve('kuromoji')) + '/../dict' }).build((e, tk) => {
  if (e) throw e;
  const units = L.map((l, i) => ({ id: l.id, i, s: strs(l).concat(drillSents([l.id])) }));
  S.forEach(st => units.push({ id: 'story:' + st.id, i: L.findIndex(l => l.id === st.after) + 0.5, s: strs({ p: st.paras, q: st.q }) }));
  units.sort((a, b) => a.i - b.i);
  const known = new Set(), out = {}, missing = [];
  for (const u of units) for (const raw of u.s) for (const w of tk.tokenize(raw.replace(/\{([^|}]+)\|[^}]+\}/g, '$1'))) {
    let lem = w.basic_form === '*' ? w.surface_form : w.basic_form;
    if (!/名詞|動詞|形容詞|副詞|連体詞|感動詞/.test(w.pos) || /非自立|接尾|数|代名詞/.test(w.pos_detail_1)) continue;
    if (w.pos_detail_1 === '固有名詞' && !/アメリカ|イギリス/.test(lem)) continue;
    if (/[一-龯々]/.test(lem) || !/[ぁ-んァ-ン]/.test(lem) || STOP.has(lem)) continue;
    lem = FIX[lem] || lem; if (known.has(lem)) continue; known.add(lem);
    if (!M[lem]) missing.push(u.id + ' ' + lem + ' — ' + raw.slice(0, 40));
    (out[u.id] = out[u.id] || []).push([lem, M[lem] || '']);
  }
  if (missing.length) { console.error('No meaning for:\n' + missing.join('\n')); process.exit(1); }
  fs.writeFileSync(R + 'data/kanavocab.js', '/* Generated by tools/kana_vocab.js: kana-only words, by the lesson or story that first uses them. */\nwindow.KANA_VOCAB = ' + JSON.stringify(out, null, 0).replace(/\],"/g, '],\n"') + ';\n');
  console.log(Object.values(out).flat().length + ' words in ' + Object.keys(out).length + ' units');
});
