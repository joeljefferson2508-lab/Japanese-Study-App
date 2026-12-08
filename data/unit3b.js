/* Unit 3: Special expressions (part 2). Scope follows Tae Kim's "Special Expressions" (CC BY-NC-SA 3.0);
   core ideas draw on concepts taught by Cure Dolly. All sentences are original to this app. */
window.LESSONS.push(
{
  id: "seems-hearsay", unit: 3, title: "Seems like and I heard: よう, みたい, そう, らしい", short: "appearance, hearsay, typical",
  tk: "similarity", dolly: "Cure Dolly そう よう みたい らしい",
  core: "These endings all soften a claim by saying where it comes from. そう (on the stem) is what something looks like right now. よう and みたい are your judgment from evidence. Plain form + そう is hearsay: someone told you. らしい is either hearsay or \"typical of\". The trick is to ask: am I looking at it, reasoning about it, or repeating what I heard?",
  points: [
    "Looks like (appearance): verb stem / い-adj without い / な-adj + そう: {降|ふ}りそう, おいしそう, {元気|げんき}そう. いい → よさそう, ない → なさそう.",
    "Seems (judgment): plain form + ようだ (nouns take の: {学生|がくせい}のよう). Casual: みたい (nouns attach directly: {学生|がくせい}みたい).",
    "Like (comparison): Noun + のように / みたいに: 「{子供|こども}のように{泣|な}いた」.",
    "Hearsay: plain form + そうだ: 「{雨|あめ}が{降|ふ}るそうだ」 (I hear it will rain). Nouns and な-adj take だ: {学生|がくせい}だそうだ.",
    "らしい: hearsay (\"apparently\"), or after a noun, \"typical of\": {男|おとこ}らしい = manly. っぽい = -ish, kind of like: {子供|こども}っぽい."
  ],
  table: [["Pattern", "Meaning", "Example"], ["stem + そう", "looks like", "おいしそう"], ["plain + よう / みたい", "seems", "{寝|ね}ているみたい"], ["plain + そうだ", "I heard", "おいしいそうだ"], ["plain + らしい", "apparently", "{休|やす}みらしい"], ["noun + らしい", "typical of", "{春|はる}らしい"], ["noun + っぽい", "-ish", "{子供|こども}っぽい"]],
  ex: [
    ["このケーキ、おいしそう！", "This cake looks delicious!"],
    ["{雨|あめ}が{降|ふ}りそうだね。", "Looks like it's going to rain."],
    ["{元気|げんき}そうでよかった。", "I'm glad you look well."],
    ["この{店|みせ}は{高|たか}くなさそうだ。", "This shop doesn't look expensive."],
    ["{誰|だれ}もいないようです。", "It seems no one is here."],
    ["{田中|たなか}さん、{風邪|かぜ}をひいたみたい。", "Seems like Tanaka-san caught a cold."],
    ["{夢|ゆめ}のような{一日|いちにち}だった。", "It was a day like a dream."],
    ["{明日|あした}は{雪|ゆき}が{降|ふ}るそうです。", "I hear it's going to snow tomorrow."],
    ["あの{店|みせ}は{有名|ゆうめい}だそうだ。", "Apparently that shop is famous."],
    ["{彼|かれ}は{会社|かいしゃ}を{辞|や}めたらしい。", "Apparently he quit his job."],
    ["{今日|きょう}は{春|はる}らしい{天気|てんき}だ。", "Today is real spring weather."],
    ["その{服|ふく}、ちょっと{子供|こども}っぽいね。", "Those clothes are a bit childish."],
    ["{本物|ほんもの}みたいに{見|み}える。", "It looks like the real thing."]
  ],
  quiz: [
    { q: "\"Looks tasty\" (just looking at it)", o: ["おいしいそう", "おいしそう", "おいしいよう", "おいしらしい"], a: 1, why: "Appearance そう drops い." },
    { q: "「{雨|あめ}が{降|ふ}るそうだ」 means", o: ["It looks like rain", "I heard it'll rain", "It's raining like crazy", "It should rain"], a: 1, why: "Plain form + そうだ = hearsay." },
    { q: "\"Looks good\" from いい", o: ["いいそう", "よさそう", "よそう", "いそう"], a: 1, why: "いい → よさそう." },
    { q: "{男|おとこ}らしい means", o: ["Apparently a man", "Manly, typical of a man", "Looks like a man", "A man said so"], a: 1, why: "Noun + らしい = typical of." }
  ],
  read: { title: "The new neighbor", lines: [
    ["{隣|となり}に{新|あたら}しい{人|ひと}が{引|ひ}っ{越|こ}してきたらしい。", "Apparently someone new moved in next door."],
    ["{大家|おおや}さんによると、{大学生|だいがくせい}だそうだ。", "According to the landlord, they're a college student."],
    ["{昨日|きのう}{会|あ}ったけど、{優|やさ}しそうな{人|ひと}だった。", "I met them yesterday, and they seemed kind."],
    ["{夜|よる}は{遅|おそ}くまでギターを{弾|ひ}いているようだ。", "It seems they play guitar until late at night."],
    ["{上手|じょうず}だから、{本物|ほんもの}の{音楽家|おんがくか}みたい。", "They're so good, it's like a real musician."]
  ]}
},
{
  id: "comparison", unit: 3, title: "Comparisons and preferences", short: "より, 方, 一番, ほうがいい, によって",
  tk: "comparison", dolly: "Cure Dolly より 方",
  core: "Japanese adjectives don't change for \"more\". Instead you mark the thing being compared against with より (than) and point at the winner with 方 (side). The adjective stays plain. 「AはBより{高|たか}い」 = A is taller than B. 「Aの{方|ほう}が{高|たか}い」 = A is the taller one.",
  points: [
    "AはBより〜 = A is more ~ than B. Bより Aの{方|ほう}が〜 puts the focus on A.",
    "Asking: AとBと、どちらが〜ですか. Answering: Aの{方|ほう}が〜です.",
    "Most: 〜の{中|なか}で、Aが{一番|いちばん}〜.",
    "Advice: past tense + {方|ほう}がいい = you'd better. Negative: ない + {方|ほう}がいい.",
    "Preference: AよりBの{方|ほう}が{好|す}き. 「〜より〜がいい」. によって = depending on: 「{人|ひと}によって{違|ちが}う」. Way of doing: stem + {方|かた}: {読|よ}み{方|かた} (how to read)."
  ],
  ex: [
    ["{東京|とうきょう}は{大阪|おおさか}より{大|おお}きい。", "Tokyo is bigger than Osaka."],
    ["{犬|いぬ}より{猫|ねこ}の{方|ほう}が{好|す}きです。", "I like cats more than dogs."],
    ["{電車|でんしゃ}とバスと、どちらが{速|はや}いですか。", "Which is faster, the train or the bus?"],
    ["{電車|でんしゃ}の{方|ほう}が{速|はや}いです。", "The train is faster."],
    ["{果物|くだもの}の{中|なか}で、りんごが{一番|いちばん}{好|す}きだ。", "Of all fruits, I like apples best."],
    ["{今日|きょう}は{早|はや}く{寝|ね}た{方|ほう}がいいよ。", "You'd better go to bed early today."],
    ["{無理|むり}しない{方|ほう}がいい。", "You'd better not overdo it."],
    ["{思|おも}ったより{簡単|かんたん}だった。", "It was easier than I thought."],
    ["{値段|ねだん}は{店|みせ}によって{違|ちが}う。", "Prices vary depending on the shop."],
    ["この{漢字|かんじ}の{読|よ}み{方|かた}が{分|わ}からない。", "I don't know how to read this kanji."],
    ["{去年|きょねん}より{日本語|にほんご}が{上手|じょうず}になった。", "My Japanese got better than last year."],
    ["{肉|にく}より{魚|さかな}がいい。", "I'd rather have fish than meat."]
  ],
  quiz: [
    { q: "\"Cats are smaller than dogs.\"", o: ["{猫|ねこ}は{犬|いぬ}より{小|ちい}さい", "{犬|いぬ}は{猫|ねこ}より{小|ちい}さい", "{猫|ねこ}より{犬|いぬ}は{小|ちい}さい", "{猫|ねこ}の{方|ほう}は{犬|いぬ}が{小|ちい}さい"], a: 0, why: "より marks what you compare against." },
    { q: "\"You'd better take medicine.\"", o: ["{薬|くすり}を{飲|の}む{方|ほう}がいい", "{薬|くすり}を{飲|の}んだ{方|ほう}がいい", "{薬|くすり}を{飲|の}みたい{方|ほう}", "{薬|くすり}を{飲|の}むより"], a: 1, why: "Advice usually uses the past form + 方がいい." },
    { q: "{書|か}き{方|かた} means", o: ["The writer", "The way of writing", "The written side", "Writing more"], a: 1, why: "Stem + 方 (かた) = how to." },
    { q: "\"It depends on the person.\"", o: ["{人|ひと}によって{違|ちが}う", "{人|ひと}より{違|ちが}う", "{人|ひと}の{方|ほう}が{違|ちが}う", "{人|ひと}らしい"], a: 0, why: "によって = depending on." }
  ],
  read: { title: "Choosing a city", lines: [
    ["{日本|にほん}に{住|す}むなら、{東京|とうきょう}と{京都|きょうと}と、どちらがいいだろう。", "If I live in Japan, which would be better, Tokyo or Kyoto?"],
    ["{東京|とうきょう}の{方|ほう}が{仕事|しごと}が{多|おお}い。", "Tokyo has more jobs."],
    ["でも、{京都|きょうと}は{東京|とうきょう}より{静|しず}かで、{家賃|やちん}も{安|やす}い。", "But Kyoto is quieter than Tokyo, and rent is cheaper too."],
    ["{友達|ともだち}は「{若|わか}いうちは{東京|とうきょう}に{住|す}んだ{方|ほう}がいい」と{言|い}った。", "My friend said, \"While you're young, you'd better live in Tokyo.\""],
    ["{人|ひと}によって{答|こた}えは{違|ちが}うけど、{私|わたし}は{京都|きょうと}が{一番|いちばん}{好|す}きだ。", "The answer depends on the person, but I like Kyoto best."]
  ]}
},
{
  id: "easy-hard", unit: 3, title: "Easy and hard to do", short: "やすい, にくい, づらい",
  tk: "easyhard", dolly: "Cure Dolly やすい にくい",
  core: "Put a verb stem in front of やすい or にくい and you get a new い-adjective: easy to do, hard to do. Because the result is an ordinary い-adjective, it conjugates like one and can describe a noun directly: {読|よ}みやすい{本|ほん} (an easy-to-read book).",
  points: [
    "Stem + やすい = easy to do: {分|わ}かりやすい, {使|つか}いやすい.",
    "Stem + にくい = hard to do (by its nature): {読|よ}みにくい{字|じ}.",
    "Stem + づらい = hard to do (because it's uncomfortable for the person): {言|い}いづらい.",
    "These conjugate as い-adjectives: {分|わ}かりやすくない, {使|つか}いにくかった, {分|わ}かりやすく{説明|せつめい}する.",
    "やすい can also mean \"tends to\": {壊|こわ}れやすい (breaks easily), {太|ふと}りやすい."
  ],
  ex: [
    ["{先生|せんせい}の{説明|せつめい}は{分|わ}かりやすい。", "The teacher's explanations are easy to understand."],
    ["このペンは{書|か}きやすい。", "This pen is easy to write with."],
    ["{彼|かれ}の{字|じ}は{読|よ}みにくい。", "His handwriting is hard to read."],
    ["この{靴|くつ}は{歩|ある}きにくかった。", "These shoes were hard to walk in."],
    ["{先輩|せんぱい}には{言|い}いづらい。", "It's hard to say to a senior colleague."],
    ["ガラスは{割|わ}れやすいから{気|き}をつけて。", "Glass breaks easily, so be careful."],
    ["もっと{分|わ}かりやすく{説明|せつめい}してください。", "Please explain it more clearly."],
    ["{冬|ふゆ}は{風邪|かぜ}をひきやすい。", "You catch colds easily in winter."],
    ["この{町|まち}は{住|す}みやすいです。", "This town is easy to live in."],
    ["{使|つか}いにくいアプリは{使|つか}わない。", "I don't use apps that are hard to use."],
    ["{肉|にく}は{食|た}べやすく{切|き}っておいた。", "I cut the meat so it's easy to eat."]
  ],
  quiz: [
    { q: "\"Easy to use\"", o: ["{使|つか}うやすい", "{使|つか}いやすい", "{使|つか}ってやすい", "{使|つか}いにくい"], a: 1, why: "Stem + やすい." },
    { q: "\"It was hard to read.\"", o: ["{読|よ}みにくいだった", "{読|よ}みにくかった", "{読|よ}みにくくた", "{読|よ}むにくかった"], a: 1, why: "Conjugates as an い-adjective." },
    { q: "{壊|こわ}れやすい means", o: ["Easy to break / fragile", "Hard to break", "Already broken", "Want to break"], a: 0, why: "やすい can mean \"tends to\"." }
  ],
  read: { title: "A new phone", lines: [
    ["{新|あたら}しいスマホを{買|か}った。", "I bought a new smartphone."],
    ["{前|まえ}のは{古|ふる}くて、{使|つか}いにくかった。", "The old one was old and hard to use."],
    ["{新|あたら}しいのは{画面|がめん}が{大|おお}きくて、{字|じ}が{読|よ}みやすい。", "The new one has a big screen, so the text is easy to read."],
    ["でも、{大|おお}きすぎて、ポケットに{入|い}れにくい。", "But it's too big, so it's hard to put in my pocket."],
    ["それに、{落|お}としやすいから、{気|き}をつけないと。", "And it's easy to drop, so I have to be careful."]
  ]}
},
{
  id: "negatives-2", unit: 3, title: "More negatives: ないで, ずに, ず, ん", short: "without doing, formal and old negatives",
  tk: "negativeverbs2", dolly: "Cure Dolly ずに ないで",
  core: "Japanese has an older negative ending, ず, that still turns up everywhere. 「〜ずに」 is the formal twin of 「〜ないで」 (without doing). ん is a spoken form of ない that you'll hear in Kansai and older speech: {分|わ}からん. Once you see that these are all the same \"not\", they stop looking like separate grammar.",
  points: [
    "ないで = without doing / instead of doing: 「{朝|あさ}ご{飯|はん}を{食|た}べないで{来|き}た」.",
    "ずに = same meaning, more formal or written: take ない off and add ずに: {食|た}べずに. する → せずに.",
    "ず alone works like a negative て-form: 「{何|なに}も{言|い}わず、{帰|かえ}った」. Set phrase: {相変|あいか}わらず (as always).",
    "ん / ぬ = old negative: {知|し}らん, {分|わ}からん. ません is this same ん on top of ます.",
    "ないでください = please don't, ないで alone is a casual \"don't\" (already familiar from requests)."
  ],
  ex: [
    ["{朝|あさ}ご{飯|はん}を{食|た}べないで{学校|がっこう}に{行|い}った。", "I went to school without eating breakfast."],
    ["{傘|かさ}を{持|も}たずに{出|で}かけた。", "I went out without an umbrella."],
    ["{何|なに}も{言|い}わずに{帰|かえ}ってしまった。", "He went home without saying anything."],
    ["{勉強|べんきょう}せずに{試験|しけん}を{受|う}けた。", "I took the test without studying."],
    ["{辞書|じしょ}を{使|つか}わずに{読|よ}めるようになった。", "I've become able to read without a dictionary."],
    ["{相変|あいか}わらず{忙|いそが}しいです。", "I'm busy as always."],
    ["そんなこと、{知|し}らん。", "I don't know anything about that."],
    ["{全然|ぜんぜん}{分|わ}からん。", "I don't get it at all."],
    ["{電話|でんわ}もせず、{何|なに}をしていたの？", "You didn't even call. What were you doing?"],
    ["{諦|あきら}めないで{頑張|がんば}ってください。", "Don't give up; keep at it."],
    ["{砂糖|さとう}を{入|い}れないでコーヒーを{飲|の}む。", "I drink coffee without sugar."]
  ],
  quiz: [
    { q: "Formal \"without eating\"", o: ["{食|た}べずに", "{食|た}べなくに", "{食|た}べぬで", "{食|た}べせずに"], a: 0, why: "Remove ない, add ずに." },
    { q: "ずに form of する", o: ["しずに", "せずに", "さずに", "すずに"], a: 1, why: "する → せず." },
    { q: "{分|わ}からん means", o: ["I understand", "I don't understand", "Please understand", "I'll understand"], a: 1, why: "ん is a spoken negative." }
  ],
  read: { title: "Grandpa", lines: [
    ["{祖父|そふ}は{相変|あいか}わらず{元気|げんき}だ。", "My grandpa is as healthy as ever."],
    ["{毎朝|まいあさ}、{何|なに}も{食|た}べずに{一時間|いちじかん}{散歩|さんぽ}する。", "Every morning he walks for an hour without eating anything."],
    ["スマホは「よく{分|わ}からん」と{言|い}って、{使|つか}わない。", "He says \"I don't really get it\" about smartphones and doesn't use one."],
    ["{電話|でんわ}もせずに、いきなり{遊|あそ}びに{来|く}る。", "He drops by without even calling."],
    ["でも、そんな{祖父|そふ}が{大好|だいす}きだ。", "But I love Grandpa just the way he is."]
  ]}
},
{
  id: "timing", unit: 3, title: "Timing: ながら, とたん, うちに, 間", short: "while, the moment, before it changes",
  tk: "timeactions", dolly: "Cure Dolly ながら うちに",
  core: "These patterns pin one action to the timing of another. ながら joins two things you do at once. たとたん is \"the instant after\", usually with a surprise. うちに is a window of time that will close, so do it while you can. 間 marks a span during which something happens.",
  points: [
    "Stem + ながら = while doing (the same person, two actions at once). The main action comes last: 「{音楽|おんがく}を{聞|き}きながら{勉強|べんきょう}する」.",
    "た-form + とたん(に) = the moment that, just as: 「{家|いえ}を{出|で}たとたん、{雨|あめ}が{降|ふ}り{出|だ}した」.",
    "うちに = while (before the state changes): {若|わか}いうちに, {熱|あつ}いうちに, {忘|わす}れないうちに.",
    "{間|あいだ} = during the whole time; {間|あいだ}に = at some point during.",
    "Stem + {始|はじ}める / {出|だ}す = start to; stem + {終|お}わる = finish; stem + {続|つづ}ける = keep on."
  ],
  ex: [
    ["{音楽|おんがく}を{聞|き}きながら{勉強|べんきょう}する。", "I study while listening to music."],
    ["{歩|ある}きながらスマホを{見|み}ないで。", "Don't look at your phone while walking."],
    ["{家|いえ}を{出|で}たとたん、{雨|あめ}が{降|ふ}り{出|だ}した。", "The moment I left the house, it started raining."],
    ["{横|よこ}になったとたんに{寝|ね}てしまった。", "I fell asleep the moment I lay down."],
    ["{熱|あつ}いうちに{食|た}べてください。", "Please eat it while it's hot."],
    ["{若|わか}いうちに{色々|いろいろ}な{国|くに}に{行|い}きたい。", "I want to go to various countries while I'm young."],
    ["{忘|わす}れないうちにメモしておこう。", "Let me note it down before I forget."],
    ["{夏休|なつやす}みの{間|あいだ}、ずっと{家|いえ}にいた。", "I was home the whole summer vacation."],
    ["{留守|るす}の{間|あいだ}に{荷物|にもつ}が{届|とど}いた。", "A package arrived while I was out."],
    ["{三年前|さんねんまえ}に{日本語|にほんご}を{勉強|べんきょう}し{始|はじ}めた。", "I started studying Japanese three years ago."],
    ["この{本|ほん}、やっと{読|よ}み{終|お}わった。", "I finally finished reading this book."],
    ["{彼|かれ}は{一晩中|ひとばんじゅう}{話|はな}し{続|つづ}けた。", "He kept talking all night."]
  ],
  quiz: [
    { q: "\"I eat while watching TV.\"", o: ["テレビを{見|み}ながら{食|た}べる", "テレビを{見|み}るながら{食|た}べる", "{食|た}べながらテレビを{見|み}た", "テレビを{見|み}たとたん{食|た}べる"], a: 0, why: "Stem + ながら; main action last." },
    { q: "\"While it's still light\" ({明|あか}るい)", o: ["{明|あか}るいながら", "{明|あか}るいうちに", "{明|あか}るいとたん", "{明|あか}るく{始|はじ}める"], a: 1, why: "うちに = before it changes." },
    { q: "\"The moment I opened the door\"", o: ["ドアを{開|あ}けるとたん", "ドアを{開|あ}けたとたん", "ドアを{開|あ}けながら", "ドアを{開|あ}けたうちに"], a: 1, why: "とたん follows the た-form." },
    { q: "\"Finish writing\"", o: ["{書|か}き{終|お}わる", "{書|か}いて{終|お}わる", "{書|か}く{終|お}わる", "{書|か}き{始|はじ}める"], a: 0, why: "Stem + 終わる." }
  ],
  read: { title: "Saturday", lines: [
    ["{土曜日|どようび}の{朝|あさ}、コーヒーを{飲|の}みながら{新聞|しんぶん}を{読|よ}んだ。", "Saturday morning I read the paper while drinking coffee."],
    ["{天気|てんき}がいいうちに{洗濯|せんたく}をしようと{思|おも}った。", "I thought I'd do the laundry while the weather was nice."],
    ["ところが、{洗濯物|せんたくもの}を{干|ほ}したとたん、{雨|あめ}が{降|ふ}り{始|はじ}めた。", "But the moment I hung it out, it started to rain."],
    ["{午後|ごご}はずっと{家|いえ}で{本|ほん}を{読|よ}み{続|つづ}けた。", "In the afternoon I kept reading at home the whole time."],
    ["{寝|ね}ている{間|あいだ}に、{雨|あめ}はやんでいた。", "While I was asleep, the rain had stopped."]
  ]}
},
{
  id: "mama", unit: 3, title: "Leaving things as they are: まま and っぱなし", short: "まま, っぱなし, 〜ても〜ても",
  tk: "nochange", dolly: "Cure Dolly まま",
  core: "まま is a noun meaning \"the state as it is\". Whatever modifies it is the state that stays unchanged while something else happens: 「{靴|くつ}を{履|は}いたまま」 = with my shoes still on. っぱなし is the same idea with a sense of leaving it carelessly.",
  points: [
    "た-form + まま = with (the state) still in place: 「{窓|まど}を{開|あ}けたまま{寝|ね}た」.",
    "Noun + のまま: {昔|むかし}のまま (as it was long ago). Adjectives: {若|わか}いまま, {静|しず}かなまま. このまま = like this, as is.",
    "ない + まま = without ever doing: 「{言|い}えないまま{別|わか}れた」.",
    "Stem + っぱなし = left (carelessly): {電気|でんき}をつけっぱなし, ドアを{開|あ}けっぱなし.",
    "まま is a noun, so it takes に / で: このままでいい, そのままにしておいて."
  ],
  ex: [
    ["{窓|まど}を{開|あ}けたまま{寝|ね}てしまった。", "I fell asleep with the window open."],
    ["{靴|くつ}を{履|は}いたまま{入|はい}らないでください。", "Please don't come in with your shoes on."],
    ["この{町|まち}は{昔|むかし}のままだ。", "This town is just like it was long ago."],
    ["このままでいいです。", "It's fine as it is."],
    ["そのままにしておいてください。", "Please leave it as it is."],
    ["{電気|でんき}をつけっぱなしで{出|で}かけた。", "I went out and left the lights on."],
    ["{水|みず}を{出|だ}しっぱなしにしないで。", "Don't leave the water running."],
    ["{本当|ほんとう}のことを{言|い}えないまま、{彼|かれ}は{引|ひ}っ{越|こ}した。", "He moved away without my ever telling him the truth."],
    ["いつまでも{若|わか}いままでいたい。", "I want to stay young forever."],
    ["{借|か}りた{本|ほん}を{返|かえ}さないままだ。", "I still haven't returned the book I borrowed."],
    ["{一日中|いちにちじゅう}{立|た}ちっぱなしで{疲|つか}れた。", "I'm tired from standing all day."]
  ],
  quiz: [
    { q: "\"I slept with the TV on.\"", o: ["テレビをつけたまま{寝|ね}た", "テレビをつけるまま{寝|ね}た", "テレビをつけながら{寝|ね}た", "テレビがついたとたん{寝|ね}た"], a: 0, why: "た-form + まま." },
    { q: "\"Just as it was long ago\"", o: ["{昔|むかし}まま", "{昔|むかし}のまま", "{昔|むかし}なまま", "{昔|むかし}だまま"], a: 1, why: "Noun + のまま." },
    { q: "っぱなし adds a sense of", o: ["Politeness", "Leaving it carelessly", "Finishing", "Wanting"], a: 1, why: "つけっぱなし = left on." }
  ],
  read: { title: "Back home", lines: [
    ["{十年|じゅうねん}ぶりに{生|う}まれた{町|まち}に{帰|かえ}った。", "I went back to my birth town for the first time in ten years."],
    ["{駅|えき}も{商店街|しょうてんがい}も、{昔|むかし}のままだった。", "The station and the shopping street were just as they used to be."],
    ["{実家|じっか}の{私|わたし}の{部屋|へや}も、{出|で}た{時|とき}のままにしてあった。", "My room at my parents' house was left exactly as it was when I moved out."],
    ["{机|つくえ}の{上|うえ}には、{読|よ}み{終|お}わらないままの{本|ほん}があった。", "On the desk was a book I never finished reading."],
    ["このままずっとここにいたいと{思|おも}った。", "I thought I'd like to stay here like this forever."]
  ]}
}
);
