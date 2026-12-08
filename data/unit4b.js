/* Unit 4: Deeper concepts and native reading. Core ideas draw on concepts taught by Cure Dolly
   (Organic Japanese); all sentences and passages are original to this app. */
window.LESSONS.push(
{
  id: "ki-expressions", unit: 4, title: "Expressions with 気", short: "気がする, 気になる, 気にする, 気をつける",
  tk: "", dolly: "Cure Dolly 気 expressions",
  core: "気 is your mind, mood or attention, treated like a thing that can move, exist, and be placed. Once you picture it that way, the set phrases are literal: 気をつける is \"attach your attention\" (be careful), 気になる is \"something becomes your attention\" (it bothers you, you're curious), and 気がする is \"a feeling does\" (I have a feeling).",
  points: [
    "〜気がする = I have a feeling that: 「{雨|あめ}が{降|ふ}る{気|き}がする」.",
    "〜が{気|き}になる = be on your mind, bother you, be curious about. 〜を{気|き}にする = worry about, mind (you do it). {気|き}にしないで = don't worry about it.",
    "{気|き}をつける = be careful. 〜に{気|き}がつく / {気|き}づく = notice.",
    "〜が{気|き}に{入|い}る = like, be pleased with. {気|き}が{向|む}く = feel like doing.",
    "Others: {気|き}が{合|あ}う (get along), {気|き}が{短|みじか}い (short-tempered), {気|き}が{強|つよ}い (strong-willed), {気|き}が{楽|らく}になる (feel relieved), 〜に{気|き}がある (be interested in someone)."
  ],
  ex: [
    ["{今日|きょう}は{何|なに}かいいことがありそうな{気|き}がする。", "I have a feeling something good will happen today."],
    ["{彼女|かのじょ}の{言葉|ことば}がずっと{気|き}になっている。", "What she said has been on my mind the whole time."],
    ["{人|ひと}の{目|め}を{気|き}にしすぎないほうがいい。", "You'd better not worry too much about what others think."],
    ["{気|き}にしないでください。", "Please don't worry about it."],
    ["{暗|くら}いから{気|き}をつけて{帰|かえ}ってね。", "It's dark, so be careful going home."],
    ["{財布|さいふ}がないことに{気|き}がついた。", "I noticed my wallet was gone."],
    ["この{部屋|へや}、すごく{気|き}に{入|い}った。", "I really like this room."],
    ["{気|き}が{向|む}いたら{連絡|れんらく}して。", "Get in touch if you feel like it."],
    ["{彼|かれ}とは{初|はじ}めて{会|あ}った{時|とき}から{気|き}が{合|あ}う。", "I've gotten along with him since the first time we met."],
    ["{話|はな}したら、{気|き}が{楽|らく}になった。", "After talking about it, I felt relieved."],
    ["{父|ちち}は{気|き}が{短|みじか}い。", "My dad is short-tempered."],
    ["{田中|たなか}さん、{君|きみ}に{気|き}があるみたいだよ。", "Seems like Tanaka-san is into you."]
  ],
  quiz: [
    { q: "\"Be careful.\"", o: ["{気|き}をつけて", "{気|き}になって", "{気|き}に{入|い}って", "{気|き}がして"], a: 0, why: "気をつける = attach attention." },
    { q: "\"I noticed the mistake.\"", o: ["{間違|まちが}いに{気|き}がついた", "{間違|まちが}いを{気|き}にした", "{間違|まちが}いが{気|き}に{入|い}った", "{間違|まちが}いの{気|き}がする"], a: 0, why: "〜に気がつく = notice." },
    { q: "「{気|き}にしないで」 means", o: ["Don't notice", "Don't worry about it", "Don't like it", "Be careful"], a: 1, why: "気にする = to mind or worry." },
    { q: "\"I like this shirt.\"", o: ["このシャツが{気|き}に{入|い}った", "このシャツに{気|き}がついた", "このシャツを{気|き}にした", "このシャツの{気|き}が{合|あ}う"], a: 0, why: "気に入る = be pleased with." }
  ],
  read: { title: "The new café", lines: [
    ["{駅前|えきまえ}に{新|あたら}しいカフェができて、ずっと{気|き}になっていた。", "A new café opened in front of the station and I'd been curious about it."],
    ["{今日|きょう}、やっと{行|い}ってみたら、とても{気|き}に{入|い}った。", "Today I finally went, and I really liked it."],
    ["{店員|てんいん}さんとも{気|き}が{合|あ}いそうな{気|き}がする。", "I have a feeling I'll get along with the staff too."],
    ["{帰|かえ}る{時|とき}、{傘|かさ}を{忘|わす}れたことに{気|き}がついて、{取|と}りに{戻|もど}った。", "When I was leaving, I noticed I'd forgotten my umbrella and went back for it."],
    ["{気|き}が{向|む}いたら、また{行|い}こう。", "I'll go again when I feel like it."]
  ]}
},
{
  id: "double-particles", unit: 4, title: "Double particles: には, では, とは, への", short: "stacking particles",
  tk: "", dolly: "Cure Dolly double particles には では",
  core: "Particles can stack, and when they do, each keeps its own job. In 「{東京|とうきょう}には{友達|ともだち}がいる」, に marks where and は makes it the topic: \"as for in Tokyo\". Read stacked particles left to right as one job, then the next, and you never need to memorize them as new grammar.",
  points: [
    "には = (に) as for: 「{私|わたし}には{難|むずか}しい」 (for me, it's hard). では = (で) as for: 「{日本|にほん}では」 (in Japan, at least).",
    "とは = (と) as for: definitions and surprise: 「{愛|あい}とは{何|なに}か」 (what is love?), 「{君|きみ}が{来|く}るとは{思|おも}わなかった」.",
    "Particle + の to modify a noun: {母|はは}への{手紙|てがみ} (a letter to Mom), {友達|ともだち}からのプレゼント, {東京|とうきょう}での{生活|せいかつ}.",
    "にも, でも, とも = also, even: 「どこにも{行|い}かない」, 「{誰|だれ}とも{話|はな}さない」.",
    "までに = by (a deadline), vs まで = until: 「{五時|ごじ}までに{来|き}て」 vs 「{五時|ごじ}まで{待|ま}つ」."
  ],
  ex: [
    ["この{問題|もんだい}は{私|わたし}には{難|むずか}しすぎる。", "This problem is too hard for me."],
    ["{日本|にほん}では、{家|いえ}に{入|はい}る{時|とき}に{靴|くつ}を{脱|ぬ}ぐ。", "In Japan, you take off your shoes when entering a house."],
    ["{幸|しあわ}せとは{何|なん}だろう。", "What is happiness, I wonder?"],
    ["まさか{君|きみ}に{会|あ}えるとは{思|おも}わなかった。", "I never thought I'd get to see you."],
    ["{母|はは}への{手紙|てがみ}を{書|か}いた。", "I wrote a letter to my mother."],
    ["これは{友達|ともだち}からのプレゼントです。", "This is a present from a friend."],
    ["{東京|とうきょう}での{生活|せいかつ}にも{慣|な}れてきた。", "I've gotten used to life in Tokyo, too."],
    ["{週末|しゅうまつ}はどこにも{行|い}かなかった。", "I didn't go anywhere on the weekend."],
    ["{今日|きょう}は{誰|だれ}とも{話|はな}したくない。", "I don't want to talk to anyone today."],
    ["レポートは{金曜日|きんようび}までに{出|だ}してください。", "Please hand in the report by Friday."],
    ["{金曜日|きんようび}まで{待|ま}ってください。", "Please wait until Friday."],
    ["{駅|えき}までの{道|みち}を{教|おし}えてください。", "Please tell me the way to the station."]
  ],
  quiz: [
    { q: "\"A letter to my friend\"", o: ["{友達|ともだち}への{手紙|てがみ}", "{友達|ともだち}へ{手紙|てがみ}", "{友達|ともだち}には{手紙|てがみ}", "{友達|ともだち}での{手紙|てがみ}"], a: 0, why: "Particle + の to modify a noun." },
    { q: "\"Submit it by 5.\"", o: ["{五時|ごじ}まで{出|だ}して", "{五時|ごじ}までに{出|だ}して", "{五時|ごじ}には{出|だ}して only", "{五時|ごじ}での{出|だ}して"], a: 1, why: "までに = by a deadline." },
    { q: "In 「{私|わたし}には{難|むずか}しい」, に marks", o: ["The doer", "For whom it is hard", "The object", "Time"], a: 1, why: "に (to/for me) + は (topic)." },
    { q: "\"I didn't meet anyone.\"", o: ["{誰|だれ}にも{会|あ}わなかった", "{誰|だれ}にでも{会|あ}わなかった", "{誰|だれ}には{会|あ}わなかった", "{誰|だれ}への{会|あ}わなかった"], a: 0, why: "Question word + にも + negative." }
  ],
  read: { title: "A letter home", lines: [
    ["お{母|かあ}さんへ。", "Dear Mom,"],
    ["{東京|とうきょう}での{生活|せいかつ}にもだいぶ{慣|な}れました。", "I've gotten pretty used to life in Tokyo."],
    ["{会社|かいしゃ}には{優|やさ}しい{先輩|せんぱい}がいて、{仕事|しごと}は{私|わたし}には{少|すこ}し{難|むずか}しいけど、{楽|たの}しいです。", "There are kind seniors at work, and the job is a bit hard for me, but it's fun."],
    ["こんなに{早|はや}く{友達|ともだち}ができるとは{思|おも}いませんでした。", "I never thought I'd make friends so quickly."],
    ["お{母|かあ}さんからの{荷物|にもつ}、{昨日|きのう}{届|とど}きました。ありがとう。", "Your package arrived yesterday. Thank you."]
  ]}
},
{
  id: "mou-mada", unit: 4, title: "Already, still, not yet: もう and まだ", short: "もう, まだ, もう〜ない, まだ〜ない",
  tk: "", dolly: "Cure Dolly もう まだ",
  core: "もう says a change has happened (\"already\", \"anymore\"). まだ says it hasn't happened yet (\"still\", \"not yet\"). The trick is the negative: 「まだ{食|た}べていない」 (I haven't eaten yet, it may still happen) uses ている, while 「もう{食|た}べない」 is \"I won't eat anymore\". もう also means \"more\" before a number.",
  points: [
    "もう + positive = already: 「もう{食|た}べた」.",
    "もう + negative = not anymore: 「もう{好|す}きじゃない」.",
    "まだ + positive = still: 「まだ{雨|あめ}が{降|ふ}っている」.",
    "まだ + ていない = not yet: 「まだ{来|き}ていない」. Answer to 「もう{食|た}べた？」 is 「ううん、まだ」 or 「まだ{食|た}べていない」 (not まだ{食|た}べなかった).",
    "もう + number = more: もう{一|ひと}つ, もう{少|すこ}し. もう alone can also be exasperation: 「もう！」."
  ],
  ex: [
    ["もう{宿題|しゅくだい}は{終|お}わった？", "Have you finished your homework yet?"],
    ["ううん、まだ。", "No, not yet."],
    ["まだ{終|お}わっていません。", "I haven't finished yet."],
    ["もう{十時|じゅうじ}だ。{寝|ね}なきゃ。", "It's already ten. I have to go to bed."],
    ["まだ{七時|しちじ}だよ。", "It's still only seven."],
    ["あの{店|みせ}にはもう{行|い}かない。", "I'm not going to that shop anymore."],
    ["{彼|かれ}はまだ{学生|がくせい}です。", "He's still a student."],
    ["もう{少|すこ}し{待|ま}ってください。", "Please wait a little longer."],
    ["もう{一度|いちど}{言|い}ってください。", "Please say it once more."],
    ["もう{痛|いた}くない。", "It doesn't hurt anymore."],
    ["まだ{雨|あめ}が{降|ふ}っている。", "It's still raining."],
    ["もう、{知|し}らない！", "Ugh, I don't care anymore!"]
  ],
  quiz: [
    { q: "\"I haven't eaten yet.\"", o: ["まだ{食|た}べていない", "まだ{食|た}べなかった", "もう{食|た}べない", "もう{食|た}べた"], a: 0, why: "まだ + ていない = not yet." },
    { q: "\"I don't smoke anymore.\"", o: ["まだたばこを{吸|す}わない", "もうたばこを{吸|す}わない", "もうたばこを{吸|す}った", "まだたばこを{吸|す}っている"], a: 1, why: "もう + negative = not anymore." },
    { q: "\"One more, please.\"", o: ["まだ{一|ひと}つください", "もう{一|ひと}つください", "もう{一|ひと}つじゃない", "まだ{一|ひと}つだけ"], a: 1, why: "もう + number = more." }
  ],
  read: { title: "Waiting for a friend", lines: [
    ["{約束|やくそく}の{時間|じかん}はもう{過|す}ぎている。", "The time we agreed on has already passed."],
    ["{友達|ともだち}はまだ{来|き}ていない。", "My friend still hasn't come."],
    ["メールを{送|おく}ったが、まだ{返事|へんじ}がない。", "I sent a message, but there's no reply yet."],
    ["もう{少|すこ}し{待|ま}って{来|こ}なかったら、{一人|ひとり}で{行|い}こう。", "If I wait a bit longer and they don't come, I'll go alone."],
    ["と{思|おも}ったら、{友達|ともだち}が{走|はし}ってきた。「ごめん、もう{二度|にど}と{遅|おく}れないから！」", "Just then my friend came running. \"Sorry, I'll never be late again!\""]
  ]}
},
{
  id: "nante-nanka", unit: 4, title: "Downplaying: なんか, なんて, など", short: "things like, the likes of",
  tk: "", dolly: "Cure Dolly なんか なんて",
  core: "など lists examples (\"and so on\"). In speech it softens to なんか and なんて, which can still mean \"things like\" but very often add an attitude: making light of something, or of yourself. 「{私|わたし}なんか」 is \"someone like me\". 「{勉強|べんきょう}なんて{嫌|きら}い」 is \"studying and stuff, I hate it\".",
  points: [
    "など = and so on, such as (neutral, written): 「りんごやみかんなど」.",
    "なんか = like, something like (casual): 「お{茶|ちゃ}なんかどう？」 (how about some tea or something?).",
    "なんか / なんて for dismissal or humility: 「{私|わたし}なんかには{無理|むり}だ」, 「お{化|ば}けなんていない」.",
    "なんて + sentence = surprise: 「こんなところで{会|あ}うなんて！」 (Fancy meeting you here!).",
    "なんか at the start of a sentence = somehow, kind of: 「なんか{疲|つか}れた」."
  ],
  ex: [
    ["{冷蔵庫|れいぞうこ}に{卵|たまご}や{牛乳|ぎゅうにゅう}などがある。", "There are eggs, milk and so on in the fridge."],
    ["{飲|の}み{物|もの}なんかいかがですか。", "How about a drink or something?"],
    ["{私|わたし}なんか、まだまだです。", "Someone like me still has a long way to go."],
    ["お{化|ば}けなんていないよ。", "There's no such thing as ghosts."],
    ["{宿題|しゅくだい}なんか{忘|わす}れて、{遊|あそ}ぼうよ。", "Forget homework and stuff. Let's go have fun."],
    ["こんなところで{会|あ}うなんて、びっくりした。", "I was surprised to run into you in a place like this."],
    ["{彼|かれ}が{嘘|うそ}をつくなんて{信|しん}じられない。", "I can't believe he'd lie."],
    ["なんか、{今日|きょう}は{疲|つか}れた。", "I'm kind of tired today."],
    ["{虫|むし}なんか{怖|こわ}くない。", "I'm not scared of bugs or anything."],
    ["{映画|えいが}なんてどう？", "How about a movie or something?"]
  ],
  quiz: [
    { q: "\"Someone like me can't do it.\"", o: ["{私|わたし}なんかにはできない", "{私|わたし}などがある", "{私|わたし}なんてどう", "{私|わたし}にはなんかない"], a: 0, why: "なんか for humble downplaying." },
    { q: "「{会|あ}えるなんて！」 expresses", o: ["A list", "Surprise", "A request", "Doubt about meeting"], a: 1, why: "Sentence + なんて = surprise." },
    { q: "Most neutral, written \"and so on\"", o: ["なんか", "なんて", "など", "なんだ"], a: 2, why: "など is neutral." }
  ],
  read: { title: "Sunday plans", lines: [
    ["「{日曜日|にちようび}、{映画|えいが}なんかどう？」と{友達|ともだち}に{聞|き}かれた。", "My friend asked, \"How about a movie or something on Sunday?\""],
    ["{私|わたし}はホラー{映画|えいが}なんて{怖|こわ}くないと{言|い}った。", "I said I'm not scared of horror movies or anything."],
    ["でも{本当|ほんとう}は、お{化|ば}けなんかが{出|で}てくるのは{苦手|にがて}だ。", "But honestly, I'm not good with ghosts and stuff showing up."],
    ["{映画|えいが}の{後|あと}、{一人|ひとり}で{帰|かえ}るなんて{絶対|ぜったい}{無理|むり}だ。", "Going home alone after the movie? Absolutely no way."]
  ]}
},
{
  id: "compound-verbs", unit: 4, title: "Compound verbs: かける, きる, 直す, 合う", short: "stem + helper verb",
  tk: "", dolly: "Cure Dolly かける compound verbs",
  core: "Japanese makes new verbs by putting a verb stem in front of a second verb that adds a shade of meaning. The second verb keeps its own idea: かける (hang, start toward), きる (cut, finish completely), 直す (fix, redo), 合う (match, do together). If you know the helper's basic meaning, you can read compounds you've never seen.",
  points: [
    "Stem + かける = start to, half-done: {読|よ}みかけの{本|ほん}, {言|い}いかけてやめた. {話|はな}しかける = start talking to someone.",
    "Stem + きる = do completely: {食|た}べきる, {使|つか}いきる. Stem + きれない = can't do it all: {数|かぞ}えきれない.",
    "Stem + {直|なお}す = redo: {書|か}き{直|なお}す, {考|かんが}え{直|なお}す.",
    "Stem + {合|あ}う = do to each other: {話|はな}し{合|あ}う, {助|たす}け{合|あ}う.",
    "Also: stem + {出|だ}す (burst out), {込|こ}む (into), {過|す}ぎる (too much, from Unit 3), {忘|わす}れる (forget to): {言|い}い{忘|わす}れる."
  ],
  ex: [
    ["{知|し}らない{人|ひと}に{話|はな}しかけられた。", "A stranger started talking to me."],
    ["{彼女|かのじょ}は{何|なに}か{言|い}いかけて、やめた。", "She started to say something, then stopped."],
    ["{机|つくえ}の{上|うえ}に{読|よ}みかけの{本|ほん}がある。", "There's a half-read book on the desk."],
    ["{一人|ひとり}でピザを{全部|ぜんぶ}{食|た}べきった。", "I ate the whole pizza by myself."],
    ["{空|そら}には{数|かぞ}えきれないほどの{星|ほし}があった。", "There were more stars in the sky than I could count."],
    ["{作文|さくぶん}を{書|か}き{直|なお}した。", "I rewrote my essay."],
    ["もう{一度|いちど}{考|かんが}え{直|なお}してください。", "Please reconsider."],
    ["{家族|かぞく}でよく{話|はな}し{合|あ}った。", "We talked it over as a family."],
    ["{困|こま}った{時|とき}は{助|たす}け{合|あ}おう。", "Let's help each other when we're in trouble."],
    ["{大事|だいじ}なことを{言|い}い{忘|わす}れた。", "I forgot to mention something important."],
    ["{子供|こども}が{急|きゅう}に{泣|な}き{出|だ}した。", "The child suddenly burst into tears."]
  ],
  quiz: [
    { q: "\"Rewrite\"", o: ["{書|か}き{直|なお}す", "{書|か}きかける", "{書|か}ききる", "{書|か}き{合|あ}う"], a: 0, why: "直す = redo." },
    { q: "{数|かぞ}えきれない means", o: ["Can't count at all", "Too many to count", "Finished counting", "Started counting"], a: 1, why: "きれない = can't do completely." },
    { q: "\"Discuss together\"", o: ["{話|はな}しかける", "{話|はな}し{合|あ}う", "{話|はな}しきる", "{話|はな}し{出|だ}す"], a: 1, why: "合う = do mutually." }
  ],
  read: { title: "Writing a speech", lines: [
    ["{結婚式|けっこんしき}のスピーチを{頼|たの}まれた。", "I was asked to give a speech at a wedding."],
    ["{何度|なんど}も{書|か}き{直|なお}したが、なかなか{書|か}ききれない。", "I rewrote it many times, but I just can't finish it."],
    ["{友達|ともだち}と{話|はな}し{合|あ}って、{短|みじか}くすることにした。", "I talked it over with a friend and decided to make it short."],
    ["{当日|とうじつ}、{緊張|きんちょう}して{一度|いちど}{言|い}いかけた{言葉|ことば}を{忘|わす}れてしまったが、みんな{笑|わら}って{拍手|はくしゅ}してくれた。", "On the day, I was nervous and forgot a line halfway through, but everyone laughed and applauded."]
  ]}
},
{
  id: "long-sentences", unit: 4, title: "Reading long sentences", short: "find the core, then unwrap the modifiers",
  tk: "", dolly: "Cure Dolly sentence structure analysis",
  core: "A long Japanese sentence is still a small core sentence, with modifiers packed in front of its nouns. Read it backward: find the final verb, find its が-subject (often hidden) and its を/に pieces, then unwrap each noun's modifier. In a modifying clause, が often turns into の: 「{母|はは}の{作|つく}った{料理|りょうり}」 = the food Mom made.",
  points: [
    "Step 1: find the last verb or adjective. That's the core.",
    "Step 2: find what it connects to with が, を, に. Ask \"who / what?\" even when it's unspoken.",
    "Step 3: everything right before a noun describes that noun. Bracket it: [{昨日|きのう}{駅|えき}で{会|あ}った]{人|ひと}.",
    "In modifying clauses, が can become の: {私|わたし}の{好|す}きな{歌|うた} = {私|わたし}が{好|す}きな{歌|うた}.",
    "Clauses chain with て, stem, ので, が and けど. Split at each one and read the pieces in order."
  ],
  ex: [
    ["{母|はは}の{作|つく}った{料理|りょうり}が{一番|いちばん}おいしい。", "The food my mom makes is the best."],
    ["{昨日|きのう}{駅|えき}で{会|あ}った{人|ひと}は{先生|せんせい}の{息子|むすこ}さんだった。", "The person I met at the station yesterday was the teacher's son."],
    ["{私|わたし}が{子供|こども}の{頃|ころ}に{住|す}んでいた{家|いえ}は、もうない。", "The house I lived in as a child is gone now."],
    ["{日本語|にほんご}を{勉強|べんきょう}している{人|ひと}の{多|おお}くは、アニメがきっかけで{始|はじ}めたそうだ。", "I hear many people studying Japanese started because of anime."],
    ["{友達|ともだち}が{教|おし}えてくれた{店|みせ}は、{思|おも}ったより{安|やす}くて{驚|おどろ}いた。", "The shop my friend told me about was cheaper than I expected, which surprised me."],
    ["{雨|あめ}の{日|ひ}に{傘|かさ}を{持|も}たずに{出|で}かけた{私|わたし}が{悪|わる}い。", "It's my fault for going out without an umbrella on a rainy day."],
    ["{彼|かれ}が{書|か}いた{小説|しょうせつ}は、{多|おお}くの{国|くに}で{翻訳|ほんやく}されている。", "The novel he wrote has been translated in many countries."],
    ["{去年|きょねん}{行|い}けなかった{祭|まつ}りに、{今年|ことし}こそ{行|い}きたいと{思|おも}っている。", "I'm thinking that this year, for sure, I want to go to the festival I couldn't go to last year."],
    ["{先生|せんせい}が{言|い}っていたことの{意味|いみ}が、やっと{分|わ}かった。", "I finally understood the meaning of what the teacher had been saying."],
    ["{誰|だれ}も{知|し}らない{小|ちい}さな{村|むら}に、{有名|ゆうめい}な{画家|がか}が{住|す}んでいた。", "A famous painter lived in a small village nobody knew about."]
  ],
  quiz: [
    { q: "In 「{母|はは}の{作|つく}った{料理|りょうり}」, の works like", o: ["が (subject of 作った)", "を", "Possession only", "で"], a: 0, why: "In modifying clauses, が can become の." },
    { q: "Core of 「{昨日|きのう}{会|あ}った{人|ひと}は{先生|せんせい}だった」", o: ["{昨日|きのう}{会|あ}った", "{人|ひと}は{先生|せんせい}だった", "{会|あ}った{人|ひと}", "{昨日|きのう}は{先生|せんせい}"], a: 1, why: "The final predicate and its topic." },
    { q: "\"The book I bought yesterday\"", o: ["{昨日|きのう}{買|か}った{本|ほん}", "{本|ほん}{昨日|きのう}{買|か}った", "{昨日|きのう}の{本|ほん}を{買|か}った", "{買|か}った{昨日|きのう}{本|ほん}"], a: 0, why: "Modifier goes in front of the noun." }
  ],
  read: { title: "The painter's village", lines: [
    ["{山|やま}の{奥|おく}にある{誰|だれ}も{知|し}らない{小|ちい}さな{村|むら}に、ある{画家|がか}が{住|す}んでいた。", "In a small village deep in the mountains that nobody knew of, there lived a certain painter."],
    ["{彼|かれ}が{毎朝|まいあさ}{窓|まど}から{見|み}ていた{景色|けしき}は、{後|のち}に{世界中|せかいじゅう}で{知|し}られる{絵|え}になった。", "The view he looked at from his window each morning later became a painting known around the world."],
    ["{村|むら}の{人|ひと}たちは、{彼|かれ}が{有名|ゆうめい}な{画家|がか}だということを{最後|さいご}まで{知|し}らなかったそうだ。", "They say the villagers never knew, to the end, that he was a famous painter."],
    ["{彼|かれ}の{住|す}んでいた{家|いえ}は、{今|いま}では{小|ちい}さな{美術館|びじゅつかん}になっている。", "The house he lived in has now become a small museum."]
  ]}
},
{
  id: "native-news", unit: 4, title: "Native reading: a news article", short: "formal style in context",
  tk: "", dolly: "Cure Dolly reading native Japanese",
  core: "News Japanese packs everything from this course into dense, formal sentences: である-style, stem connectives, receptive verbs, and long modifiers. Use the long-sentence method: find the core, then unwrap. Read the article first, then check the line-by-line translation.",
  points: [
    "Headlines drop particles and verbs: 「{東京|とうきょう}で{大雪|おおゆき}　{交通|こうつう}に{影響|えいきょう}」.",
    "News uses the receptive for neutral reporting: {行|おこな}われた, {発表|はっぴょう}された, {見|み}られる.",
    "とみられる / とされる = it is believed / said to be. によると = according to.",
    "Stem connectives instead of て: {降|ふ}り, {止|と}まり, {遅|おく}れ."
  ],
  ex: [
    ["{東京|とうきょう}で{大雪|おおゆき}、{交通|こうつう}に{影響|えいきょう}。", "Heavy snow in Tokyo affects transport."],
    ["{気象庁|きしょうちょう}によると、{雪|ゆき}は{明日|あした}の{朝|あさ}まで{続|つづ}く{見込|みこ}みだ。", "According to the Meteorological Agency, the snow is expected to continue until tomorrow morning."],
    ["{一部|いちぶ}の{電車|でんしゃ}が{止|と}まり、{多|おお}くの{人|ひと}が{駅|えき}で{待|ま}たされた。", "Some trains stopped, and many people were kept waiting at stations."],
    ["{会議|かいぎ}は{来月|らいげつ}{行|おこな}われる{予定|よてい}である。", "The meeting is scheduled to be held next month."],
    ["{新|あたら}しい{制度|せいど}が{発表|はっぴょう}された。", "A new system was announced."],
    ["{原因|げんいん}は{電気系統|でんきけいとう}の{故障|こしょう}とみられる。", "The cause is believed to be a fault in the electrical system."],
    ["{政府|せいふ}は{対策|たいさく}を{急|いそ}ぐ{方針|ほうしん}だ。", "The government plans to hurry its countermeasures."],
    ["{観光客|かんこうきゃく}の{数|かず}は{過去|かこ}{最高|さいこう}となった。", "The number of tourists reached a record high."]
  ],
  quiz: [
    { q: "「〜とみられる」 means", o: ["It is believed to be", "It was seen", "It looks delicious", "I want to see"], a: 0, why: "とみられる is a neutral news hedge." },
    { q: "「{気象庁|きしょうちょう}によると」", o: ["Because of the agency", "According to the agency", "Depending on the agency", "By the agency"], a: 1, why: "によると = according to." },
    { q: "Why does news use 「{発表|はっぴょう}された」?", o: ["It's casual", "Receptive form reports events neutrally", "It's the potential form", "It's causative"], a: 1, why: "The receptive keeps the focus on the event." }
  ],
  read: { title: "News: Heavy snow in Tokyo", lines: [
    ["{八日|ようか}、{東京都心|とうきょうとしん}で{今年|ことし}{初|はじ}めての{本格的|ほんかくてき}な{雪|ゆき}が{降|ふ}り、{各地|かくち}で{交通|こうつう}が{乱|みだ}れた。", "On the 8th, central Tokyo saw its first proper snow of the year, and transport was disrupted in many places."],
    ["JRや{私鉄|してつ}の{一部|いちぶ}の{路線|ろせん}で{運転|うんてん}が{見合|みあ}わせられ、{帰宅|きたく}ラッシュの{時間|じかん}{帯|たい}には{駅|えき}に{長|なが}い{列|れつ}ができた。", "Service was suspended on some JR and private lines, and long lines formed at stations during the evening rush."],
    ["{気象庁|きしょうちょう}によると、{雪|ゆき}は{九日|ここのか}の{朝|あさ}まで{続|つづ}く{見込|みこ}みで、{路面|ろめん}の{凍結|とうけつ}に{注意|ちゅうい}するよう{呼|よ}びかけている。", "According to the Meteorological Agency, the snow is expected to continue until the morning of the 9th, and it is urging caution about icy roads."],
    ["また、{雪|ゆき}で{転|ころ}んでけがをした{人|ひと}も{多|おお}く、{消防|しょうぼう}によると{十人以上|じゅうにんいじょう}が{病院|びょういん}に{運|はこ}ばれたという。", "Many people also fell and were injured, and according to the fire department more than ten were taken to hospital."]
  ]}
},
{
  id: "native-story", unit: 4, title: "Native reading: a short story", short: "narrative style, inner thoughts",
  tk: "", dolly: "Cure Dolly reading native Japanese",
  core: "Fiction mixes plain-form narration with characters' speech in every register you've learned: casual, polite and keigo. Thoughts appear in plain form, often without と{思|おも}った. Notice who is speaking and how the speech style tells you their relationship.",
  points: [
    "Narration is usually plain past: 〜た, 〜ていた, 〜のだった (explanatory).",
    "Inner thoughts can appear bare: 「どうしよう。」 with no quote marker.",
    "Speech style shows relationships: a shopkeeper's keigo vs. a friend's casual speech.",
    "Watch for omitted subjects. Ask \"who did this?\" at every verb."
  ],
  ex: [
    ["{雨|あめ}の{音|おと}で{目|め}が{覚|さ}めた。", "I woke to the sound of rain."],
    ["{時計|とけい}を{見|み}ると、もう{九時|くじ}を{過|す}ぎていた。", "When I looked at the clock, it was already past nine."],
    ["しまった。{寝坊|ねぼう}した。", "Oh no. I overslept."],
    ["{慌|あわ}てて{家|いえ}を{飛|と}び{出|だ}したが、{傘|かさ}を{忘|わす}れたことに{気|き}がついた。", "I rushed out of the house, but noticed I'd forgotten my umbrella."],
    ["「よかったら、{入|はい}っていきませんか。」", "\"If you like, won't you come under (my umbrella)?\""],
    ["{振|ふ}り{向|む}くと、{見|み}{知|し}らぬ{女性|じょせい}が{微笑|ほほえ}んでいた。", "When I turned around, a woman I didn't know was smiling."],
    ["それが{彼女|かのじょ}との{出会|であ}いだったのだ。", "That was how I met her."],
    ["{今|いま}でも、{雨|あめ}が{降|ふ}るたびにあの{日|ひ}のことを{思|おも}い{出|だ}す。", "Even now, whenever it rains, I remember that day."]
  ],
  quiz: [
    { q: "「しまった。」 here expresses", o: ["Closing something", "Realizing a mistake (Oh no!)", "Putting something away", "Finishing"], a: 1, why: "しまった = oh no (from しまう)." },
    { q: "「{見|み}{知|し}らぬ」 means", o: ["Well known", "Unfamiliar, a stranger", "Seen and known", "Don't look"], a: 1, why: "ぬ is the old negative: not known by sight." },
    { q: "「〜たびに」 means", o: ["Every time", "While traveling", "Until", "Instead of"], a: 0, why: "たびに = each time." }
  ],
  read: { title: "Story: The umbrella", lines: [
    ["{雨|あめ}の{音|おと}で{目|め}が{覚|さ}めた。{時計|とけい}を{見|み}ると、もう{九時|くじ}を{過|す}ぎていた。", "I woke to the sound of rain. When I looked at the clock, it was already past nine."],
    ["{慌|あわ}てて{家|いえ}を{飛|と}び{出|だ}したが、{駅|えき}に{着|つ}く{前|まえ}に{傘|かさ}を{忘|わす}れたことに{気|き}がついた。", "I rushed out of the house, but before reaching the station I noticed I'd forgotten my umbrella."],
    ["{戻|もど}る{時間|じかん}はない。{濡|ぬ}れるのを{覚悟|かくご}して{走|はし}り{出|だ}そうとした、その{時|とき}だった。", "There was no time to go back. Just as I was about to start running, resigned to getting wet."],
    ["「よかったら、{駅|えき}まで{入|はい}っていきませんか。」{振|ふ}り{向|む}くと、{見|み}{知|し}らぬ{女性|じょせい}が{青|あお}い{傘|かさ}を{差|さ}し{出|だ}して{微笑|ほほえ}んでいた。", "\"If you like, won't you share my umbrella to the station?\" When I turned, a woman I'd never seen was holding out a blue umbrella and smiling."],
    ["それが{妻|つま}との{出会|であ}いだった。{今|いま}でも{雨|あめ}が{降|ふ}るたびに、あの{青|あお}い{傘|かさ}を{思|おも}い{出|だ}すのだ。", "That was how I met my wife. Even now, every time it rains, I remember that blue umbrella."]
  ]}
}
);
