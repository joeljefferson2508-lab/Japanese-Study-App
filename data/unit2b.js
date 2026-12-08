/* Unit 2: Essential grammar (part 2). See unit2a.js for sources and the cumulative rule. */
window.LESSONS.push(
{
  id: "must-may", unit: 2, title: "Must, may, and must not", short: "なければ, てもいい, てはいけない",
  tk: "must", dolly: "Cure Dolly てもいい てはいけない",
  core: "Japanese doesn't have a word for \"must\". It says \"if you don't do it, it won't go well\": なければならない. Permission works the same way: \"even if you do it, it's fine\" (てもいい). Prohibition is \"as for doing it, it's no good\" (てはいけない). Read them literally and they make sense.",
  points: [
    "Must: ない → なければならない or なければいけない. Casual: なきゃ or なくちゃ (the rest is dropped). Also ないとだめ.",
    "May: て-form + もいい = it's OK to. 「{入|はい}ってもいいですか」 = may I come in?",
    "Don't have to: ない → なくてもいい. 「{来|こ}なくてもいい」 = you don't have to come.",
    "Must not: て-form + はいけない / はだめ. Casual: ちゃだめ / じゃだめ. 「ここで{写真|しゃしん}を{撮|と}ってはいけません」.",
    "ても alone means \"even if\": 「{雨|あめ}が{降|ふ}っても{行|い}く」 = I'll go even if it rains."
  ],
  ex: [
    ["{毎日|まいにち}{勉強|べんきょう}しなければならない。", "I have to study every day."],
    ["もう{帰|かえ}らなきゃ。", "I've got to go home now."],
    ["{明日|あした}は{早|はや}く{起|お}きなくちゃ。", "I have to get up early tomorrow."],
    ["{窓|まど}を{開|あ}けてもいいですか。", "May I open the window?"],
    ["{全部|ぜんぶ}{食|た}べなくてもいいよ。", "You don't have to eat it all."],
    ["ここでたばこを{吸|す}ってはいけません。", "You must not smoke here."],
    ["{教室|きょうしつ}で{寝|ね}ちゃだめ。", "No sleeping in class."],
    ["{薬|くすり}を{飲|の}まないとだめだよ。", "You have to take your medicine."],
    ["{雨|あめ}が{降|ふ}っても、{試合|しあい}はあります。", "Even if it rains, the game is on."],
    ["{高|たか}くても{買|か}う。", "I'll buy it even if it's expensive."],
    ["{宿題|しゅくだい}をしなければ、{遊|あそ}んではいけない。", "If you don't do your homework, you can't play."],
    ["{日本語|にほんご}で{話|はな}さなくてもいいですか。", "Is it OK if I don't speak in Japanese?"]
  ],
  quiz: [
    { q: "\"I have to go.\"", o: ["{行|い}かなければならない", "{行|い}ってもいい", "{行|い}ってはいけない", "{行|い}かなくてもいい"], a: 0, why: "なければならない = must." },
    { q: "\"You don't have to wait.\"", o: ["{待|ま}たなくてもいい", "{待|ま}ってはだめ", "{待|ま}たなきゃ", "{待|ま}ってもいい"], a: 0, why: "なくてもいい = don't have to." },
    { q: "\"May I sit here?\"", o: ["ここに{座|すわ}ってはいけませんか", "ここに{座|すわ}ってもいいですか", "ここに{座|すわ}らなければなりませんか", "ここに{座|すわ}らなくちゃ"], a: 1, why: "てもいい = may." },
    { q: "なくちゃ is short for", o: ["なくてはいけない", "なくてもいい", "ないでください", "なかった"], a: 0, why: "なくちゃ = なくては(いけない)." }
  ],
  read: { title: "Library rules", lines: [
    ["{図書館|としょかん}では{静|しず}かにしなければなりません。", "In the library you have to be quiet."],
    ["{飲|の}み{物|もの}は{飲|の}んでもいいですが、{食|た}べ{物|もの}を{食|た}べてはいけません。", "You may have drinks, but you must not eat food."],
    ["{本|ほん}は{二週間|にしゅうかん}で{返|かえ}さなければなりません。", "Books must be returned within two weeks."],
    ["{電話|でんわ}で{話|はな}してはいけません。", "No talking on the phone."],
    ["カードがなくても、{本|ほん}を{読|よ}むことはできます。", "Even without a card, you can read books."]
  ]}
},
{
  id: "desire-volitional", unit: 2, title: "Wanting and suggesting", short: "たい, ほしい, よう, ましょう",
  tk: "desire", dolly: "Cure Dolly たい ほしい want",
  core: "たい turns a verb into an い-adjective of desire. The wanted thing can be the subject, as in 「{水|みず}が{飲|の}みたい」 (water is drink-want-y), just like 好き. Japanese also avoids stating other people's feelings directly, so たい and ほしい are mostly for \"I\" and \"you?\".",
  points: [
    "Verb stem + たい = want to: {食|た}べたい, {行|い}きたい. It conjugates like an い-adjective: たくない, たかった.",
    "ほしい = want (a thing): 「{車|くるま}がほしい」. て-form + ほしい = want someone to do: 「{来|き}てほしい」.",
    "For other people, use たがる / ほしがる (shows signs of wanting) or quote them: 「{田中|たなか}さんは{行|い}きたがっている」.",
    "Volitional (let's / I think I'll): る-verbs: る → よう ({食|た}べよう). う-verbs: o-row + う ({行|い}こう, {飲|の}もう). する → しよう, {来|く}る → {来|こ}よう. Polite: ましょう.",
    "Suggestions: ましょうか (shall I/we?), ませんか (won't you?), たらどう (why not...?), ばいい (you just need to)."
  ],
  ex: [
    ["{日本|にほん}に{行|い}きたい。", "I want to go to Japan."],
    ["{今日|きょう}は{何|なに}も{食|た}べたくない。", "I don't want to eat anything today."],
    ["{水|みず}が{飲|の}みたいです。", "I'd like to drink some water."],
    ["{新|あたら}しいパソコンがほしい。", "I want a new computer."],
    ["もっとゆっくり{話|はな}してほしい。", "I want you to speak more slowly."],
    ["{一緒|いっしょ}に{行|い}こう。", "Let's go together."],
    ["{昼|ひる}ご{飯|はん}を{食|た}べましょう。", "Let's eat lunch."],
    ["{荷物|にもつ}を{持|も}ちましょうか。", "Shall I carry your bags?"],
    ["{今度|こんど}、{映画|えいが}を{見|み}に{行|い}きませんか。", "Won't you go see a movie sometime?"],
    ["{疲|つか}れているなら、{休|やす}んだらどう？", "If you're tired, why not rest?"],
    ["{分|わ}からなければ、{先生|せんせい}に{聞|き}けばいい。", "If you don't get it, just ask the teacher."],
    ["{子供|こども}はゲームをしたがる。", "Kids always want to play games."]
  ],
  quiz: [
    { q: "\"I didn't want to go.\"", o: ["{行|い}きたいなかった", "{行|い}きたくなかった", "{行|い}かないたかった", "{行|い}きたくないだった"], a: 1, why: "たい conjugates like an い-adjective." },
    { q: "Volitional of {飲|の}む", o: ["{飲|の}みよう", "{飲|の}もう", "{飲|の}むよう", "{飲|の}まう"], a: 1, why: "う-verb: o-row + う." },
    { q: "\"I want you to come.\"", o: ["{来|き}たい", "{来|き}てほしい", "{来|く}るほしい", "{来|こ}よう"], a: 1, why: "て + ほしい = want someone to." },
    { q: "Polite invitation: \"Won't you eat with me?\"", o: ["{一緒|いっしょ}に{食|た}べませんか", "{一緒|いっしょ}に{食|た}べたいですか", "{一緒|いっしょ}に{食|た}べてほしい", "{一緒|いっしょ}に{食|た}べなくちゃ"], a: 0, why: "ませんか is a soft invitation." }
  ],
  read: { title: "Weekend plans", lines: [
    ["A：{週末|しゅうまつ}、{何|なに}がしたい？", "What do you want to do this weekend?"],
    ["B：{海|うみ}に{行|い}きたいな。", "I'd like to go to the beach."],
    ["A：いいね。{車|くるま}で{行|い}こうか。", "Sounds good. Shall we go by car?"],
    ["B：うん。お{弁当|べんとう}を{作|つく}ろう。", "Yeah. Let's make bento."],
    ["A：{雨|あめ}だったら、どうする？", "What if it rains?"],
    ["B：{雨|あめ}なら、{家|うち}で{映画|えいが}を{見|み}ればいいよ。", "If it rains, we can just watch a movie at home."]
  ]}
},
{
  id: "quoting", unit: 2, title: "Quoting and thinking: と and って", short: "と言う, と思う, って",
  tk: "actionclause", dolly: "Cure Dolly と quotation particle",
  core: "と wraps a whole sentence up as a quote and hands it to a verb like 言う (say) or 思う (think). Everything inside the quote keeps its own grammar; と is the boundary. って is the casual version, and it is used everywhere in speech.",
  points: [
    "Direct quote: 「…」と{言|い}った. Indirect quote: plain form + と{言|い}った. 「{田中|たなか}さんは{来|こ}ないと{言|い}った」.",
    "Nouns and な-adjectives need だ before と: 「{学生|がくせい}だと{言|い}った」.",
    "Thoughts: plain form + と{思|おも}う = I think that... 「{雨|あめ}が{降|ふ}ると{思|おも}う」. Volitional + と{思|おも}う = I'm thinking of doing: 「{行|い}こうと{思|おも}う」.",
    "For what you're thinking right now, use と{思|おも}っている. For other people's thoughts, use と{思|おも}っている or と{言|い}っていた.",
    "って replaces と in casual speech, and often the verb disappears: 「{田中|たなか}さん、{来|こ}ないって」 = (they said) Tanaka isn't coming."
  ],
  ex: [
    ["{先生|せんせい}は「{静|しず}かにして」と{言|い}った。", "The teacher said, \"Be quiet, please.\""],
    ["{田中|たなか}さんは{明日|あした}{来|こ}ないと{言|い}っていました。", "Tanaka-san said he isn't coming tomorrow."],
    ["{明日|あした}は{雨|あめ}だと{思|おも}います。", "I think it'll rain tomorrow."],
    ["この{本|ほん}は{面白|おもしろ}いと{思|おも}う。", "I think this book is interesting."],
    ["{日本|にほん}に{行|い}こうと{思|おも}っています。", "I'm thinking of going to Japan."],
    ["{何|なん}と{言|い}いましたか。", "What did you say?"],
    ["「ありがとう」って{言|い}った。", "I said \"thank you.\""],
    ["{山田|やまだ}さん、{今日|きょう}{休|やす}みだって。", "(I heard) Yamada-san is off today."],
    ["{彼|かれ}が{犯人|はんにん}だとは{思|おも}わない。", "I don't think he's the culprit."],
    ["{田中|たなか}さん、{早|はや}く{帰|かえ}りたいって。", "Tanaka-san says she wants to go home early."],
    ["{行|い}くかどうか{考|かんが}えている。", "I'm thinking about whether to go."],
    ["{友達|ともだち}が{試験|しけん}は{難|むずか}しかったと{言|い}っていた。", "My friend said the exam was hard."]
  ],
  quiz: [
    { q: "\"I think he's a student.\"", o: ["{学生|がくせい}と{思|おも}う", "{学生|がくせい}だと{思|おも}う", "{学生|がくせい}のと{思|おも}う", "{学生|がくせい}なと{思|おも}う"], a: 1, why: "A noun needs だ before と." },
    { q: "\"I'm thinking of studying.\"", o: ["{勉強|べんきょう}すると{思|おも}う", "{勉強|べんきょう}しようと{思|おも}う", "{勉強|べんきょう}したいと{言|い}う", "{勉強|べんきょう}しろと{思|おも}う"], a: 1, why: "Volitional + と思う = thinking of doing." },
    { q: "Casual: \"(He says) he's coming.\"", o: ["{来|く}るって", "{来|く}るだと", "{来|く}るの", "{来|く}るか"], a: 0, why: "って = I hear / they said." },
    { q: "In 「{来|こ}ないと{言|い}った」, と marks", o: ["\"and\"", "a conditional", "the end of a quote", "the topic"], a: 2, why: "と closes off the quoted sentence." }
  ],
  read: { title: "Rumors", lines: [
    ["{今日|きょう}、{田中|たなか}さんが「{来月|らいげつ}、{会社|かいしゃ}をやめる」と{言|い}いました。", "Today Tanaka-san said, \"I'm quitting the company next month.\""],
    ["{山田|やまだ}さんは{冗談|じょうだん}だと{思|おも}っています。", "Yamada-san thinks it's a joke."],
    ["でも、{私|わたし}は{本当|ほんとう}だと{思|おも}う。", "But I think it's true."],
    ["{田中|たなか}さんは{前|まえ}から{留学|りゅうがく}したいと{言|い}っていたから。", "Because Tanaka-san has been saying for a while that he wants to study abroad."],
    ["{後|あと}で{聞|き}いたら、「{本当|ほんとう}だよ。イギリスに{行|い}くんだ」って。", "When I asked later, he said, \"It's true. I'm going to the UK.\""]
  ]}
},
{
  id: "to-iu", unit: 2, title: "Defining things: という and って", short: "called, about, the fact that",
  tk: "define", dolly: "Cure Dolly という って",
  core: "という is literally \"that is called\". It lets a whole quote or idea describe a noun. Once you see it as quote + 言う used as a describer, every use falls into place: names, contents, \"the fact that\", and the topic marker って.",
  points: [
    "Naming: 「さくらという{店|みせ}」 = a shop called Sakura. 「これは{何|なん}という{花|はな}？」 = what's this flower called?",
    "Content: 「{明日|あした}{試験|しけん}があるというメール」 = an email saying there's an exam tomorrow.",
    "ということ turns a sentence into \"the fact that...\": 「{日本語|にほんご}が{難|むずか}しいということは{知|し}っている」.",
    "って can act like は for a topic you want to explain or define: 「{友達|ともだち}って{何|なん}だろう」 = what is a friend, anyway?",
    "Casual speech shortens という to っていう or って: 「{田中|たなか}って{人|ひと}」 = a person called Tanaka."
  ],
  ex: [
    ["「{花子|はなこ}」という{人|ひと}を{知|し}っていますか。", "Do you know someone called Hanako?"],
    ["これは{何|なん}という{料理|りょうり}ですか。", "What is this dish called?"],
    ["{富士|ふじ}という{山|やま}は{日本|にほん}で{一番|いちばん}{高|たか}い。", "The mountain called Fuji is the tallest in Japan."],
    ["{電車|でんしゃ}が{遅|おく}れるというニュースを{見|み}た。", "I saw news saying the trains would be late."],
    ["{彼|かれ}が{結婚|けっこん}したということを{聞|き}いた。", "I heard that he got married."],
    ["{日本語|にほんご}って{面白|おもしろ}いね。", "Japanese sure is interesting."],
    ["「{木漏|こも}れ{日|び}」っていうのは{何|なん}ですか。", "What does \"komorebi\" mean?"],
    ["{田中|たなか}って{人|ひと}から{電話|でんわ}があったよ。", "You got a call from someone called Tanaka."],
    ["{簡単|かんたん}だということは、{誰|だれ}でもできるということだ。", "Being easy means that anyone can do it."],
    ["{明日|あした}{休|やす}むというのは{本当|ほんとう}？", "Is it true that you're off tomorrow?"],
    ["{寿司|すし}っていう{食|た}べ{物|もの}、{知|し}ってる？", "Do you know a food called sushi?"],
    ["{留学|りゅうがく}するというのは{大変|たいへん}なことです。", "Studying abroad is a big undertaking."]
  ],
  quiz: [
    { q: "\"A town called Nara\"", o: ["{奈良|なら}の{町|まち}", "{奈良|なら}という{町|まち}", "{奈良|なら}だという{町|まち}", "Both 1 and 2 are possible"], a: 3, why: "の also works for a place name; という names it explicitly." },
    { q: "\"The fact that he lied\"", o: ["{嘘|うそ}をついたということ", "{嘘|うそ}をついたのこと", "{嘘|うそ}をついたって{言|い}う", "{嘘|うそ}をついた{事実|じじつ}という"], a: 0, why: "ということ = the fact that." },
    { q: "In 「{日本語|にほんご}って{難|むずか}しい」, って works like", o: ["は (topic)", "を", "から", "も"], a: 0, why: "って can mark a topic being defined or explained." }
  ],
  read: { title: "Untranslatable words", lines: [
    ["{日本語|にほんご}には「{木漏|こも}れ{日|び}」という{言葉|ことば}がある。", "Japanese has a word called komorebi."],
    ["{木|き}の{間|あいだ}から{入|はい}ってくる{日|ひ}の{光|ひかり}という{意味|いみ}だ。", "It means sunlight coming in between the trees."],
    ["{英語|えいご}には{同|おな}じ{言葉|ことば}がないということを{知|し}って、{驚|おどろ}いた。", "I was surprised to learn English has no equivalent word."],
    ["{言葉|ことば}って{面白|おもしろ}いね。", "Words sure are interesting."],
    ["{一|ひと}つの{言葉|ことば}を{知|し}るということは、{新|あたら}しい{見方|みかた}を{知|し}るということだ。", "Knowing a word means knowing a new way of seeing."]
  ]}
},
{
  id: "trying", unit: 2, title: "Trying and attempting", short: "てみる, ようとする",
  tk: "try", dolly: "Cure Dolly てみる",
  core: "てみる is literally \"do it and see\": you do the action and then look at the result. ようとする is \"act toward doing\": you are making an attempt, often one that doesn't succeed. The first is an experiment and the second is an effort.",
  points: [
    "て-form + みる = try (doing it to see what it's like): 「{食|た}べてみる」 = give it a taste. It conjugates like {見|み}る but is written in hiragana.",
    "Volitional + とする = try to / be about to: 「{起|お}きようとしたけど、{起|お}きられなかった」 = I tried to get up but couldn't.",
    "With a past ending, ようとした often means \"was just about to\": 「{出|で}かけようとした{時|とき}、{電話|でんわ}が{鳴|な}った」.",
    "Volitional + としない = won't even try / refuses: 「{話|はな}そうとしない」.",
    "てみたい = want to try: 「{一度|いちど}{富士山|ふじさん}に{登|のぼ}ってみたい」."
  ],
  ex: [
    ["この{服|ふく}を{着|き}てみてもいいですか。", "May I try on these clothes?"],
    ["{納豆|なっとう}を{食|た}べてみた。", "I tried natto."],
    ["{新|あたら}しいレストランに{行|い}ってみよう。", "Let's check out the new restaurant."],
    ["{日本語|にほんご}で{手紙|てがみ}を{書|か}いてみました。", "I tried writing a letter in Japanese."],
    ["{一度|いちど}{富士山|ふじさん}に{登|のぼ}ってみたい。", "I'd like to try climbing Mt. Fuji once."],
    ["{寝|ね}ようとしたけど、{寝|ね}られなかった。", "I tried to sleep but couldn't."],
    ["ドアを{開|あ}けようとしたが、{開|あ}かなかった。", "I tried to open the door, but it wouldn't open."],
    ["{家|うち}を{出|で}ようとした{時|とき}、{雨|あめ}が{降|ふ}ってきた。", "Just as I was about to leave, it started raining."],
    ["{息子|むすこ}は{野菜|やさい}を{食|た}べようとしない。", "My son won't even try to eat vegetables."],
    ["{分|わ}からなかったら、{辞書|じしょ}で{調|しら}べてみて。", "If you don't know, try looking it up in a dictionary."],
    ["{思|おも}い{出|だ}そうとしても、{名前|なまえ}が{出|で}てこない。", "Even when I try to remember, the name won't come out."]
  ],
  quiz: [
    { q: "\"I tried (tasting) sake.\"", o: ["{酒|さけ}を{飲|の}もうとした", "{酒|さけ}を{飲|の}んでみた", "{酒|さけ}を{飲|の}みたかった", "{酒|さけ}を{飲|の}んでおいた"], a: 1, why: "てみる = try and see." },
    { q: "\"I tried to call, but couldn't get through.\"", o: ["{電話|でんわ}してみたけど", "{電話|でんわ}しようとしたけど", "Both can work, with different nuance", "Neither"], a: 2, why: "ようとした stresses the attempt; てみた means you did it to see." },
    { q: "\"He won't even try to listen.\"", o: ["{聞|き}こうとしない", "{聞|き}いてみない", "{聞|き}きたくない", "{聞|き}かなくてもいい"], a: 0, why: "Volitional + としない = won't even try." }
  ],
  read: { title: "Trying natto", lines: [
    ["{日本|にほん}の{友達|ともだち}が「{納豆|なっとう}を{食|た}べてみて」と{言|い}った。", "My Japanese friend said, \"Try natto.\""],
    ["{食|た}べようとしたけど、においが{強|つよ}くて、{口|くち}に{入|い}れられなかった。", "I tried to eat it, but the smell was strong and I couldn't put it in my mouth."],
    ["{次|つぎ}の{日|ひ}、ご{飯|はん}と{一緒|いっしょ}に{食|た}べてみた。", "The next day I tried it with rice."],
    ["{意外|いがい}とおいしかった。", "It was surprisingly good."],
    ["{今度|こんど}は{自分|じぶん}で{作|つく}ってみようと{思|おも}う。", "Next time I think I'll try making it myself."]
  ]}
},
{
  id: "giving-receiving", unit: 2, title: "Giving and receiving", short: "あげる, くれる, もらう",
  tk: "favors", dolly: "Cure Dolly くれる あげる もらう",
  core: "Giving verbs are about direction relative to \"my side\". あげる flows outward, away from me and my people. くれる flows inward, toward me and my people. もらう is receiving, seen from the receiver's side. With a て-form they carry favors: actions given or received like gifts.",
  points: [
    "あげる: I (or my side) give to others: 「{友達|ともだち}にプレゼントをあげた」. Others giving to others also uses あげる.",
    "くれる: someone gives to me or my side: 「{友達|ともだち}がプレゼントをくれた」. Never use あげる for things coming to you.",
    "もらう: receive from (に or から): 「{友達|ともだち}にプレゼントをもらった」.",
    "Favors: てあげる (do for someone), てくれる (someone does for me), てもらう (have someone do for me). 「{母|はは}が{作|つく}ってくれた」.",
    "Polite versions: さしあげる (give, humble), くださる (give to me, honorific), いただく (receive, humble). Requests: 〜てくれない？ / 〜てもらえますか."
  ],
  ex: [
    ["{妹|いもうと}に{本|ほん}をあげた。", "I gave my little sister a book."],
    ["{友達|ともだち}が{花|はな}をくれた。", "A friend gave me flowers."],
    ["{先生|せんせい}に{辞書|じしょ}をもらいました。", "I got a dictionary from my teacher."],
    ["{田中|たなか}さんは{山田|やまだ}さんにチョコをあげた。", "Tanaka-san gave Yamada-san chocolate."],
    ["{母|はは}がお{弁当|べんとう}を{作|つく}ってくれた。", "My mom made me a bento."],
    ["{友達|ともだち}に{日本語|にほんご}を{教|おし}えてもらった。", "I had a friend teach me Japanese."],
    ["{弟|おとうと}の{宿題|しゅくだい}を{手伝|てつだ}ってあげた。", "I helped my little brother with his homework."],
    ["ちょっと{手伝|てつだ}ってくれない？", "Could you help me out a bit?"],
    ["{写真|しゃしん}を{撮|と}ってもらえますか。", "Could you take a picture for me?"],
    ["{先生|せんせい}が{本|ほん}をくださいました。", "My teacher kindly gave me a book."],
    ["{部長|ぶちょう}からお{土産|みやげ}をいただきました。", "I received a souvenir from the department head."],
    ["{誰|だれ}も{助|たす}けてくれなかった。", "Nobody helped me."]
  ],
  quiz: [
    { q: "\"My friend gave me a CD.\"", o: ["{友達|ともだち}がCDをあげた", "{友達|ともだち}がCDをくれた", "{友達|ともだち}にCDをくれた", "{友達|ともだち}がCDをもらった"], a: 1, why: "Coming toward me: くれる." },
    { q: "\"I had my dad fix it.\"", o: ["{父|ちち}に{直|なお}してもらった", "{父|ちち}が{直|なお}してあげた", "{父|ちち}に{直|なお}してくれた", "{父|ちち}を{直|なお}してもらった"], a: 0, why: "Receiver's view: X に てもらう." },
    { q: "\"I'll carry it for you.\"", o: ["{持|も}ってくれる", "{持|も}ってあげる", "{持|も}ってもらう", "{持|も}ってくださる"], a: 1, why: "Doing a favor outward: てあげる." },
    { q: "Humble \"I received\"", o: ["くださる", "いただく", "さしあげる", "くれる"], a: 1, why: "いただく = humble receive." }
  ],
  read: { title: "Birthday", lines: [
    ["{昨日|きのう}は{私|わたし}の{誕生日|たんじょうび}でした。", "Yesterday was my birthday."],
    ["{母|はは}がケーキを{作|つく}ってくれました。", "My mom made me a cake."],
    ["{友達|ともだち}にきれいなペンをもらいました。", "I got a pretty pen from a friend."],
    ["{弟|おとうと}は{何|なに}もくれなかったけど、{部屋|へや}を{掃除|そうじ}してくれました。", "My little brother didn't give me anything, but he cleaned my room for me."],
    ["{来月|らいげつ}は{弟|おとうと}の{誕生日|たんじょうび}だから、{何|なに}かあげようと{思|おも}います。", "Next month is his birthday, so I'm thinking of giving him something."]
  ]}
},
{
  id: "requests-commands", unit: 2, title: "Requests and commands", short: "ください, なさい, imperative",
  tk: "requests", dolly: "Cure Dolly levels of command imperative",
  core: "Commands come in levels, from gentle to blunt: てください, then て, then なさい, then the imperative form. Japanese prefers to soften requests by turning them into questions: \"won't you do it for me?\" (てくれない？). The blunt imperative mostly appears in sports, emergencies, anime, and quoted speech.",
  points: [
    "Noun + をください = please give me. て-form + ください = please do. ないでください = please don't.",
    "Softer: てくれる？ / てくれない？ / てもらえますか / ていただけませんか (very polite).",
    "なさい: stem + なさい, used by parents and teachers: 「{早|はや}く{寝|ね}なさい」.",
    "Imperative: る-verbs: る → ろ ({食|た}べろ). う-verbs: e-row ({行|い}け, {待|ま}て). する → しろ, {来|く}る → {来|こ}い. くれる → くれ.",
    "Prohibitive: dictionary form + な = don't! 「{行|い}くな」. Don't confuse it with the ね-like な at the end of a casual sentence."
  ],
  ex: [
    ["{水|みず}をください。", "Water, please."],
    ["ここに{名前|なまえ}を{書|か}いてください。", "Please write your name here."],
    ["{写真|しゃしん}を{撮|と}らないでください。", "Please don't take pictures."],
    ["ちょっと{待|ま}って。", "Wait a sec."],
    ["{窓|まど}を{閉|し}めてくれない？", "Would you close the window?"],
    ["もう{一度|いちど}{言|い}っていただけませんか。", "Could you please say that once more?"],
    ["{早|はや}く{起|お}きなさい。", "Get up already."],
    ["{走|はし}れ！", "Run!"],
    ["{静|しず}かにしろ。", "Be quiet."],
    ["こっちに{来|こ}い。", "Come here."],
    ["{触|さわ}るな！", "Don't touch!"],
    ["{諦|あきら}めるな。", "Don't give up."],
    ["{教|おし}えてくれ。", "Tell me."]
  ],
  quiz: [
    { q: "Imperative of {行|い}く", o: ["{行|い}け", "{行|い}けろ", "{行|い}こ", "{行|い}くな"], a: 0, why: "う-verb: e-row." },
    { q: "\"Please don't run.\"", o: ["{走|はし}らないでください", "{走|はし}ってください", "{走|はし}るな", "{走|はし}らなくてください"], a: 0, why: "ないでください = please don't." },
    { q: "Most polite request:", o: ["{手伝|てつだ}って", "{手伝|てつだ}ってくれる？", "{手伝|てつだ}っていただけませんか", "{手伝|てつだ}え"], a: 2, why: "ていただけませんか is very polite." },
    { q: "「{食|た}べるな」 means", o: ["Let's eat", "Don't eat!", "Eat, right?", "I'll eat"], a: 1, why: "Dictionary form + な = prohibition." }
  ],
  read: { title: "At the doctor's", lines: [
    ["{医者|いしゃ}：こちらに{座|すわ}ってください。", "Doctor: Please sit here."],
    ["{口|くち}を{大|おお}きく{開|あ}けてください。", "Please open your mouth wide."],
    ["{薬|くすり}を{一日|いちにち}{三回|さんかい}{飲|の}んでください。", "Please take the medicine three times a day."],
    ["お{酒|さけ}は{飲|の}まないでくださいね。", "Please don't drink alcohol, OK?"],
    ["{家|うち}に{帰|かえ}ったら、{母|はは}が「{早|はや}く{寝|ね}なさい」と{言|い}った。", "When I got home, my mom said, \"Go to bed early.\""]
  ]}
},
{
  id: "numbers-counters", unit: 2, title: "Numbers and counters", short: "一二三, つ, 人, 本, 枚, 時",
  tk: "numbers", dolly: "Cure Dolly counters",
  core: "Japanese counts things with a counter attached to the number, the way English says \"three sheets of paper\". The counter depends on the shape or type of thing. The number plus its counter usually comes right before the verb, with no particle: 「りんごを{三|みっ}つ{買|か}った」.",
  points: [
    "Numbers: {一|いち} {二|に} {三|さん} {四|よん/し} {五|ご} {六|ろく} {七|なな/しち} {八|はち} {九|きゅう} {十|じゅう}. {百|ひゃく} 100, {千|せん} 1,000, {万|まん} 10,000. So 20,000 is {二万|にまん}.",
    "Native counting (1 to 10 things): ひとつ ふたつ みっつ よっつ いつつ むっつ ななつ やっつ ここのつ とお.",
    "Common counters: {人|にん} (people; {一人|ひとり}, {二人|ふたり}), {本|ほん} (long thin things), {枚|まい} (flat things), {匹|ひき} (small animals), {冊|さつ} (books), {回|かい} (times), {個|こ} (small objects), {台|だい} (machines).",
    "Sound changes: {一本|いっぽん} {三本|さんぼん} {六本|ろっぽん}, {一匹|いっぴき} {三匹|さんびき}. Learn them as you meet them.",
    "Time: {時|じ} (o'clock), {分|ふん/ぷん} (minutes), {月|がつ} (months: {四月|しがつ}), {日|にち} (days; {一日|ついたち} = the 1st). Ages: {歳|さい} ({二十歳|はたち} = 20)."
  ],
  ex: [
    ["りんごを{三|みっ}つください。", "Three apples, please."],
    ["{家族|かぞく}は{四人|よにん}です。", "There are four people in my family."],
    ["ペンを{二本|にほん}{買|か}いました。", "I bought two pens."],
    ["{切手|きって}を{五枚|ごまい}ください。", "Five stamps, please."],
    ["{猫|ねこ}が{三匹|さんびき}いる。", "There are three cats."],
    ["{本|ほん}を{一冊|いっさつ}{読|よ}んだ。", "I read one book."],
    ["{一週間|いっしゅうかん}に{二回|にかい}ジムに{行|い}く。", "I go to the gym twice a week."],
    ["{今|いま}、{何時|なんじ}ですか。", "What time is it now?"],
    ["{七時|しちじ}{十五分|じゅうごふん}です。", "It's 7:15."],
    ["{誕生日|たんじょうび}は{四月|しがつ}{一日|ついたち}です。", "My birthday is April 1st."],
    ["この{靴|くつ}は{一万|いちまん}{二千円|にせんえん}でした。", "These shoes were 12,000 yen."],
    ["{弟|おとうと}は{二十歳|はたち}になった。", "My little brother turned 20."],
    ["{車|くるま}が{二台|にだい}ある。", "There are two cars."]
  ],
  quiz: [
    { q: "\"Three people\"", o: ["{三人|さんにん}", "{三人|みっつにん}", "{三|さん}つ{人|ひと}", "{三名|さんめい} only"], a: 0, why: "人 counter: 三人 (さんにん)." },
    { q: "Counter for paper / tickets", o: ["{本|ほん}", "{枚|まい}", "{匹|ひき}", "{台|だい}"], a: 1, why: "枚 is for flat things." },
    { q: "\"Two people\"", o: ["{二人|ににん}", "{二人|ふたり}", "{二人|ふたつ}", "{二人|にじん}"], a: 1, why: "Irregular: ふたり." },
    { q: "Where does the counted number usually go?", o: ["Before the noun with の only", "Right before the verb, with no particle", "At the end of the sentence", "After the verb"], a: 1, why: "りんごを三つ買った: number + counter sits before the verb." },
    { q: "30,000 in Japanese", o: ["{三千|さんぜん}", "{三十千|さんじゅうせん}", "{三万|さんまん}", "{三百|さんびゃく}"], a: 2, why: "万 = 10,000." }
  ],
  read: { title: "Shopping list", lines: [
    ["{明日|あした}、{友達|ともだち}が{五人|ごにん}{来|き}ます。", "Five friends are coming tomorrow."],
    ["{卵|たまご}を{十個|じゅっこ}と、{牛乳|ぎゅうにゅう}を{二本|にほん}{買|か}わなければなりません。", "I have to buy ten eggs and two bottles of milk."],
    ["お{皿|さら}は{六枚|ろくまい}あります。", "There are six plates."],
    ["パーティーは{六時|ろくじ}{半|はん}からです。", "The party is from 6:30."],
    ["{全部|ぜんぶ}で{三千円|さんぜんえん}ぐらいだと{思|おも}います。", "I think it'll be about 3,000 yen in total."]
  ], note: "半 = half (half past). ぐらい = about." }
},
{
  id: "casual-speech", unit: 2, title: "Casual speech and contractions", short: "ちゃう, じゃん, ん, sentence enders",
  tk: "slang", dolly: "Cure Dolly sentence enders ちゃう",
  core: "Casual Japanese drops and squashes things: particles vanish, ては becomes ちゃ, and sentences end with small particles that carry attitude. Nothing new is happening grammatically. If you can find the full form behind a contraction, you already know what it means.",
  points: [
    "Dropped particles: は, を, が and へ often disappear in speech: 「ご{飯|はん}{食|た}べた？」. Context fills them in.",
    "Contractions: てしまう → ちゃう/じゃう, ては → ちゃ/じゃ, ている → てる, ておく → とく, の → ん before だ/です: 「{行|い}くんだ」, ら-dropped potentials: {見|み}れる.",
    "じゃん (casual, \"isn't it / see?\"): 「いいじゃん」. っけ (trying to remember): 「{名前|なまえ}、{何|なん}だっけ？」.",
    "Sentence enders: よ (telling), ね (agreeing), な (to oneself / masculine ね), わ (soft emphasis, often feminine), ぞ / ぜ (strong, masculine), さ (filler or casual assertion), かな (I wonder).",
    "Abbreviations: すごい → すげえ, ない → ねえ, いい → いい感じ. These are rough and best for listening, not using."
  ],
  ex: [
    ["ご{飯|はん}{食|た}べた？", "Did you eat?"],
    ["{宿題|しゅくだい}、{忘|わす}れちゃった。", "I forgot my homework."],
    ["{今|いま}、テレビ{見|み}てる。", "I'm watching TV."],
    ["ビール{買|か}っとくね。", "I'll pick up beer ahead of time."],
    ["それ、いいじゃん。", "That's nice, isn't it?"],
    ["あの{人|ひと}の{名前|なまえ}、{何|なん}だっけ？", "What was that person's name again?"],
    ["{明日|あした}、{雨|あめ}かな。", "I wonder if it'll rain tomorrow."],
    ["{行|い}くぞ！", "Let's go! / Here I go!"],
    ["{俺|おれ}がやるぜ。", "I'll do it."],
    ["{今日|きょう}は{疲|つか}れたな。", "Man, I'm tired today."],
    ["ここで{遊|あそ}んじゃだめ。", "You can't play here."],
    ["なんで{来|こ}なかったの？", "Why didn't you come?"],
    ["{分|わ}かんない。", "Dunno. (分からない)"]
  ],
  quiz: [
    { q: "{忘|わす}れちゃった is short for", o: ["{忘|わす}れてしまった", "{忘|わす}れていた", "{忘|わす}れておいた", "{忘|わす}れてはいけない"], a: 0, why: "てしまった → ちゃった." },
    { q: "{見|み}てる is short for", o: ["{見|み}ている", "{見|み}てある", "{見|み}てみる", "{見|み}ておく"], a: 0, why: "ている → てる." },
    { q: "Trying to remember: \"When was it again?\"", o: ["いつだっけ？", "いつじゃん？", "いつだぞ", "いつかな"], a: 0, why: "っけ = what was it again?" },
    { q: "{分|わ}かんない is", o: ["{分|わ}からない", "{分|わ}かった", "{分|わ}けない", "{分|わ}かるの"], a: 0, why: "ら → ん before な is a common slurring." }
  ],
  read: { title: "Text messages", lines: [
    ["A：{今|いま}、{何|なに}してる？", "What are you doing right now?"],
    ["B：{家|うち}でゲームしてる。なんで？", "Playing games at home. Why?"],
    ["A：{駅前|えきまえ}の{店|みせ}、{今日|きょう}{安|やす}いんだって。{行|い}かない？", "I heard the shop by the station has a sale today. Wanna go?"],
    ["B：いいじゃん！でも{財布|さいふ}、{会社|かいしゃ}に{忘|わす}れちゃった。", "Nice! But I left my wallet at the office."],
    ["A：マジか。じゃ、{貸|か}しとくよ。", "Seriously? OK, I'll lend you some."],
    ["B：さすが！{十分|じゅっぷん}で{行|い}く。", "You're the best! I'll be there in ten minutes."]
  ], note: "マジ = seriously (slang). さすが = as expected (of you)." }
}
);
