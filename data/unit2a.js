/* Unit 2: Essential grammar (part 1).
   Scope follows Tae Kim's "Essential Grammar" chapter (CC BY-NC-SA 3.0); core ideas draw on
   concepts taught by Cure Dolly (Organic Japanese). All text and sentences are original to this app.
   Cumulative rule: each lesson only uses grammar from Unit 1 and earlier Unit 2 lessons. */
window.LESSONS.push(
{
  id: "polite-form", unit: 2, title: "Polite form: です and ます", short: "verb stems, ます, です",
  tk: "polite", dolly: "Cure Dolly です ます polite",
  core: "Polite forms don't change the meaning, only the tone toward the listener. です is a polite engine for nouns and adjectives; ます is a polite helper that attaches to a verb's stem. Casual and polite sentences share the same core.",
  points: [
    "The verb stem is the form before ます. る-verbs: drop る ({食|た}べる → {食|た}べ). う-verbs: change the last sound to the i-row ({行|い}く → {行|い}き, {話|はな}す → {話|はな}し). する → し, {来|く}る → {来|き}.",
    "Stem + ます (do), ません (don't), ました (did), ませんでした (didn't).",
    "For nouns and な-adjectives, だ becomes です. Negative: じゃないです or じゃありません. Past: でした. Past negative: じゃなかったです or じゃありませんでした.",
    "い-adjectives just add です: {高|たか}いです, {高|たか}くないです, {高|たか}かったです. Never change い to でした.",
    "Use polite form with strangers, teachers, coworkers and anyone older. Use the plain form you learned in Unit 1 with friends and inside relative clauses."
  ],
  table: [["Plain", "Polite"], ["{食|た}べる", "{食|た}べます"], ["{食|た}べない", "{食|た}べません"], ["{食|た}べた", "{食|た}べました"], ["{食|た}べなかった", "{食|た}べませんでした"], ["{学生|がくせい}だ", "{学生|がくせい}です"], ["{学生|がくせい}だった", "{学生|がくせい}でした"], ["{高|たか}かった", "{高|たか}かったです"]],
  ex: [
    ["{私|わたし}は{学生|がくせい}です。", "I am a student."],
    ["{毎日|まいにち}、{日本語|にほんご}を{勉強|べんきょう}します。", "I study Japanese every day."],
    ["{肉|にく}は{食|た}べません。", "I don't eat meat."],
    ["{昨日|きのう}、{友達|ともだち}に{会|あ}いました。", "I met a friend yesterday."],
    ["{田中|たなか}さんは{来|き}ませんでした。", "Tanaka-san didn't come."],
    ["{今日|きょう}は{暑|あつ}いです。", "It's hot today."],
    ["{昨日|きのう}は{暑|あつ}くなかったです。", "It wasn't hot yesterday."],
    ["{先生|せんせい}は{親切|しんせつ}でした。", "The teacher was kind."],
    ["{部屋|へや}は{静|しず}かじゃありません。", "The room isn't quiet."],
    ["{駅|えき}で{待|ま}ちます。", "I'll wait at the station."],
    ["{昨日|きのう}{買|か}った{本|ほん}を{読|よ}みました。", "I read the book I bought yesterday."],
    ["{日本|にほん}の{映画|えいが}が{好|す}きです。", "I like Japanese movies."],
    ["{電気|でんき}を{消|け}しました。", "I turned off the light."]
  ],
  quiz: [
    { q: "Polite form of {行|い}く", o: ["{行|い}きます", "{行|い}くます", "{行|い}けます", "{行|い}かます"], a: 0, why: "う-verb: last sound to the i-row, then ます." },
    { q: "\"Didn't eat\" (polite)", o: ["{食|た}べませんでした", "{食|た}べないでした", "{食|た}べましたない", "{食|た}べなかったでした"], a: 0, why: "ません + でした." },
    { q: "\"It was expensive.\" (polite)", o: ["{高|たか}いでした", "{高|たか}かったです", "{高|たか}かったでした", "{高|たか}いだったです"], a: 1, why: "い-adjectives conjugate first, then add です." },
    { q: "Polite form of {来|く}る", o: ["{来|く}ります", "{来|こ}ます", "{来|き}ます", "{来|く}ます"], a: 2, why: "来る → 来ます (きます)." },
    { q: "Which belongs inside a relative clause?", o: ["{昨日|きのう}{買|か}いました{本|ほん}", "{昨日|きのう}{買|か}った{本|ほん}", "Both are standard", "Neither"], a: 1, why: "Clauses before a noun use the plain form." }
  ],
  read: { title: "Self-introduction", lines: [
    ["はじめまして。ジョエルです。", "Nice to meet you. I'm Joel."],
    ["アメリカ{人|じん}です。{学生|がくせい}じゃありません。", "I'm American. I'm not a student."],
    ["{毎日|まいにち}、{日本語|にほんご}を{勉強|べんきょう}します。", "I study Japanese every day."],
    ["{日本|にほん}の{映画|えいが}と{音楽|おんがく}が{好|す}きです。", "I like Japanese movies and music."],
    ["{去年|きょねん}、{日本|にほん}に{行|い}きました。とても{楽|たの}しかったです。", "Last year I went to Japan. It was a lot of fun."],
    ["よろしくお{願|ねが}いします。", "Nice to meet you (please treat me well)."]
  ], note: "はじめまして and よろしくお願いします are set greetings: learn them as whole phrases. とても = very." }
},
{
  id: "kosoado", unit: 2, title: "こ・そ・あ・ど: this, that, which", short: "これ, その, あそこ, どう",
  tk: "", dolly: "Cure Dolly それ その そんな そう",
  core: "Japanese builds its pointing words from four prefixes on one grid: こ (near me), そ (near you, or the thing just mentioned), あ (over there, away from us both), and ど (which?). Learn the grid once and you know twenty words.",
  points: [
    "これ / それ / あれ / どれ are things: this one, that one, that one over there, which one. They stand alone like nouns.",
    "この / その / あの / どの must be followed by a noun: この{本|ほん} (this book).",
    "ここ / そこ / あそこ / どこ are places. こう / そう / ああ / どう are ways (like this, like that, how?).",
    "こんな / そんな / あんな / どんな mean \"this kind of\" and come before a noun.",
    "そ also points back to something that was just said: 「それはいいね」 = that (thing you said) is good."
  ],
  table: [["", "こ", "そ", "あ", "ど"], ["thing", "これ", "それ", "あれ", "どれ"], ["+ noun", "この", "その", "あの", "どの"], ["place", "ここ", "そこ", "あそこ", "どこ"], ["way", "こう", "そう", "ああ", "どう"], ["kind", "こんな", "そんな", "あんな", "どんな"]],
  ex: [
    ["これは{私|わたし}の{本|ほん}です。", "This is my book."],
    ["それは{何|なん}？", "What is that?"],
    ["あの{人|ひと}は{田中|たなか}さんです。", "That person over there is Tanaka-san."],
    ["この{車|くるま}は{高|たか}くないです。", "This car isn't expensive."],
    ["トイレはどこ？", "Where's the bathroom?"],
    ["{駅|えき}はあそこです。", "The station is over there."],
    ["どの{本|ほん}が{好|す}き？", "Which book do you like?"],
    ["そんな{人|ひと}は{知|し}らない。", "I don't know that kind of person."],
    ["どんな{映画|えいが}が{好|す}き？", "What kind of movies do you like?"],
    ["ここで{待|ま}ちます。", "I'll wait here."],
    ["それはいいね。", "That's nice."],
    ["こう{書|か}きます。", "You write it like this."],
    ["{日本語|にほんご}はどう？", "How's (your) Japanese going?"]
  ],
  quiz: [
    { q: "\"This book\"", o: ["これ{本|ほん}", "この{本|ほん}", "ここ{本|ほん}", "こう{本|ほん}"], a: 1, why: "この must be followed by a noun." },
    { q: "\"Where is the station?\"  {駅|えき}は＿？", o: ["どれ", "どの", "どこ", "どう"], a: 2, why: "どこ asks about a place." },
    { q: "A thing near the listener, not the speaker:", o: ["これ", "それ", "あれ", "どれ"], a: 1, why: "そ = near you." },
    { q: "\"What kind of person?\"", o: ["どの{人|ひと}", "どんな{人|ひと}", "どれ{人|ひと}", "どう{人|ひと}"], a: 1, why: "どんな = what kind of." }
  ],
  read: { title: "At the bookshop", lines: [
    ["A：すみません、{日本語|にほんご}の{本|ほん}はどこ？", "Excuse me, where are the Japanese books?"],
    ["B：あそこです。あの{棚|たな}です。", "Over there. That shelf."],
    ["A：この{本|ほん}は{高|たか}いですね。", "This book is expensive, isn't it."],
    ["B：その{本|ほん}は{高|たか}いです。でも、これは{安|やす}いですよ。", "That book is expensive. But this one is cheap."],
    ["A：じゃ、それを{買|か}います。", "Then I'll buy that one."]
  ], note: "すみません = excuse me. じゃ = well then. 棚 = shelf." }
},
{
  id: "addressing-people", unit: 2, title: "Addressing people and the zero pronoun", short: "names, さん, 私/僕, あなた",
  tk: "people", dolly: "Cure Dolly zero pronoun",
  core: "Japanese has no true pronouns the way English does. Words like 私 and 彼 are ordinary nouns that are used sparingly. The default is the zero pronoun: leave the person out and let context fill them in. Saying 私は too often sounds self-centered, and あなた can sound cold.",
  points: [
    "Call people by name plus a title: {田中|たなか}さん (general), {田中|たなか}{先生|せんせい} (teachers, doctors), たろうくん (boys, juniors), はなちゃん (kids, close friends), {田中|たなか}{様|さま} (customers, very polite). Never add さん to your own name.",
    "Words for \"I\": {私|わたし} (neutral and polite), {僕|ぼく} (casual, often male), {俺|おれ} (rough, male), あたし (casual, female).",
    "Avoid あなた when you know someone's name. Use their name, or just drop the word.",
    "{彼|かれ} (he) and {彼女|かのじょ} (she) also mean boyfriend and girlfriend, so they are used carefully.",
    "Family words differ for your own family and someone else's: {母|はは} (my mother) vs. お{母|かあ}さん (your mother, or calling your own mom)."
  ],
  ex: [
    ["{田中|たなか}さん、おはようございます。", "Good morning, Tanaka-san."],
    ["{山田|やまだ}{先生|せんせい}は{来|き}ませんでした。", "Professor Yamada didn't come."],
    ["{僕|ぼく}も{行|い}く。", "I'm going too."],
    ["{俺|おれ}は{肉|にく}が{好|す}きだ。", "I like meat."],
    ["{明日|あした}、{来|く}る？", "(Are you) coming tomorrow?"],
    ["うん、{行|い}く。", "Yeah, (I'll) go."],
    ["{彼女|かのじょ}は{先生|せんせい}です。", "She is a teacher."],
    ["{母|はは}は{日本人|にほんじん}です。", "My mother is Japanese."],
    ["お{母|かあ}さんは{元気|げんき}？", "Is your mother well?"],
    ["はなちゃんは{今日|きょう}も{元気|げんき}だね。", "Hana is full of energy today too."],
    ["{昨日|きのう}、{映画|えいが}を{見|み}た。{面白|おもしろ}かった。", "(I) saw a movie yesterday. (It) was interesting."],
    ["{山田|やまだ}{様|さま}、こちらへどうぞ。", "Mr. Yamada, this way please."]
  ],
  quiz: [
    { q: "How would you refer to yourself politely at work?", o: ["{俺|おれ}", "{私|わたし}", "{私|わたし}さん", "あたし"], a: 1, why: "私 is neutral and polite." },
    { q: "You know the listener's name is Sato. \"Are you going?\"", o: ["あなたは{行|い}きますか", "{佐藤|さとう}さんは{行|い}きますか", "{佐藤|さとう}は{行|い}きますか", "{彼|かれ}は{行|い}きますか"], a: 1, why: "Use the name with さん instead of あなた." },
    { q: "In 「{昨日|きのう}、{映画|えいが}を{見|み}た。」 who saw the movie?", o: ["Always \"I\"", "Whoever context points to (zero pronoun)", "The movie", "Nobody"], a: 1, why: "The zero pronoun takes its meaning from context." },
    { q: "\"My mother\" (talking to others)", o: ["お{母|かあ}さん", "{母|はは}", "{母|はは}さん", "{母|はは}{様|さま}"], a: 1, why: "Use the plain family word for your own family." }
  ],
  read: { title: "Who's who", lines: [
    ["{僕|ぼく}の{友達|ともだち}のけんたくんは{大学生|だいがくせい}だ。", "My friend Kenta is a university student."],
    ["けんたくんのお{母|かあ}さんは{先生|せんせい}だ。", "Kenta's mother is a teacher."],
    ["{昨日|きのう}、けんたくんの{家|うち}に{行|い}った。", "Yesterday I went to Kenta's house."],
    ["お{母|かあ}さんは{親切|しんせつ}だった。{料理|りょうり}が{上手|じょうず}だった。", "His mother was kind. She was good at cooking."],
    ["{僕|ぼく}の{母|はは}も{料理|りょうり}が{好|す}きだ。", "My mom likes cooking too."]
  ]}
},
{
  id: "questions", unit: 2, title: "Questions: か and question words", short: "か, かどうか, 何か, 誰も",
  tk: "question", dolly: "Cure Dolly か particle questions",
  core: "か marks uncertainty. At the end of a sentence it makes a question. Placed after a question word it makes \"some-\" (何か = something). Inside a sentence it makes a buried question that acts like a noun.",
  points: [
    "Polite questions add か: 「{行|い}きますか。」. Casual questions usually drop か and rise in tone: 「{行|い}く？」. A bare casual か can sound rough.",
    "Never put だ before か at the end of a question: 「{学生|がくせい}ですか」 or 「{学生|がくせい}？」, not 学生だか.",
    "Buried questions: put か after a plain clause to make it a noun. 「{何|なに}を{食|た}べたか{分|わ}からない」 = (I) don't know what (I) ate. Use かどうか for yes/no: 「{行|い}くかどうか」 = whether (I'll) go. A noun takes no だ before か.",
    "Question word + か = some-: {何|なに}か (something), {誰|だれ}か (someone), どこか (somewhere), いつか (sometime).",
    "Question word + も with a negative = no-: {何|なに}も{ない} (nothing), {誰|だれ}もいない (nobody). Question word + でも = any-: {何|なん}でも (anything), {誰|だれ}でも (anyone)."
  ],
  ex: [
    ["{田中|たなか}さんは{学生|がくせい}ですか。", "Is Tanaka-san a student?"],
    ["{明日|あした}、{来|く}る？", "Are you coming tomorrow?"],
    ["{何|なに}を{食|た}べましたか。", "What did you eat?"],
    ["{誰|だれ}が{来|く}るか{分|わ}からない。", "I don't know who is coming."],
    ["{行|い}くかどうか{分|わ}かりません。", "I don't know whether I'll go."],
    ["{何|なに}か{食|た}べた？", "Did you eat something?"],
    ["{何|なに}も{食|た}べなかった。", "I didn't eat anything."],
    ["{誰|だれ}かいますか。", "Is anyone there?"],
    ["{部屋|へや}には{誰|だれ}もいなかった。", "There was nobody in the room."],
    ["いつか{日本|にほん}に{行|い}く。", "I'll go to Japan someday."],
    ["{何|なん}でもいいです。", "Anything is fine."],
    ["どこかで{会|あ}いましたか。", "Have we met somewhere?"],
    ["この{本|ほん}が{面白|おもしろ}いかどうか{知|し}らない。", "I don't know whether this book is interesting."]
  ],
  quiz: [
    { q: "\"I didn't see anything.\"", o: ["{何|なに}か{見|み}なかった", "{何|なに}も{見|み}なかった", "{何|なん}でも{見|み}なかった", "{何|なに}を{見|み}なかった"], a: 1, why: "Question word + も with a negative = nothing." },
    { q: "\"Whether it's true\"  {本当|ほんとう}＿", o: ["だかどうか", "かどうか", "でもか", "もか"], a: 1, why: "A noun takes no だ before か." },
    { q: "\"Someone came.\"", o: ["{誰|だれ}も{来|き}た", "{誰|だれ}か{来|き}た", "{誰|だれ}でも{来|き}た", "{誰|だれ}は{来|き}た"], a: 1, why: "Question word + か = some-." },
    { q: "Natural casual question: \"Are you going?\"", o: ["{行|い}くだか？", "{行|い}く？", "{行|い}きか？", "{行|い}くだ？"], a: 1, why: "Casual questions usually drop か and rise in pitch." }
  ],
  read: { title: "The empty classroom", lines: [
    ["{朝|あさ}、{教室|きょうしつ}に{行|い}きました。", "In the morning I went to the classroom."],
    ["{誰|だれ}もいませんでした。", "Nobody was there."],
    ["{今日|きょう}は{授業|じゅぎょう}があるかどうか{分|わ}かりませんでした。", "I didn't know whether there was class today."],
    ["{田中|たなか}さんに{聞|き}きました。「{今日|きょう}、{授業|じゅぎょう}ある？」", "I asked Tanaka-san: \"Is there class today?\""],
    ["「ないよ。{今日|きょう}は{休|やす}みだよ。{知|し}らなかった？」", "\"No. It's a holiday today. You didn't know?\""],
    ["{何|なに}も{言|い}えませんでした。", "I couldn't say anything."]
  ], note: "聞く = ask / listen. 言えません = can't say (potential form, coming soon)." }
},
{
  id: "te-form", unit: 2, title: "The て-form and joining sentences", short: "て, くて, で, から, けど, のに, たり",
  tk: "compound", dolly: "Cure Dolly te form compound sentences",
  core: "The て-form is a connector: it hands the sentence on to whatever comes next, and doesn't close it. The final engine sets the tense for everything. 「{起|お}きて、{食|た}べて、{出|で}た」 is all past because the last verb is.",
  points: [
    "Verbs: take the past form and change た→て, だ→で. {食|た}べた → {食|た}べて, {飲|の}んだ → {飲|の}んで, {行|い}った → {行|い}って.",
    "い-adjectives: い → くて ({高|たか}くて). Nouns and な-adjectives: で ({学生|がくせい}で, {静|しず}かで). Negatives: ない → なくて.",
    "から gives a reason: 「{暑|あつ}いから{寝|ね}ない」 = because it's hot, (I) won't sleep. Nouns need だ: {雨|あめ}だから. ので is softer and more polite (nouns: {雨|あめ}なので).",
    "けど (casual) and が (polite) mean but: 「{高|たか}いけど{買|か}う」. のに means \"even though\" and expresses surprise or frustration: 「{勉強|べんきょう}したのに{分|わ}からない」.",
    "A bare て-form is also a casual request: 「{待|ま}って」 = wait, 「{見|み}て」 = look. Add ね to soften it.",
    "〜たり〜たりする lists sample actions: 「{本|ほん}を{読|よ}んだり、{映画|えいが}を{見|み}たりする」 = (I) do things like reading books and watching movies."
  ],
  table: [["Ending", "て-form"], ["る-verb", "{食|た}べて"], ["う / つ / る", "{買|か}って, {待|ま}って, {帰|かえ}って"], ["む / ぶ / ぬ", "{飲|の}んで, {遊|あそ}んで"], ["く / ぐ", "{書|か}いて, {泳|およ}いで ({行|い}って)"], ["す", "{話|はな}して"], ["い-adj / な-adj, noun", "{高|たか}くて / {静|しず}かで"]],
  ex: [
    ["{朝|あさ}{起|お}きて、ご{飯|はん}を{食|た}べて、{学校|がっこう}に{行|い}った。", "I got up, ate breakfast and went to school."],
    ["この{部屋|へや}は{広|ひろ}くて、{静|しず}かです。", "This room is spacious and quiet."],
    ["{田中|たなか}さんは{学生|がくせい}で、{山田|やまだ}さんは{先生|せんせい}です。", "Tanaka-san is a student and Yamada-san is a teacher."],
    ["{雨|あめ}だから、{行|い}かない。", "Since it's raining, I won't go."],
    ["{時間|じかん}がないので、タクシーで{行|い}きます。", "Since there's no time, I'll go by taxi."],
    ["{高|たか}いけど、{買|か}った。", "It was expensive, but I bought it."],
    ["{日本語|にほんご}は{難|むずか}しいですが、{面白|おもしろ}いです。", "Japanese is hard, but it's interesting."],
    ["{勉強|べんきょう}したのに、{分|わ}からなかった。", "Even though I studied, I didn't understand."],
    ["{休|やす}みの{日|ひ}は{本|ほん}を{読|よ}んだり、{映画|えいが}を{見|み}たりする。", "On days off I do things like read and watch movies."],
    ["お{金|かね}がなくて、{何|なに}も{買|か}わなかった。", "I had no money, so I didn't buy anything."],
    ["{家|うち}に{帰|かえ}って{寝|ね}た。", "I went home and slept."],
    ["{安|やす}くておいしい{店|みせ}を{知|し}らない？", "Don't you know a cheap, tasty place?"],
    ["{電気|でんき}を{消|け}して、{窓|まど}を{閉|し}めた。", "I turned off the light and closed the window."]
  ],
  quiz: [
    { q: "て-form of {飲|の}む", o: ["{飲|の}みて", "{飲|の}んで", "{飲|の}って", "{飲|の}いて"], a: 1, why: "む → んで." },
    { q: "\"Cheap and tasty\"", o: ["{安|やす}いておいしい", "{安|やす}くておいしい", "{安|やす}でおいしい", "{安|やす}いでおいしい"], a: 1, why: "い → くて." },
    { q: "\"Because it's rain\"", o: ["{雨|あめ}から", "{雨|あめ}だから", "{雨|あめ}なから", "{雨|あめ}でから"], a: 1, why: "A noun needs だ before から." },
    { q: "\"Even though I waited, he didn't come.\"", o: ["{待|ま}ったから{来|こ}なかった", "{待|ま}ったのに{来|こ}なかった", "{待|ま}ってたり{来|こ}なかった", "{待|ま}ったで{来|こ}なかった"], a: 1, why: "のに = even though, with frustration." },
    { q: "In 「{起|お}きて、{食|た}べて、{出|で}た」 what tense is 起きて?", o: ["Present", "Past (set by the last verb)", "Future", "Command"], a: 1, why: "The final engine sets the tense." }
  ],
  read: { title: "A Saturday", lines: [
    ["{土曜日|どようび}は{朝|あさ}{遅|おそ}く{起|お}きて、コーヒーを{飲|の}んだ。", "On Saturday I got up late and drank coffee."],
    ["{天気|てんき}がよくて、{暖|あたた}かかったから、{公園|こうえん}に{行|い}った。", "The weather was nice and warm, so I went to the park."],
    ["{公園|こうえん}で{本|ほん}を{読|よ}んだり、{音楽|おんがく}を{聞|き}いたりした。", "At the park I read, listened to music, and so on."],
    ["{友達|ともだち}に{電話|でんわ}したけど、{出|で}なかった。", "I called a friend, but they didn't pick up."],
    ["{天気|てんき}がよかったのに、{夕方|ゆうがた}、{雨|あめ}が{降|ふ}った。", "Even though the weather had been nice, it rained in the evening."],
    ["{家|うち}に{帰|かえ}って、{早|はや}く{寝|ね}た。", "I went home and went to bed early."]
  ]}
},
{
  id: "te-iru", unit: 2, title: "ている, てある, ておく, てしまう", short: "ongoing, prepared, done",
  tk: "teform", dolly: "Cure Dolly ている ておく てある",
  core: "These are helper verbs that ride on a て-form. Each adds one idea: いる (a state that continues), ある (left in a state by someone), おく (done in advance), しまう (completely done, often with regret). The main verb tells you what happened, and the helper tells you how it stands now.",
  points: [
    "ている with an action means \"is doing\": 「{食|た}べている」 = is eating. With a change verb it means the result continues: 「{結婚|けっこん}している」 = is married, 「{知|し}っている」 = knows. Casual speech shortens it to てる.",
    "てある with a transitive verb means \"has been done (by someone) and stays that way\": 「{窓|まど}が{開|あ}けてある」 = the window has been left open. The object takes が.",
    "ておく means \"do in advance / for later\": 「ビールを{買|か}っておく」 = buy beer ahead of time. Casually it becomes とく: {買|か}っとく.",
    "てしまう means \"end up doing / do completely\", often with regret: 「{全部|ぜんぶ}{食|た}べてしまった」 = (I) ate it all.",
    "ていく and てくる add a direction in space or time: 「{持|も}っていく」 = take (it) along, 「{寒|さむ}くなってきた」 = it has been getting cold."
  ],
  ex: [
    ["{今|いま}、ご{飯|はん}を{食|た}べています。", "I'm eating now."],
    ["{田中|たなか}さんは{結婚|けっこん}している。", "Tanaka-san is married."],
    ["その{人|ひと}を{知|し}ってる？", "Do you know that person?"],
    ["{雨|あめ}が{降|ふ}ってる。", "It's raining."],
    ["{窓|まど}が{開|あ}けてある。", "The window has been left open."],
    ["{窓|まど}が{開|あ}いている。", "The window is open."],
    ["パーティーの{前|まえ}に、ビールを{買|か}っておく。", "Before the party, I'll buy beer in advance."],
    ["{宿題|しゅくだい}を{忘|わす}れてしまった。", "I (stupidly) forgot my homework."],
    ["ケーキを{全部|ぜんぶ}{食|た}べちゃった。", "I ate the whole cake."],
    ["{傘|かさ}を{持|も}っていって。", "Take an umbrella with you."],
    ["{寒|さむ}くなってきた。", "It's gotten cold."],
    ["{日本語|にほんご}が{分|わ}かってきました。", "I've started to understand Japanese."],
    ["{部屋|へや}の{電気|でんき}がついてる。{誰|だれ}かいる？", "The room's light is on. Is someone there?"]
  ],
  quiz: [
    { q: "\"(She) knows Tanaka.\"", o: ["{田中|たなか}さんを{知|し}る", "{田中|たなか}さんを{知|し}っている", "{田中|たなか}さんを{知|し}っておく", "{田中|たなか}さんを{知|し}ってある"], a: 1, why: "知る uses ている for \"know\"." },
    { q: "\"The door has been (deliberately) left open.\"", o: ["ドアが{開|あ}けてある", "ドアを{開|あ}いている", "ドアが{開|あ}けておく", "ドアを{開|あ}けてしまう"], a: 0, why: "Transitive verb + てある, and the object takes が." },
    { q: "\"I'll read it beforehand.\"", o: ["{読|よ}んでいる", "{読|よ}んでおく", "{読|よ}んである", "{読|よ}んでくる"], a: 1, why: "ておく = do in advance." },
    { q: "{食|た}べちゃった is short for", o: ["{食|た}べている", "{食|た}べてしまった", "{食|た}べておいた", "{食|た}べてきた"], a: 1, why: "てしまった → ちゃった." },
    { q: "{結婚|けっこん}している means", o: ["Is getting married right now", "Is married", "Will marry", "Married someone just now"], a: 1, why: "With change verbs, ている is the continuing result." }
  ],
  read: { title: "Getting ready", lines: [
    ["{明日|あした}、{友達|ともだち}が{家|うち}に{来|き}ます。", "A friend is coming over tomorrow."],
    ["{部屋|へや}をきれいにしておきました。", "I cleaned the room in advance."],
    ["{飲|の}み{物|もの}も{買|か}ってあります。", "Drinks are already bought, too."],
    ["でも、ケーキを{全部|ぜんぶ}{食|た}べてしまいました。", "But I ate the whole cake."],
    ["{今|いま}、もう{一|ひと}つ{作|つく}っています。", "Right now I'm making another one."],
    ["{外|そと}は{暗|くら}くなってきました。", "It's been getting dark outside."]
  ], note: "もう一つ = one more." }
},
{
  id: "potential", unit: 2, title: "Potential form: can do", short: "られる, える, できる",
  tk: "potential", dolly: "Cure Dolly potential form",
  core: "The potential form isn't an action; it describes a state of being able. The thing that can be done usually becomes the が-subject: 「{日本語|にほんご}が{話|はな}せる」 = Japanese is speak-able (for me). That's why が often replaces を with potentials.",
  points: [
    "る-verbs: る → られる. {食|た}べる → {食|た}べられる. In casual speech the ら is often dropped: {食|た}べれる.",
    "う-verbs: change the last sound to the e-row, then add る. {話|はな}す → {話|はな}せる, {行|い}く → {行|い}ける, {読|よ}む → {読|よ}める.",
    "する → できる, {来|く}る → {来|こ}られる. A noun + ができる means can do it: {日本語|にほんご}ができる.",
    "Potential verbs are る-verbs themselves: {話|はな}せない, {話|はな}せた, {話|はな}せます.",
    "{見|み}える (be visible) and {聞|き}こえる (be audible) describe things reaching your senses on their own. {見|み}られる and {聞|き}ける mean you're able to go and see or hear something."
  ],
  table: [["Verb", "Potential"], ["{食|た}べる", "{食|た}べられる"], ["{話|はな}す", "{話|はな}せる"], ["{行|い}く", "{行|い}ける"], ["{待|ま}つ", "{待|ま}てる"], ["する", "できる"], ["{来|く}る", "{来|こ}られる"]],
  ex: [
    ["{日本語|にほんご}が{話|はな}せます。", "I can speak Japanese."],
    ["{刺身|さしみ}が{食|た}べられない。", "I can't eat sashimi."],
    ["{漢字|かんじ}が{少|すこ}し{読|よ}める。", "I can read a little kanji."],
    ["{明日|あした}は{来|こ}られますか。", "Can you come tomorrow?"],
    ["ピアノができる。", "I can play piano."],
    ["{昨日|きのう}は{寝|ね}られなかった。", "I couldn't sleep last night."],
    ["ここから{富士山|ふじさん}が{見|み}える。", "You can see Mt. Fuji from here."],
    ["{音楽|おんがく}が{聞|き}こえる。", "I can hear music."],
    ["{一人|ひとり}で{行|い}ける？", "Can you go by yourself?"],
    ["{忙|いそが}しくて、{友達|ともだち}に{会|あ}えなかった。", "I was busy and couldn't meet my friend."],
    ["この{水|みず}は{飲|の}めますか。", "Is this water drinkable?"],
    ["{泳|およ}げない{人|ひと}もいる。", "There are also people who can't swim."]
  ],
  quiz: [
    { q: "Potential of {読|よ}む", o: ["{読|よ}まれる", "{読|よ}める", "{読|よ}みれる", "{読|よ}むられる"], a: 1, why: "う-verb: e-row + る." },
    { q: "Potential of する", o: ["しれる", "される", "できる", "すれる"], a: 2, why: "する → できる." },
    { q: "\"I can see the sea from here.\" (it's in view)", o: ["{海|うみ}が{見|み}える", "{海|うみ}を{見|み}る", "{海|うみ}が{見|み}せる", "{海|うみ}に{見|み}られる"], a: 0, why: "見える = be visible." },
    { q: "\"I couldn't meet (him).\"", o: ["{会|あ}えなかった", "{会|あ}わなかった", "{会|あ}えない", "{会|あ}られなかった"], a: 0, why: "会う → 会える → 会えなかった." }
  ],
  read: { title: "Progress", lines: [
    ["{去年|きょねん}は{日本語|にほんご}が{全然|ぜんぜん}{話|はな}せませんでした。", "Last year I couldn't speak Japanese at all."],
    ["ひらがなも{読|よ}めなかった。", "I couldn't even read hiragana."],
    ["{今|いま}は{簡単|かんたん}な{本|ほん}が{読|よ}めます。", "Now I can read simple books."],
    ["{日本|にほん}の{映画|えいが}も{少|すこ}し{分|わ}かる。", "I can understand Japanese movies a little, too."],
    ["{来年|らいねん}は{日本|にほん}に{行|い}けるかな。", "I wonder if I can go to Japan next year."]
  ], note: "かな = I wonder (casual)." }
},
{
  id: "naru-suru", unit: 2, title: "Becoming and deciding: なる and する", short: "になる, くする, ことにする, ようになる",
  tk: "surunaru", dolly: "Cure Dolly ようになる ことにする",
  core: "なる is a change that happens and する is a change someone makes. Feed them an adverb stem (く or に) and you get \"become X\" or \"make it X\". With こと and よう they move up a level, to decisions and changes in habit.",
  points: [
    "Noun / な-adj + になる = become: {先生|せんせい}になる, {静|しず}かになる. い-adj: く + なる: {暑|あつ}くなる.",
    "Same with する = make it so, or decide on: {部屋|へや}をきれいにする, コーヒーにする (I'll have coffee).",
    "こと turns a verb into a thing: {泳|およ}ぐこと = swimming. Verb + ことにする = decide to; ことになる = it's been decided / it turned out that.",
    "Verb + ようになる = come to (be able to) do: {読|よ}めるようになった. Verb + ようにする = make an effort to: {毎日|まいにち}{走|はし}るようにしている.",
    "こと also makes \"can\" and \"have done\": {泳|およ}ぐことができる (can swim), {行|い}ったことがある (have been)."
  ],
  ex: [
    ["{弟|おとうと}は{医者|いしゃ}になった。", "My little brother became a doctor."],
    ["{部屋|へや}が{暖|あたた}かくなった。", "The room got warm."],
    ["{日本語|にほんご}が{上手|じょうず}になりましたね。", "Your Japanese has gotten good."],
    ["{私|わたし}はコーヒーにします。", "I'll have coffee."],
    ["{音|おと}を{小|ちい}さくして。", "Turn the sound down."],
    ["{日本|にほん}に{行|い}くことにした。", "I decided to go to Japan."],
    ["{来月|らいげつ}、{大阪|おおさか}に{引|ひ}っ{越|こ}すことになりました。", "It's been decided that I'm moving to Osaka next month."],
    ["{漢字|かんじ}が{読|よ}めるようになった。", "I've become able to read kanji."],
    ["{毎日|まいにち}、{野菜|やさい}を{食|た}べるようにしています。", "I make a point of eating vegetables every day."],
    ["{泳|およ}ぐことができますか。", "Can you swim?"],
    ["{日本|にほん}に{行|い}ったことがある。", "I have been to Japan."],
    ["{寿司|すし}を{食|た}べたことがない。", "I've never eaten sushi."],
    ["{本|ほん}を{読|よ}むことが{好|す}きです。", "I like reading books."]
  ],
  quiz: [
    { q: "\"It got cold.\"", o: ["{寒|さむ}いになった", "{寒|さむ}くなった", "{寒|さむ}になった", "{寒|さむ}くした"], a: 1, why: "い-adj: く + なる." },
    { q: "\"I decided to quit.\"", o: ["やめることになった", "やめることにした", "やめるようにした", "やめるようになった"], a: 1, why: "ことにする = I decide." },
    { q: "\"I've been to Kyoto.\"", o: ["{京都|きょうと}に{行|い}くことがある", "{京都|きょうと}に{行|い}ったことがある", "{京都|きょうと}に{行|い}ったようになる", "{京都|きょうと}に{行|い}くことにした"], a: 1, why: "Past + ことがある = have done." },
    { q: "\"I came to like natto.\"", o: ["{納豆|なっとう}が{好|す}きになった", "{納豆|なっとう}が{好|す}きくなった", "{納豆|なっとう}を{好|す}きにした", "{納豆|なっとう}が{好|す}きようになった"], a: 0, why: "好き is a な-adjective: に + なる." }
  ],
  read: { title: "A decision", lines: [
    ["{去年|きょねん}、{日本語|にほんご}を{勉強|べんきょう}することにしました。", "Last year I decided to study Japanese."],
    ["{最初|さいしょ}は{難|むずか}しかったですが、{毎日|まいにち}{勉強|べんきょう}するようにしました。", "At first it was hard, but I made a point of studying daily."],
    ["{今|いま}は{簡単|かんたん}な{会話|かいわ}ができるようになりました。", "Now I can hold a simple conversation."],
    ["{来年|らいねん}、{東京|とうきょう}の{会社|かいしゃ}で{働|はたら}くことになりました。", "It's been arranged that I'll work at a Tokyo company next year."],
    ["{日本|にほん}に{住|す}んだことがないので、{楽|たの}しみです。", "I've never lived in Japan, so I'm looking forward to it."]
  ], note: "楽しみ = something to look forward to." }
},
{
  id: "conditionals", unit: 2, title: "Conditionals: と, なら, ば, たら", short: "if and when",
  tk: "conditionals", dolly: "Cure Dolly conditionals ば たら なら と",
  core: "Japanese has four \"ifs\", each with its own logic. と: whenever A, B naturally follows. なら: given the topic A, here's my comment. ば: hypothetical, and B depends on A. たら: once A has happened, then B. When in doubt, たら is the safest all-rounder.",
  points: [
    "と: plain non-past + と. Natural or automatic results: 「ボタンを{押|お}すと、ドアが{開|あ}く」. No requests or intentions after と.",
    "なら: plain form or noun + なら. \"If that's the case...\". Often answers what someone just said: 「{日本|にほん}に{行|い}くなら、{京都|きょうと}がいいよ」.",
    "ば: う-verbs → e-row + ば ({行|い}けば), る-verbs → れば ({食|た}べれば), い-adj → ければ ({高|たか}ければ), nouns → であれば. Negatives: なければ.",
    "たら: past form + ら. {行|い}ったら, {高|たか}かったら, {雨|あめ}だったら. Also \"when / after\": 「{家|うち}に{帰|かえ}ったら{電話|でんわ}して」.",
    "もし adds \"if by any chance\" to the start of any of them."
  ],
  ex: [
    ["{春|はる}になると、{暖|あたた}かくなる。", "When spring comes, it gets warm."],
    ["このボタンを{押|お}すと、{電気|でんき}がつきます。", "Press this button and the light comes on."],
    ["{田中|たなか}さんが{行|い}くなら、{私|わたし}も{行|い}く。", "If Tanaka-san is going, I'll go too."],
    ["{寿司|すし}なら、あの{店|みせ}がいいよ。", "If it's sushi, that place is good."],
    ["{安|やす}ければ{買|か}う。", "If it's cheap, I'll buy it."],
    ["{勉強|べんきょう}すれば、{分|わ}かるようになる。", "If you study, you'll come to understand."],
    ["{時間|じかん}がなければ、{明日|あした}でもいいです。", "If you don't have time, tomorrow is fine too."],
    ["{雨|あめ}だったら、{行|い}きません。", "If it rains, I won't go."],
    ["{家|うち}に{着|つ}いたら、{電話|でんわ}してね。", "Call me when you get home."],
    ["もしお{金|かね}があったら、{世界|せかい}を{旅行|りょこう}する。", "If I had money, I'd travel the world."],
    ["{駅|えき}に{行|い}ったら、{田中|たなか}さんがいた。", "When I went to the station, Tanaka-san was there."],
    ["{分|わ}からなかったら、{聞|き}いてね。", "If you don't understand, ask me, OK?"]
  ],
  quiz: [
    { q: "ば form of {行|い}く", o: ["{行|い}けば", "{行|い}くば", "{行|い}かば", "{行|い}きば"], a: 0, why: "う-verb: e-row + ば." },
    { q: "\"Call me when you arrive.\"", o: ["{着|つ}くと{電話|でんわ}して", "{着|つ}いたら{電話|でんわ}して", "{着|つ}くなら{電話|でんわ}して", "{着|つ}けば{電話|でんわ}して"], a: 1, why: "たら = once A happens, and a request can follow." },
    { q: "A: \"I'm going to Japan.\" B: \"If you're going to Japan, see Kyoto.\"", o: ["{行|い}くと", "{行|い}けば", "{行|い}くなら", "{行|い}ったら"], a: 2, why: "なら responds to a given situation." },
    { q: "ば form of {高|たか}い", o: ["{高|たか}いば", "{高|たか}ければ", "{高|たか}くば", "{高|たか}かれば"], a: 1, why: "い → ければ." },
    { q: "Natural automatic result: \"When you turn right, there's a bank.\"", o: ["{右|みぎ}に{曲|ま}がると{銀行|ぎんこう}がある", "{右|みぎ}に{曲|ま}がるなら{銀行|ぎんこう}がある", "Both are equally natural", "Neither"], a: 0, why: "と is for natural consequences like directions." }
  ],
  read: { title: "Directions", lines: [
    ["{駅|えき}を{出|で}ると、{大|おお}きい{道|みち}があります。", "When you leave the station, there's a big road."],
    ["その{道|みち}をまっすぐ{行|い}くと、{右|みぎ}に{銀行|ぎんこう}が{見|み}えます。", "Go straight along it and you'll see a bank on the right."],
    ["{銀行|ぎんこう}の{前|まえ}で{左|ひだり}に{曲|ま}がれば、{私|わたし}の{家|うち}です。", "If you turn left in front of the bank, that's my house."],
    ["{分|わ}からなかったら、{電話|でんわ}してください。", "If you can't find it, please call me."],
    ["{車|くるま}で{来|く}るなら、{駐車場|ちゅうしゃじょう}は{家|うち}の{後|うし}ろです。", "If you're coming by car, the parking is behind the house."]
  ], note: "まっすぐ = straight ahead. 曲がる = turn." }
}
);
