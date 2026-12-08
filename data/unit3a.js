/* Unit 3: Special expressions (part 1).
   Scope follows Tae Kim's "Special Expressions" chapter (CC BY-NC-SA 3.0); core ideas draw on concepts
   taught by Cure Dolly (Organic Japanese). All text and sentences are original to this app.
   Cumulative rule: each lesson only uses grammar from Units 1-2 and earlier Unit 3 lessons. */
window.LESSONS.push(
{
  id: "receptive", unit: 3, title: "The receptive (passive) form", short: "られる, される, 〜に〜される",
  tk: "causepass", dolly: "Cure Dolly receptive passive",
  core: "Textbooks call it the passive, but it works better to think of it as \"receiving\" an action. 「{先生|せんせい}に{褒|ほ}められた」 means I received praise from the teacher. The receiver is the が/は subject, and the doer is marked with に. That is why Japanese can \"receive\" things that English can't make passive, like rain: 「{雨|あめ}に{降|ふ}られた」 means I got rained on.",
  points: [
    "る-verbs: る → られる. {食|た}べる → {食|た}べられる (the same as the potential form; context tells them apart).",
    "う-verbs: change to the a-row and add れる. {読|よ}む → {読|よ}まれる, {言|い}う → {言|い}われる. する → される, {来|く}る → {来|こ}られる.",
    "The doer takes に: 「{犬|いぬ}に{噛|か}まれた」 = I was bitten by a dog.",
    "Suffering receptive: something that happens to you, often unwelcome, even with intransitive verbs: 「{友達|ともだち}に{来|こ}られた」 (a friend came over, and I was inconvenienced).",
    "Polite or formal writing uses it for things done generally: 「この{本|ほん}は{世界中|せかいじゅう}で{読|よ}まれている」."
  ],
  table: [["Verb", "Receptive"], ["{食|た}べる", "{食|た}べられる"], ["{読|よ}む", "{読|よ}まれる"], ["{言|い}う", "{言|い}われる"], ["{盗|ぬす}む", "{盗|ぬす}まれる"], ["する", "される"], ["{来|く}る", "{来|こ}られる"]],
  ex: [
    ["{先生|せんせい}に{褒|ほ}められた。", "I was praised by the teacher."],
    ["{犬|いぬ}に{手|て}を{噛|か}まれた。", "I got my hand bitten by a dog."],
    ["{財布|さいふ}を{盗|ぬす}まれました。", "I had my wallet stolen."],
    ["{雨|あめ}に{降|ふ}られて、{服|ふく}が{濡|ぬ}れた。", "I got rained on and my clothes got wet."],
    ["この{歌|うた}は{世界中|せかいじゅう}で{歌|うた}われている。", "This song is sung all over the world."],
    ["{母|はは}に{早|はや}く{寝|ね}なさいと{言|い}われた。", "I was told by my mom to go to bed early."],
    ["{弟|おとうと}にケーキを{食|た}べられた。", "My little brother ate my cake (on me)."],
    ["{会議|かいぎ}は{三時|さんじ}から{行|おこな}われます。", "The meeting will be held from three."],
    ["{誰|だれ}にも{見|み}られなかった。", "I wasn't seen by anyone."],
    ["{夜中|よなか}に{子供|こども}に{泣|な}かれて、{寝|ね}られなかった。", "My kid cried in the night and I couldn't sleep."],
    ["{日本語|にほんご}が{上手|じょうず}ですねとよく{言|い}われる。", "I'm often told my Japanese is good."],
    ["この{寺|てら}は{八百年前|はっぴゃくねんまえ}に{建|た}てられた。", "This temple was built 800 years ago."]
  ],
  quiz: [
    { q: "Receptive of {読|よ}む", o: ["{読|よ}められる", "{読|よ}まれる", "{読|よ}ませる", "{読|よ}めれる"], a: 1, why: "う-verb: a-row + れる." },
    { q: "\"I was scolded by my father.\"  {父|ちち}＿{叱|しか}られた。", o: ["が", "を", "に", "で"], a: 2, why: "The doer takes に." },
    { q: "「{雨|あめ}に{降|ふ}られた」 means", o: ["I made it rain", "I got rained on", "The rain fell for me", "I can make it rain"], a: 1, why: "Suffering receptive: something happened to me." },
    { q: "Receptive of する", o: ["される", "させる", "できる", "しられる"], a: 0, why: "する → される." }
  ],
  read: { title: "A bad day", lines: [
    ["{今朝|けさ}、{電車|でんしゃ}で{足|あし}を{踏|ふ}まれた。", "This morning someone stepped on my foot on the train."],
    ["{会社|かいしゃ}では{部長|ぶちょう}に{叱|しか}られた。", "At work I got scolded by the department head."],
    ["{帰|かえ}りに{雨|あめ}に{降|ふ}られて、{傘|かさ}も{盗|ぬす}まれていた。", "On the way home I got rained on, and my umbrella had been stolen too."],
    ["{家|うち}に{帰|かえ}ったら、{猫|ねこ}に{晩|ばん}ご{飯|はん}を{食|た}べられていた。", "When I got home, the cat had eaten my dinner."],
    ["でも、{友達|ともだち}から「{元気|げんき}？」というメールが{来|き}て、{少|すこ}し{元気|げんき}になった。", "But a friend texted \"How are you?\" and I cheered up a bit."]
  ]}
},
{
  id: "causative", unit: 3, title: "Causative: making and letting", short: "させる, させられる, させてください",
  tk: "causepass", dolly: "Cure Dolly causative させる",
  core: "させる adds a causer to the sentence: someone makes or lets the action happen. The causer is the subject. The person who actually does the action is marked with に (letting, or a softer push) or を (making, often with intransitive verbs). Stack the receptive on top and you get させられる, \"I received being made to do it\".",
  points: [
    "る-verbs: る → させる ({食|た}べさせる). う-verbs: a-row + せる ({行|い}かせる, {待|ま}たせる). する → させる, {来|く}る → {来|こ}させる.",
    "Make or let depends on context: 「{子供|こども}に{野菜|やさい}を{食|た}べさせた」 (made the kids eat vegetables), 「{好|す}きなだけ{遊|あそ}ばせた」 (let them play as much as they liked).",
    "て-form + ください / もらえますか asks permission: 「{私|わたし}にやらせてください」 = please let me do it.",
    "Causative-receptive (made to do, against your will): る-verbs → させられる, う-verbs → a-row + せられる, often shortened to される ({飲|の}まされる).",
    "Casual speech often shortens せる to す: {食|た}べさす, {行|い}かす."
  ],
  table: [["Verb", "Causative", "Causative-receptive"], ["{食|た}べる", "{食|た}べさせる", "{食|た}べさせられる"], ["{行|い}く", "{行|い}かせる", "{行|い}かされる / {行|い}かせられる"], ["{待|ま}つ", "{待|ま}たせる", "{待|ま}たされる"], ["する", "させる", "させられる"], ["{来|く}る", "{来|こ}させる", "{来|こ}させられる"]],
  ex: [
    ["{母|はは}は{弟|おとうと}に{野菜|やさい}を{食|た}べさせた。", "Mom made my little brother eat his vegetables."],
    ["{先生|せんせい}は{学生|がくせい}に{本|ほん}を{読|よ}ませた。", "The teacher had the students read the book."],
    ["{子供|こども}を{公園|こうえん}で{遊|あそ}ばせた。", "I let the kids play in the park."],
    ["お{待|ま}たせしました。", "Sorry to have kept you waiting."],
    ["{私|わたし}に{払|はら}わせてください。", "Please let me pay."],
    ["{少|すこ}し{考|かんが}えさせてもらえますか。", "Could you let me think about it a little?"],
    ["{部長|ぶちょう}にお{酒|さけ}を{飲|の}まされた。", "I was made to drink by the department head."],
    ["{子供|こども}の{時|とき}、{毎日|まいにち}ピアノを{練習|れんしゅう}させられた。", "As a kid I was made to practice piano every day."],
    ["{一時間|いちじかん}も{待|ま}たされた。", "I was kept waiting a whole hour."],
    ["{冗談|じょうだん}を{言|い}って{友達|ともだち}を{笑|わら}わせた。", "I told a joke and made my friend laugh."],
    ["{犬|いぬ}を{自由|じゆう}に{走|はし}らせている。", "I'm letting the dog run free."]
  ],
  quiz: [
    { q: "Causative of {行|い}く", o: ["{行|い}かせる", "{行|い}けさせる", "{行|い}かれる", "{行|い}こさせる"], a: 0, why: "う-verb: a-row + せる." },
    { q: "\"Please let me go.\"", o: ["{行|い}かせてください", "{行|い}かれてください", "{行|い}ってください", "{行|い}かさないでください"], a: 0, why: "Causative て + ください = please let me." },
    { q: "\"I was made to wait.\"", o: ["{待|ま}たせた", "{待|ま}たれた", "{待|ま}たされた", "{待|ま}てた"], a: 2, why: "Causative-receptive (short form)." },
    { q: "In 「{子供|こども}に{食|た}べさせた」, who eats?", o: ["The speaker", "The child", "Nobody", "Both"], a: 1, why: "に marks the one doing the action." }
  ],
  read: { title: "Childhood", lines: [
    ["{子供|こども}の{時|とき}、{父|ちち}は{厳|きび}しかった。", "When I was a kid, my dad was strict."],
    ["{毎朝|まいあさ}{六時|ろくじ}に{起|お}きさせられて、{走|はし}らされた。", "Every morning I was made to get up at six and run."],
    ["でも、{母|はは}は{優|やさ}しくて、{好|す}きなだけゲームをさせてくれた。", "But my mom was kind and let me play games as much as I wanted."],
    ["{今|いま}は{私|わたし}も{親|おや}になった。", "Now I'm a parent too."],
    ["{子供|こども}に{何|なに}をさせるか、{毎日|まいにち}{考|かんが}えている。", "Every day I think about what to have my kids do."]
  ]}
},
{
  id: "keigo", unit: 3, title: "Honorific and humble speech (敬語)", short: "いらっしゃる, 申す, お〜になる",
  tk: "honorific", dolly: "Cure Dolly keigo honorific humble",
  core: "Keigo is about who you raise and who you lower. Honorific verbs (尊敬語) raise the other person's actions. Humble verbs (謙譲語) lower your own actions. Polite です/ます (丁寧語) is neutral and goes on top of either. The grammar underneath doesn't change: you swap in a special verb or wrap the stem in a set pattern.",
  points: [
    "Special honorific verbs: いらっしゃる (be, go, come), おっしゃる (say), {召|め}し{上|あ}がる (eat, drink), なさる (do), ご{覧|らん}になる (look), くださる (give to me). いらっしゃる, おっしゃる, なさる and くださる take い in polite form: いらっしゃいます.",
    "Special humble verbs: おる (be), {参|まい}る (go, come), {申|もう}す (say, be called), いただく (eat, receive), いたす (do), {拝見|はいけん}する (look), {伺|うかが}う (visit, ask).",
    "Regular honorific: お + stem + になる ({待|ま}つ → お{待|ま}ちになる). Requests: お + stem + ください (お{待|ま}ちください).",
    "Regular humble: お + stem + する ({持|も}つ → お{持|も}ちします). For する-nouns use ご: ご{案内|あんない}します.",
    "Set phrases you'll hear in every shop: いらっしゃいませ, かしこまりました, {少々|しょうしょう}お{待|ま}ちください, ございます (polite ある / です)."
  ],
  table: [["Plain", "Honorific", "Humble"], ["いる / {行|い}く / {来|く}る", "いらっしゃる", "おる / {参|まい}る"], ["{言|い}う", "おっしゃる", "{申|もう}す"], ["{食|た}べる / {飲|の}む", "{召|め}し{上|あ}がる", "いただく"], ["する", "なさる", "いたす"], ["{見|み}る", "ご{覧|らん}になる", "{拝見|はいけん}する"], ["{知|し}っている", "ご{存|ぞん}じだ", "{存|ぞん}じている"]],
  ex: [
    ["いらっしゃいませ。", "Welcome (to our store)."],
    ["{社長|しゃちょう}は{今|いま}、{会議室|かいぎしつ}にいらっしゃいます。", "The company president is in the meeting room now."],
    ["{田中|たなか}と{申|もう}します。", "My name is Tanaka."],
    ["{少々|しょうしょう}お{待|ま}ちください。", "Please wait a moment."],
    ["{先生|せんせい}は{何|なん}とおっしゃいましたか。", "What did the teacher say?"],
    ["お{荷物|にもつ}をお{持|も}ちします。", "Let me carry your bags."],
    ["どうぞ{召|め}し{上|あ}がってください。", "Please, go ahead and eat."],
    ["{明日|あした}、そちらに{伺|うかが}います。", "I will visit you tomorrow."],
    ["{資料|しりょう}を{拝見|はいけん}しました。", "I have looked at the documents."],
    ["かしこまりました。", "Certainly. (I understand and will do it.)"],
    ["トイレはあちらでございます。", "The restroom is over there."],
    ["{部長|ぶちょう}はもうお{帰|かえ}りになりました。", "The department head has already gone home."],
    ["ご{案内|あんない}いたします。", "I will show you the way."]
  ],
  quiz: [
    { q: "Honorific of {言|い}う", o: ["{申|もう}す", "おっしゃる", "{言|い}われる only", "{伺|うかが}う"], a: 1, why: "おっしゃる raises the other person's saying." },
    { q: "Introducing yourself humbly: \"I'm Smith.\"", o: ["スミスとおっしゃいます", "スミスと{申|もう}します", "スミスさんです", "スミスでいらっしゃいます"], a: 1, why: "申す lowers your own action." },
    { q: "\"Please wait.\" (shop staff to customer)", o: ["お{待|ま}ちください", "お{待|ま}ちします", "{待|ま}たせてください", "{待|ま}ちなさい"], a: 0, why: "お + stem + ください." },
    { q: "\"I'll carry it (for you).\" humble", o: ["お{持|も}ちになります", "お{持|も}ちします", "お{持|も}ちください", "{持|も}たれます"], a: 1, why: "お + stem + する is humble." },
    { q: "ございます is a polite form of", o: ["いる", "ある / です", "{行|い}く", "{言|い}う"], a: 1, why: "ございます = ある, and でございます = です." }
  ],
  read: { title: "At the hotel", lines: [
    ["いらっしゃいませ。ご{予約|よやく}のお{名前|なまえ}をいただけますか。", "Welcome. May I have the name on the reservation?"],
    ["スミスと{申|もう}します。", "It's Smith."],
    ["スミス{様|さま}ですね。{少々|しょうしょう}お{待|ま}ちください。", "Mr. Smith. One moment, please."],
    ["お{部屋|へや}は{五階|ごかい}でございます。お{荷物|にもつ}をお{持|も}ちします。", "Your room is on the fifth floor. Let me take your luggage."],
    ["{朝食|ちょうしょく}は{七時|しちじ}から{一階|いっかい}で{召|め}し{上|あ}がれます。", "Breakfast can be had on the first floor from seven."],
    ["ごゆっくりどうぞ。", "Please enjoy your stay."]
  ]}
},
{
  id: "koto-mono-tokoro", unit: 3, title: "Generic nouns: こと, もの, ところ", short: "abstract thing, physical thing, place/point",
  tk: "genericnouns", dolly: "Cure Dolly こと もの",
  core: "こと, もの and ところ are \"super-nouns\": empty nouns that let a whole clause act as a noun. こと is an abstract matter, もの is a thing or the way things are, and ところ is a place or a point, including a point in time. Each builds a family of set expressions on top of that one meaning.",
  points: [
    "こと: past + ことがある = have done; dictionary + ことがある = sometimes do; ことにする / ことになる (decide / be decided); ことだ = you should (advice).",
    "もの: a physical thing ({食|た}べ{物|もの}), or \"the way things are\": ものだ = that's just how it is; past + ものだ = used to (nostalgic). もの / もん at the end of a sentence gives an excuse: 「だって{知|し}らなかったんだもん」.",
    "ところ: a place, or a point. Dictionary + ところだ = about to; ている + ところだ = in the middle of; past + ところだ = just did.",
    "ところで = by the way. ところが = however (unexpectedly)."
  ],
  ex: [
    ["{日本|にほん}に{行|い}ったことがありますか。", "Have you ever been to Japan?"],
    ["{朝|あさ}ご{飯|はん}を{食|た}べないこともある。", "Sometimes I don't eat breakfast."],
    ["{毎日|まいにち}{少|すこ}しずつ{勉強|べんきょう}することだ。", "What you should do is study a little every day."],
    ["{子供|こども}の{頃|ころ}、よくこの{川|かわ}で{泳|およ}いだものだ。", "When I was a kid, I used to swim in this river a lot."],
    ["{人生|じんせい}はそういうものだ。", "That's life."],
    ["だって、{眠|ねむ}かったんだもん。", "Well, I was sleepy!"],
    ["{今|いま}、{出|で}かけるところです。", "I'm just about to head out."],
    ["{今|いま}、ご{飯|はん}を{食|た}べているところ。", "I'm in the middle of eating."],
    ["{駅|えき}に{着|つ}いたところだ。", "I just arrived at the station."],
    ["ところで、{明日|あした}{暇|ひま}？", "By the way, are you free tomorrow?"],
    ["{静|しず}かなところに{住|す}みたい。", "I want to live somewhere quiet."],
    ["{何|なに}か{冷|つめ}たいものが{飲|の}みたい。", "I want to drink something cold."]
  ],
  quiz: [
    { q: "\"I'm just about to eat.\"", o: ["{食|た}べるところだ", "{食|た}べたところだ", "{食|た}べることだ", "{食|た}べたものだ"], a: 0, why: "Dictionary form + ところ = about to." },
    { q: "\"I used to play here.\" (nostalgic)", o: ["ここで{遊|あそ}んだところだ", "ここで{遊|あそ}んだものだ", "ここで{遊|あそ}ぶことだ", "ここで{遊|あそ}ぶところだ"], a: 1, why: "Past + ものだ = used to." },
    { q: "\"Sometimes I walk to work.\"", o: ["{歩|ある}いて{行|い}くことがある", "{歩|ある}いて{行|い}ったことがある", "{歩|ある}いて{行|い}くところだ", "{歩|ある}いて{行|い}くものだ"], a: 0, why: "Dictionary + ことがある = sometimes." },
    { q: "ところで means", o: ["However", "By the way", "Therefore", "Just now"], a: 1, why: "ところで changes the subject." }
  ],
  read: { title: "Hometown", lines: [
    ["{先週|せんしゅう}、{久|ひさ}しぶりに{田舎|いなか}に{帰|かえ}った。", "Last week I went back to the countryside for the first time in a while."],
    ["{子供|こども}の{頃|ころ}、この{山|やま}によく{登|のぼ}ったものだ。", "As a kid I used to climb this mountain a lot."],
    ["{町|まち}は{静|しず}かで、{変|か}わったところはあまりなかった。", "The town was quiet, and not much had changed."],
    ["{母|はは}に{電話|でんわ}したら、ちょうど{晩|ばん}ご{飯|はん}を{作|つく}っているところだった。", "When I called my mom, she was right in the middle of making dinner."],
    ["{田舎|いなか}に{住|す}むことも{考|かんが}えている。", "I'm also thinking about living in the countryside."]
  ]}
},
{
  id: "certainty", unit: 3, title: "Degrees of certainty", short: "かもしれない, だろう, でしょう, に違いない",
  tk: "certainty", dolly: "Cure Dolly かもしれない だろう",
  core: "Japanese dislikes flat claims about things you can't know for sure. These endings sit after a plain-form sentence and dial your confidence from \"maybe\" (かもしれない) to \"probably\" (だろう / でしょう) to \"must be\" (に違いない). Nouns and な-adjectives drop だ before them.",
  points: [
    "かもしれない = maybe, might. Polite: かもしれません. 「{雨|あめ}が{降|ふ}るかもしれない」, 「{学生|がくせい}かもしれない」.",
    "だろう / でしょう = probably. With rising tone, でしょう？ / だろう？ means \"right?\". だろう sounds masculine and is used in writing; でしょ is casual and common.",
    "に{違|ちが}いない = must be, no doubt.",
    "Speculating to yourself: かな (I wonder), だろうか (I wonder, more formal).",
    "Nouns and な-adjectives: no だ before these endings: {本当|ほんとう}かもしれない, {静|しず}かだろう."
  ],
  ex: [
    ["{明日|あした}は{雨|あめ}が{降|ふ}るかもしれない。", "It might rain tomorrow."],
    ["{田中|たなか}さんはもう{帰|かえ}ったかもしれません。", "Tanaka-san may have already gone home."],
    ["あの{人|ひと}は{先生|せんせい}かもしれない。", "That person might be a teacher."],
    ["{明日|あした}はたぶん{晴|は}れるでしょう。", "It will probably be sunny tomorrow."],
    ["{彼|かれ}は{来|こ}ないだろう。", "He probably won't come."],
    ["{疲|つか}れたでしょう？", "You must be tired, right?"],
    ["ほら、{言|い}ったでしょ。", "See, I told you."],
    ["{犯人|はんにん}はあの{男|おとこ}に{違|ちが}いない。", "The culprit must be that man."],
    ["{彼女|かのじょ}は{喜|よろこ}ぶに{違|ちが}いない。", "She's sure to be happy."],
    ["{明日|あした}、{晴|は}れるかな。", "I wonder if it'll be sunny tomorrow."],
    ["この{答|こた}えは{正|ただ}しいだろうか。", "I wonder if this answer is correct."],
    ["{道|みち}が{混|こ}んでいるから、{遅|おく}れるかもしれない。", "The roads are crowded, so I might be late."]
  ],
  quiz: [
    { q: "\"He might be a student.\"", o: ["{学生|がくせい}だかもしれない", "{学生|がくせい}かもしれない", "{学生|がくせい}のかもしれない", "{学生|がくせい}でかもしれない"], a: 1, why: "Nouns drop だ before かもしれない." },
    { q: "Most certain:", o: ["かもしれない", "でしょう", "に{違|ちが}いない", "かな"], a: 2, why: "に違いない = must be." },
    { q: "「{疲|つか}れたでしょう？」 with rising tone means", o: ["You'll probably get tired", "You must be tired, right?", "I'm tired", "Don't get tired"], a: 1, why: "Rising でしょう seeks confirmation." }
  ],
  read: { title: "Weather report", lines: [
    ["{明日|あした}の{朝|あさ}は{晴|は}れるでしょう。", "Tomorrow morning will probably be sunny."],
    ["{午後|ごご}から{雲|くも}が{多|おお}くなって、{夕方|ゆうがた}には{雨|あめ}が{降|ふ}るかもしれません。", "Clouds will increase from the afternoon, and it may rain by evening."],
    ["{傘|かさ}を{持|も}って{出|で}かけてください。", "Please take an umbrella when you go out."],
    ["{週末|しゅうまつ}は{暖|あたた}かくなるに{違|ちが}いありません。", "The weekend is sure to be warm."],
    ["{花見|はなみ}にちょうどいい{天気|てんき}になるでしょう。", "It should be perfect weather for cherry-blossom viewing."]
  ]}
},
{
  id: "should-expected", unit: 3, title: "Should, expected, and reasons: べき, はず, わけ", short: "べき, はず, わけ",
  tk: "reasoning", dolly: "Cure Dolly わけ はず",
  core: "These three nouns each attach a kind of logic to a sentence. べき is what is right to do (a moral \"should\"). はず is what you expect from what you know (\"is supposed to\"). わけ is the underlying reason or conclusion (\"that means\", \"it's not that\").",
  points: [
    "べき: dictionary form + べきだ = should (strong, moral). する → すべき or するべき. べきではない = shouldn't.",
    "はず: plain form + はずだ = should be / is expected to. Nouns take の: {休|やす}みのはず. な-adj take な. はずがない = there's no way.",
    "わけ: plain form + わけだ = so that's why / that means. わけではない = it's not that... わけがない = no way. わけにはいかない = can't (for social or moral reasons).",
    "Compare: 「{行|い}くべきだ」 (you ought to go), 「{行|い}くはずだ」 (he's supposed to go), 「{行|い}くわけだ」 (so that's why he's going)."
  ],
  ex: [
    ["{約束|やくそく}は{守|まも}るべきだ。", "You should keep your promises."],
    ["{人|ひと}の{悪口|わるくち}を{言|い}うべきではない。", "You shouldn't speak ill of others."],
    ["{田中|たなか}さんはもう{着|つ}いているはずです。", "Tanaka-san should have arrived by now."],
    ["{今日|きょう}は{日曜日|にちようび}だから、{銀行|ぎんこう}は{休|やす}みのはずだ。", "It's Sunday, so the bank should be closed."],
    ["そんなはずがない。", "That can't be."],
    ["{三年|さんねん}も{日本|にほん}に{住|す}んでいたから、{日本語|にほんご}が{上手|じょうず}なわけだ。", "He lived in Japan for three years, so that's why his Japanese is good."],
    ["{肉|にく}が{嫌|きら}いなわけではない。", "It's not that I dislike meat."],
    ["こんな{難|むずか}しい{問題|もんだい}、{分|わ}かるわけがない。", "There's no way I can understand such a hard problem."],
    ["{明日|あした}は{試験|しけん}だから、{遊|あそ}ぶわけにはいかない。", "I have an exam tomorrow, so I can't go out and play."],
    ["{鍵|かぎ}はここに{置|お}いたはずなのに、ない。", "I'm sure I put the key here, but it's gone."],
    ["もっと{早|はや}く{言|い}うべきだった。", "I should have said it sooner."]
  ],
  quiz: [
    { q: "\"He's supposed to come at three.\"", o: ["{三時|さんじ}に{来|く}るべきだ", "{三時|さんじ}に{来|く}るはずだ", "{三時|さんじ}に{来|く}るわけだ", "{三時|さんじ}に{来|く}るかもしれない"], a: 1, why: "はず = expected." },
    { q: "\"It's not that I don't want to go.\"", o: ["{行|い}きたくないわけではない", "{行|い}きたくないはずがない", "{行|い}くべきではない", "{行|い}かないわけにはいかない"], a: 0, why: "わけではない = it's not that." },
    { q: "\"You should apologize.\" (moral)", o: ["{謝|あやま}るはずだ", "{謝|あやま}るべきだ", "{謝|あやま}るわけだ", "{謝|あやま}ったところだ"], a: 1, why: "べき = ought to." },
    { q: "\"Since it's Sunday, the store should be closed.\" Noun + はず:", o: ["{休|やす}みはず", "{休|やす}みのはず", "{休|やす}みなはず", "{休|やす}みだはず"], a: 1, why: "Nouns take の before はず." }
  ],
  read: { title: "The missing key", lines: [
    ["{昨日|きのう}の{夜|よる}、{鍵|かぎ}を{机|つくえ}の{上|うえ}に{置|お}いたはずだ。", "Last night I'm sure I put the key on the desk."],
    ["でも、{朝|あさ}{起|お}きたら、なかった。", "But when I woke up, it wasn't there."],
    ["{家|うち}に{住|す}んでいるのは{私|わたし}と{猫|ねこ}だから、{猫|ねこ}が{持|も}っていったわけだ。", "The only ones living here are the cat and me, so that means the cat took it."],
    ["{猫|ねこ}を{叱|しか}るべきか{考|かんが}えた。", "I thought about whether I should scold the cat."],
    ["でも、{猫|ねこ}が{悪|わる}いわけではない。{机|つくえ}の{上|うえ}に{置|お}いた{私|わたし}が{悪|わる}い。", "But it's not that the cat is to blame. I'm the one who left it on the desk."]
  ]}
},
{
  id: "amounts", unit: 3, title: "Amounts: only, too much, extent", short: "だけ, しか, ばかり, すぎる, ほど, さ",
  tk: "amount", dolly: "Cure Dolly だけ しか ばかり",
  core: "だけ and しか both mean \"only\" but they look from opposite sides. だけ is neutral: just this. しか means \"nothing but\", always takes a negative, and carries a feeling of not enough. ばかり means \"nothing but this\", too much of one thing.",
  points: [
    "だけ = only / just: 「{一|ひと}つだけ」, 「{見|み}るだけ」. It can replace が and を, or sit before other particles: 「{日本|にほん}にだけ」.",
    "しか + negative = only (and that's not much): 「{百円|ひゃくえん}しかない」 = I only have 100 yen.",
    "ばかり = nothing but, all the time: 「ゲームばかりしている」. た-form + ばかり = just did: 「{食|た}べたばかり」.",
    "すぎる = too much: stem + すぎる ({食|た}べすぎる), い-adj drop い ({高|たか}すぎる), な-adj stem ({静|しず}かすぎる). いい → よすぎる.",
    "ほど = to the extent of / about. 「{死|し}ぬほど{疲|つか}れた」. い-adj → noun with さ: {高|たか}さ (height), {大|おお}きさ (size)."
  ],
  ex: [
    ["{一|ひと}つだけください。", "Just one, please."],
    ["{見|み}ているだけです。", "I'm just looking."],
    ["{財布|さいふ}に{千円|せんえん}しかない。", "I've only got 1,000 yen in my wallet."],
    ["{日本語|にほんご}しか{話|はな}せない。", "I can only speak Japanese."],
    ["{弟|おとうと}はゲームばかりしている。", "My little brother does nothing but play games."],
    ["{日本|にほん}に{来|き}たばかりです。", "I just came to Japan."],
    ["{昨日|きのう}、{食|た}べすぎた。", "I ate too much yesterday."],
    ["この{靴|くつ}は{高|たか}すぎる。", "These shoes are too expensive."],
    ["{部屋|へや}が{静|しず}かすぎて、{少|すこ}し{怖|こわ}い。", "The room is so quiet it's a little scary."],
    ["{死|し}ぬほど{疲|つか}れた。", "I'm dead tired."],
    ["{富士山|ふじさん}の{高|たか}さは{約|やく}{三千七百|さんぜんななひゃく}メートルです。", "Mt. Fuji is about 3,700 meters high."],
    ["{肉|にく}ばかり{食|た}べないで、{野菜|やさい}も{食|た}べなさい。", "Don't eat only meat. Eat your vegetables too."]
  ],
  quiz: [
    { q: "\"I only have five minutes.\" (not much)", o: ["{五分|ごふん}だけある", "{五分|ごふん}しかない", "{五分|ごふん}ばかりある", "{五分|ごふん}すぎる"], a: 1, why: "しか + negative = only, not enough." },
    { q: "\"Too difficult\"", o: ["{難|むずか}しいすぎる", "{難|むずか}しすぎる", "{難|むずか}しくすぎる", "{難|むずか}しさすぎる"], a: 1, why: "い-adj: drop い + すぎる." },
    { q: "\"I just ate.\"", o: ["{食|た}べるばかり", "{食|た}べたばかり", "{食|た}べただけ", "{食|た}べたほど"], a: 1, why: "た + ばかり = just did." },
    { q: "{大|おお}きさ means", o: ["Big", "Size", "Too big", "Bigger"], a: 1, why: "い → さ makes a noun of degree." }
  ],
  read: { title: "Budget week", lines: [
    ["{今週|こんしゅう}はお{金|かね}を{使|つか}いすぎた。", "I spent too much money this week."],
    ["{財布|さいふ}には{五百円|ごひゃくえん}しか{残|のこ}っていない。", "I only have 500 yen left in my wallet."],
    ["{給料日|きゅうりょうび}は{来週|らいしゅう}だから、{今週|こんしゅう}はご{飯|はん}と{卵|たまご}だけで{生活|せいかつ}する。", "Payday is next week, so this week I'll live on just rice and eggs."],
    ["{毎日|まいにち}{卵|たまご}ばかりで、もう{飽|あ}きた。", "Eggs every single day. I'm already sick of it."],
    ["{来週|らいしゅう}は{死|し}ぬほど{肉|にく}を{食|た}べよう。", "Next week I'm going to eat meat till I drop."]
  ]}
}
);
