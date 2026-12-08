/*
  Grammar lessons for the study hub.
  Order and scope follow the "Basic Grammar" chapter of Tae Kim's Guide to Learning Japanese
  (https://guidetojapanese.org/learn/grammar, CC BY-NC-SA 3.0). Explanations, example sentences,
  readings and exercises here are written for this app.
  Video links point to Organic Japanese with Cure Dolly on YouTube (search links, not copies).

  Sentence markup: {漢字|かんじ} = kanji with furigana.
  Rule: every example, reading and exercise only uses grammar from its own lesson or earlier ones.
*/
window.LESSONS = [
{
  id: "state-of-being", unit: 1, core: "Every Japanese sentence has a core: a subject and an engine that closes the sentence. The engine is a verb, an い-adjective, or a noun with だ. In 「{学生|がくせい}だ。」 the subject is invisible. Think of it as a zero pronoun that means whoever or whatever the context points to. Japanese isn't missing an \"I\" here; it simply doesn't need to say it.", title: "State of being: だ", short: "だ, じゃない, だった",
  tk: "stateofbeing", dolly: "Cure Dolly だ copula",
  points: [
    "A noun on its own can already be a whole sentence. 「{学生|がくせい}。」 means \"(it's / I'm) a student\". Japanese drops anything the listener can work out from context, so there is usually no \"I\", \"it\" or \"he\".",
    "Adding だ declares it firmly: 「{学生|がくせい}だ。」. It is casual speech; the polite version, です, comes in a later unit.",
    "だ only goes on nouns (and な-adjectives, next lessons). Never put it after a verb or an い-adjective.",
    "Conjugate the state of being, not the noun: じゃない (is not), だった (was), じゃなかった (was not)."
  ],
  table: [["", "Positive", "Negative"], ["Present", "{学生|がくせい}(だ)", "{学生|がくせい}じゃない"], ["Past", "{学生|がくせい}だった", "{学生|がくせい}じゃなかった"]],
  ex: [
    ["{人|ひと}だ。", "(It) is a person."],
    ["{学生|がくせい}だ。", "(I) am a student."],
    ["{学生|がくせい}じゃない。", "(I) am not a student."],
    ["{友達|ともだち}だった。", "(He) was a friend."],
    ["{友達|ともだち}じゃなかった。", "(She) was not a friend."],
    ["{先生|せんせい}だ。", "(She) is a teacher."],
    ["{日本人|にほんじん}じゃない。", "(He) is not Japanese."],
    ["{学生|がくせい}だった。", "(I) was a student."],
    ["{雨|あめ}だ。", "It's rain. (It's raining.)"],
    ["{休|やす}みだった。", "(It) was a day off."],
    ["{子供|こども}じゃなかった。", "(I) was not a child."],
    ["{本|ほん}じゃない。", "(It) is not a book."]
  ],
  quiz: [
    { q: "\"Was not a student\"", o: ["{学生|がくせい}じゃない", "{学生|がくせい}だった", "{学生|がくせい}じゃなかった", "{学生|がくせい}だ"], a: 2, why: "Past negative of the state of being is じゃなかった." },
    { q: "\"(It) was rain.\"", o: ["{雨|あめ}だった。", "{雨|あめ}じゃない。", "{雨|あめ}だ。", "{雨|あめ}じゃなかった。"], a: 0, why: "だ becomes だった in the past." },
    { q: "Which says \"(He) is not a teacher\"?", o: ["{先生|せんせい}だ。", "{先生|せんせい}じゃない。", "{先生|せんせい}だった。", "{先生|せんせい}じゃなかった。"], a: 1, why: "じゃない is the present negative." },
    { q: "What does 「{友達|ともだち}だ。」 leave unsaid?", o: ["Who or what is the friend", "The verb", "The tense", "Nothing"], a: 0, why: "The subject is dropped because context supplies it." }
  ],
  read: { title: "Who is it?", lines: [
    ["{先生|せんせい}？", "A teacher?"],
    ["ううん、{先生|せんせい}じゃない。", "No, not a teacher."],
    ["{学生|がくせい}？", "A student?"],
    ["うん、{学生|がくせい}だ。", "Yeah, a student."],
    ["{友達|ともだち}？", "A friend?"],
    ["{友達|ともだち}じゃなかった。{今|いま}は{友達|ともだち}だ。", "Wasn't a friend. Now (he's) a friend."]
  ]}
},
{
  id: "particles-wa-mo-ga", unit: 1, core: "Only が belongs to the logical core: it marks the subject of the engine. は sits outside the core. It is a flag meaning \"speaking of X\", and it often stands in for a が (or を) that it hides. So 「{私|わたし}は{学生|がくせい}だ。」 is really \"Speaking of me: (zero pronoun) is a student.\"", title: "Particles は, も, が", short: "topic, also, identifier",
  tk: "particlesintro", dolly: "Cure Dolly が は particle",
  points: [
    "Particles are small words placed after a word to show its role. They always come right after the word they mark.",
    "は (read わ) marks the topic: \"as for X...\". 「{私|わたし}は{学生|がくせい}だ。」 = As for me, (I) am a student.",
    "も replaces は and means \"also / too\". With a negative it means \"not ... either\".",
    "が marks the specific thing that fills the sentence, the identifier. Ask 「{誰|だれ}が{学生|がくせい}？」 (who is the student?) and answer 「{私|わたし}が{学生|がくせい}だ。」 (I am the one who is the student).",
    "は sets the stage and talks about it; が points at exactly which one. Question words like {誰|だれ} and {何|なに} take が, never は."
  ],
  ex: [
    ["{私|わたし}は{学生|がくせい}だ。", "I am a student."],
    ["{田中|たなか}さんは{先生|せんせい}だ。", "Tanaka-san is a teacher."],
    ["{田中|たなか}さんも{先生|せんせい}だ。", "Tanaka-san is also a teacher."],
    ["{私|わたし}も{学生|がくせい}じゃない。", "I'm not a student either."],
    ["{誰|だれ}が{学生|がくせい}？", "Who is the student?"],
    ["{私|わたし}が{学生|がくせい}だ。", "I am the student."],
    ["{今日|きょう}は{休|やす}みだ。", "Today is a day off."],
    ["{明日|あした}も{休|やす}みだ。", "Tomorrow is a day off too."],
    ["{昨日|きのう}は{雨|あめ}だった。", "Yesterday was rainy."],
    ["{山田|やまだ}さんは{友達|ともだち}じゃない。", "Yamada-san is not a friend."],
    ["{学生|がくせい}は{誰|だれ}？", "As for the student, who is it?"],
    ["{先生|せんせい}は{日本人|にほんじん}だった。", "The teacher was Japanese."]
  ],
  quiz: [
    { q: "\"I'm a student too.\"  {私|わたし}＿{学生|がくせい}だ。", o: ["は", "も", "が", "だ"], a: 1, why: "も means also." },
    { q: "\"Who is the teacher?\"  {誰|だれ}＿{先生|せんせい}？", o: ["は", "も", "が", "じゃ"], a: 2, why: "Question words take が." },
    { q: "Answering that question: \"I am the teacher.\"  {私|わたし}＿{先生|せんせい}だ。", o: ["は", "も", "が", "の"], a: 2, why: "が identifies exactly who." },
    { q: "\"Tomorrow is also rain.\"", o: ["{明日|あした}も{雨|あめ}だ。", "{明日|あした}は{雨|あめ}だった。", "{明日|あした}が{雨|あめ}じゃない。", "{明日|あした}は{雨|あめ}じゃない。"], a: 0, why: "も = also." },
    { q: "How is は read when it is a particle?", o: ["は (ha)", "わ (wa)", "え (e)", "を (o)"], a: 1, why: "The topic particle は is pronounced wa." }
  ],
  read: { title: "Introductions", lines: [
    ["{私|わたし}は{学生|がくせい}だ。", "I am a student."],
    ["アメリカ{人|じん}だ。", "(I'm) American."],
    ["{田中|たなか}さんも{学生|がくせい}だ。", "Tanaka-san is also a student."],
    ["{田中|たなか}さんは{日本人|にほんじん}だ。", "Tanaka-san is Japanese."],
    ["{山田|やまだ}さんは{学生|がくせい}じゃない。{先生|せんせい}だ。", "Yamada-san is not a student. (He's) a teacher."],
    ["{今日|きょう}は{休|やす}みだ。{明日|あした}も{休|やす}みだ。", "Today is a day off. Tomorrow is a day off too."]
  ]}
},
{
  id: "adjectives", unit: 1, core: "い-adjectives are complete engines by themselves, just like verbs, so they never need だ. な-adjectives are nouns in disguise, so they need だ to close a sentence. Keep that split in mind and you will never write 高いだ.", title: "Adjectives", short: "な and い adjectives",
  tk: "adjectives", dolly: "Cure Dolly adjectives い な",
  points: [
    "There are two kinds. な-adjectives (静か, きれい, 好き, 元気) behave like nouns: add だ, じゃない, だった, じゃなかった. Before a noun they take な: 「{静|しず}かな{人|ひと}」.",
    "い-adjectives (高い, 暑い, 面白い) end in い and conjugate themselves: drop い and add くない (not), かった (was), くなかった (was not). They go straight before a noun: 「{高|たか}いビル」. Never put だ after an い-adjective.",
    "いい (good) is irregular: its forms are built on よい: よくない, よかった, よくなかった. The same goes for かっこいい.",
    "Careful: きれい and {嫌|きら}い end in い but are な-adjectives.",
    "{好|す}き (liked) and {嫌|きら}い (disliked) are adjectives, so the thing liked takes が: 「{魚|さかな}が{好|す}きだ。」"
  ],
  table: [["", "な-adj", "い-adj", "いい"], ["Present", "{静|しず}か(だ)", "{高|たか}い", "いい"], ["Negative", "{静|しず}かじゃない", "{高|たか}くない", "よくない"], ["Past", "{静|しず}かだった", "{高|たか}かった", "よかった"], ["Past neg.", "{静|しず}かじゃなかった", "{高|たか}くなかった", "よくなかった"]],
  ex: [
    ["{田中|たなか}さんは{親切|しんせつ}だ。", "Tanaka-san is kind."],
    ["{静|しず}かな{人|ひと}だ。", "(He) is a quiet person."],
    ["{魚|さかな}が{好|す}きだ。", "(I) like fish."],
    ["{肉|にく}は{好|す}きじゃない。", "(I) don't like meat."],
    ["{昨日|きのう}は{暑|あつ}かった。", "Yesterday was hot."],
    ["{今日|きょう}は{暑|あつ}くない。", "Today is not hot."],
    ["{高|たか}いビルだ。", "It's a tall building."],
    ["{天気|てんき}はよかった。", "The weather was good."],
    ["{先生|せんせい}は{元気|げんき}じゃなかった。", "The teacher was not well."],
    ["{友達|ともだち}は{面白|おもしろ}い{人|ひと}だ。", "My friend is an interesting person."],
    ["{肉|にく}は{高|たか}くなかった。", "The meat wasn't expensive."],
    ["{私|わたし}もかっこよくない。", "I'm not cool either."],
    ["{静|しず}かな{部屋|へや}が{好|す}きだ。", "(I) like quiet rooms."],
    ["{誰|だれ}が{一番|いちばん}{背|せ}が{高|たか}い？", "Who is the tallest?"]
  ],
  quiz: [
    { q: "\"It was not expensive.\"", o: ["{高|たか}いじゃなかった", "{高|たか}くなかった", "{高|たか}くない", "{高|たか}かった"], a: 1, why: "い-adjective past negative: drop い, add くなかった." },
    { q: "\"The weather was good.\"  {天気|てんき}は＿。", o: ["いかった", "いいだった", "よかった", "よくない"], a: 2, why: "いい conjugates from よい." },
    { q: "\"A quiet room\"", o: ["{静|しず}か{部屋|へや}", "{静|しず}かな{部屋|へや}", "{静|しず}かい{部屋|へや}", "{静|しず}かだ{部屋|へや}"], a: 1, why: "な-adjectives take な before a noun." },
    { q: "Which is wrong?", o: ["{暑|あつ}い。", "{暑|あつ}いだ。", "きれいだ。", "{元気|げんき}じゃない。"], a: 1, why: "Never put だ after an い-adjective." },
    { q: "Which is a な-adjective?", o: ["{高|たか}い", "{面白|おもしろ}い", "きれい", "{暑|あつ}い"], a: 2, why: "きれい ends in い but is a な-adjective." }
  ],
  read: { title: "My teacher", lines: [
    ["{山田|やまだ}さんは{先生|せんせい}だ。", "Yamada-san is a teacher."],
    ["{親切|しんせつ}な{先生|せんせい}だ。{背|せ}が{高|たか}い。", "(He's) a kind teacher. (He's) tall."],
    ["{山田|やまだ}さんは{魚|さかな}が{好|す}きだ。{肉|にく}は{好|す}きじゃない。", "Yamada-san likes fish. (He) doesn't like meat."],
    ["{昨日|きのう}は{暑|あつ}かった。", "Yesterday was hot."],
    ["{今日|きょう}は{暑|あつ}くない。{天気|てんき}もいい。", "Today isn't hot. The weather is good too."],
    ["{私|わたし}も{元気|げんき}だ。", "I'm doing well too."]
  ]}
},
{
  id: "verbs", unit: 1, core: "The verb is the engine and everything else hangs off it with particles. Ask what the engine needs. ある and いる only need a subject: the thing that exists is marked by が.", title: "Verb basics", short: "る-verbs, う-verbs, dictionary form",
  tk: "verbs", dolly: "Cure Dolly verbs",
  points: [
    "Verbs come last in the sentence. The dictionary form is casual present/future: 「{食|た}べる。」 = (I) eat / will eat.",
    "る-verbs end in る with an i or e sound before it: {食|た}べる, {寝|ね}る, {見|み}る, いる.",
    "Every other verb is an う-verb: {行|い}く, {話|はな}す, {待|ま}つ, {遊|あそ}ぶ, {飲|の}む. Some う-verbs also end in eru/iru: {帰|かえ}る, {入|はい}る, {切|き}る, {知|し}る, {走|はし}る, {要|い}る. Learn those as exceptions.",
    "Only two verbs are fully irregular: する (do) and {来|く}る (come).",
    "ある is for things that don't move by themselves (money, time, a book); いる is for living things (people, cats).",
    "A verb can be a sentence on its own, or take a subject marked with は or が."
  ],
  table: [["Type", "Examples"], ["る-verb", "{食|た}べる, {寝|ね}る, {見|み}る, {起|お}きる, いる"], ["う-verb", "{行|い}く, {話|はな}す, {待|ま}つ, {遊|あそ}ぶ, {飲|の}む, {買|か}う, ある, {分|わ}かる"], ["う-verb that looks like る-verb", "{帰|かえ}る, {入|はい}る, {切|き}る, {知|し}る, {走|はし}る"], ["Irregular", "する, {来|く}る"]],
  ex: [
    ["{食|た}べる。", "(I) will eat."],
    ["アリスは{食|た}べる。", "Alice eats."],
    ["ジムが{来|く}る。", "Jim is the one who comes."],
    ["{私|わたし}は{行|い}く。", "I'm going."],
    ["{田中|たなか}さんも{来|く}る。", "Tanaka-san is coming too."],
    ["{雨|あめ}が{降|ふ}る。", "It will rain."],
    ["{猫|ねこ}は{寝|ね}る。", "The cat sleeps."],
    ["{誰|だれ}が{帰|かえ}る？", "Who is going home?"],
    ["{私|わたし}がする。", "I'll do it."],
    ["{先生|せんせい}は{分|わ}かる。", "The teacher understands."],
    ["お{金|かね}がある。", "There is money."],
    ["{猫|ねこ}がいる。", "There is a cat."],
    ["{時間|じかん}がある。", "There is time."],
    ["{元気|げんき}な{子供|こども}が{遊|あそ}ぶ。", "Energetic children play."]
  ],
  quiz: [
    { q: "Which is an う-verb?", o: ["{食|た}べる", "{寝|ね}る", "{帰|かえ}る", "{見|み}る"], a: 2, why: "帰る looks like a る-verb but is an う-verb." },
    { q: "\"There is a cat.\"", o: ["{猫|ねこ}がある。", "{猫|ねこ}がいる。", "{猫|ねこ}だいる。", "{猫|ねこ}はあるだ。"], a: 1, why: "Living things use いる." },
    { q: "\"There is time.\"", o: ["{時間|じかん}がいる。", "{時間|じかん}がある。", "{時間|じかん}がする。", "{時間|じかん}が{来|く}る。"], a: 1, why: "Things that don't move by themselves use ある." },
    { q: "The two irregular verbs are:", o: ["する and {来|く}る", "ある and いる", "{行|い}く and {来|く}る", "する and ある"], a: 0, why: "Only する and 来る are fully irregular." }
  ],
  read: { title: "A day off", lines: [
    ["{今日|きょう}は{休|やす}みだ。", "Today is a day off."],
    ["{私|わたし}は{寝|ね}る。", "I'm going to sleep (in)."],
    ["{友達|ともだち}が{来|く}る。{田中|たなか}さんも{来|く}る。", "A friend is coming. Tanaka-san is coming too."],
    ["{田中|たなか}さんは{面白|おもしろ}い{人|ひと}だ。", "Tanaka-san is a fun person."],
    ["{時間|じかん}はある。お{金|かね}もある。", "There's time. There's money too."],
    ["{雨|あめ}が{降|ふ}る。{猫|ねこ}は{静|しず}かだ。", "It's going to rain. The cat is quiet."]
  ]}
},
{
  id: "negative-verbs", unit: 1, core: "ない is itself an い-adjective. Making a verb negative turns it into an adjective that describes the state of not doing. That's why the negative conjugates exactly like 高い: ない, なかった, なくて.", title: "Negative verbs", short: "ない form",
  tk: "negativeverbs", dolly: "Cure Dolly negative verbs ない",
  points: [
    "る-verbs: replace る with ない. {食|た}べる → {食|た}べない.",
    "う-verbs: change the last sound from the u-row to the a-row, then add ない. {行|い}く → {行|い}かない, {話|はな}す → {話|はな}さない, {待|ま}つ → {待|ま}たない.",
    "Verbs ending in う change to わ, not あ: {買|か}う → {買|か}わない.",
    "Exceptions: する → しない, {来|く}る → {来|こ}ない (read こない), ある → ない.",
    "The ない form conjugates like an い-adjective, which matters in the next lesson."
  ],
  table: [["Dictionary", "Negative"], ["{食|た}べる", "{食|た}べない"], ["{行|い}く", "{行|い}かない"], ["{遊|あそ}ぶ", "{遊|あそ}ばない"], ["{買|か}う", "{買|か}わない"], ["{分|わ}かる", "{分|わ}からない"], ["する / {来|く}る / ある", "しない / {来|こ}ない / ない"]],
  ex: [
    ["アリスは{食|た}べない。", "Alice doesn't eat."],
    ["ジムが{遊|あそ}ばない。", "Jim is the one who doesn't play."],
    ["{私|わたし}は{行|い}かない。", "I'm not going."],
    ["お{金|かね}がない。", "There's no money."],
    ["{猫|ねこ}はいない。", "The cat isn't here."],
    ["{田中|たなか}さんも{来|こ}ない。", "Tanaka-san isn't coming either."],
    ["{私|わたし}は{分|わ}からない。", "I don't understand."],
    ["{雨|あめ}は{降|ふ}らない。", "It won't rain."],
    ["{先生|せんせい}は{待|ま}たない。", "The teacher won't wait."],
    ["{今日|きょう}は{勉強|べんきょう}しない。", "I won't study today."],
    ["{時間|じかん}がない。", "There's no time."],
    ["{肉|にく}は{食|た}べない。{魚|さかな}は{食|た}べる。", "(I) don't eat meat. (I) eat fish."],
    ["{静|しず}かな{猫|ねこ}は{遊|あそ}ばない。", "The quiet cat doesn't play."]
  ],
  quiz: [
    { q: "Negative of {買|か}う", o: ["{買|か}あない", "{買|か}わない", "{買|か}らない", "{買|か}いない"], a: 1, why: "う becomes わ before ない." },
    { q: "Negative of ある", o: ["あらない", "ない", "あない", "いない"], a: 1, why: "ある → ない is an exception." },
    { q: "Negative of {来|く}る", o: ["{来|く}らない", "{来|き}ない", "{来|こ}ない", "{来|く}ない"], a: 2, why: "来る → 来ない, read こない." },
    { q: "\"I don't understand.\"", o: ["{分|わ}かない。", "{分|わ}からない。", "{分|わ}かるない。", "{分|わ}かりない。"], a: 1, why: "分かる is an う-verb: る → ら + ない." },
    { q: "Negative of {帰|かえ}る", o: ["{帰|かえ}ない", "{帰|かえ}らない", "{帰|かえ}れない", "{帰|かえ}るない"], a: 1, why: "帰る is an exception う-verb." }
  ],
  read: { title: "Not today", lines: [
    ["{今日|きょう}は{雨|あめ}だ。", "It's raining today."],
    ["{私|わたし}は{行|い}かない。", "I'm not going."],
    ["{田中|たなか}さんも{来|こ}ない。", "Tanaka-san isn't coming either."],
    ["お{金|かね}がない。{時間|じかん}もない。", "There's no money. No time either."],
    ["{勉強|べんきょう}はしない。", "Studying, I'm not doing."],
    ["{猫|ねこ}は{寝|ね}る。{猫|ねこ}は{雨|あめ}が{好|す}きじゃない。", "The cat sleeps. The cat doesn't like rain."]
  ]}
},
{
  id: "past-tense", unit: 1, core: "Japanese has two tenses, past and non-past. The dictionary form covers both now and the future, so context or a time word tells you which one is meant.", title: "Past tense", short: "た form and なかった",
  tk: "past_tense", dolly: "Cure Dolly past tense た",
  points: [
    "る-verbs: replace る with た. {食|た}べる → {食|た}べた.",
    "う-verbs change by their last sound: す → した, く → いた, ぐ → いだ, む / ぶ / ぬ → んだ, る / う / つ → った.",
    "Exceptions: {行|い}く → {行|い}った, する → した, {来|く}る → {来|き}た (read きた).",
    "Past negative: take the ない form and change ない to なかった, just like an い-adjective. {食|た}べない → {食|た}べなかった."
  ],
  table: [["Ending", "Past", "Example"], ["る (る-verb)", "た", "{食|た}べた"], ["す", "した", "{話|はな}した"], ["く / ぐ", "いた / いだ", "{書|か}いた / {泳|およ}いだ"], ["む ぶ ぬ", "んだ", "{飲|の}んだ, {遊|あそ}んだ, {死|し}んだ"], ["る う つ", "った", "{帰|かえ}った, {買|か}った, {待|ま}った"], ["Exceptions", "", "{行|い}った, した, {来|き}た"]],
  ex: [
    ["{昨日|きのう}は{雨|あめ}が{降|ふ}った。", "It rained yesterday."],
    ["{私|わたし}は{寝|ね}た。", "I slept."],
    ["{友達|ともだち}が{来|き}た。", "A friend came."],
    ["{田中|たなか}さんは{行|い}かなかった。", "Tanaka-san didn't go."],
    ["お{金|かね}がなかった。", "There was no money."],
    ["{猫|ねこ}がいた。", "There was a cat."],
    ["{先生|せんせい}は{分|わ}かった。", "The teacher understood."],
    ["{昨日|きのう}は{勉強|べんきょう}した。", "I studied yesterday."],
    ["{私|わたし}も{遊|あそ}んだ。", "I played too."],
    ["{誰|だれ}が{話|はな}した？", "Who talked?"],
    ["{魚|さかな}は{食|た}べなかった。", "(I) didn't eat the fish."],
    ["{暑|あつ}かった。{田中|たなか}さんは{休|やす}んだ。", "It was hot. Tanaka-san took a break."],
    ["{面白|おもしろ}い{人|ひと}が{来|き}た。", "An interesting person came."]
  ],
  quiz: [
    { q: "Past of {飲|の}む", o: ["{飲|の}った", "{飲|の}んだ", "{飲|の}いた", "{飲|の}みた"], a: 1, why: "む → んだ." },
    { q: "Past of {行|い}く", o: ["{行|い}いた", "{行|い}った", "{行|い}きた", "{行|い}んだ"], a: 1, why: "行く is the exception: 行った." },
    { q: "Past of {話|はな}す", o: ["{話|はな}した", "{話|はな}った", "{話|はな}いた", "{話|はな}すた"], a: 0, why: "す → した." },
    { q: "\"(I) didn't eat.\"", o: ["{食|た}べなかった", "{食|た}べないだった", "{食|た}べたない", "{食|た}べなくた"], a: 0, why: "ない → なかった." },
    { q: "Past of {来|く}る", o: ["{来|く}った", "{来|き}た", "{来|こ}た", "{来|く}た"], a: 1, why: "来る → 来た, read きた." }
  ],
  read: { title: "Yesterday", lines: [
    ["{昨日|きのう}は{休|やす}みだった。", "Yesterday was a day off."],
    ["{雨|あめ}が{降|ふ}った。{暑|あつ}くなかった。", "It rained. It wasn't hot."],
    ["{友達|ともだち}が{来|き}た。{田中|たなか}さんは{来|こ}なかった。", "A friend came. Tanaka-san didn't come."],
    ["{私|わたし}たちは{遊|あそ}んだ。{話|はな}した。", "We hung out. We talked."],
    ["{勉強|べんきょう}はしなかった。", "Studying, I didn't do."],
    ["{楽|たの}しかった。", "It was fun."]
  ]}
},
{
  id: "verb-particles", unit: 1, core: "Logical particles each answer one question about the engine: が (who or what does it?), を (what does it act on?), に (what is the target or the point in time?), で (where does it happen, or by what means?). When you meet a particle, ask which question it answers.", title: "Particles with verbs", short: "を, に, へ, で",
  tk: "verbparticles", dolly: "Cure Dolly を に で particles",
  points: [
    "を marks the direct object, the thing the verb acts on: 「{魚|さかな}を{食|た}べた。」. With motion verbs it marks the space moved through: 「{公園|こうえん}を{歩|ある}いた。」.",
    "に marks a target: where something goes (「{日本|にほん}に{行|い}く」), where something exists (「{部屋|へや}にいる」), a specific time (「{三時|さんじ}に」), or the person you meet or give to.",
    "へ (read え) marks direction, \"toward\". It is softer than に and only used with motion.",
    "で marks where an action happens (「{図書館|としょかん}で{勉強|べんきょう}する」) or the means used (「バスで{帰|かえ}る」).",
    "Relative time words like {今日|きょう}, {明日|あした}, {毎日|まいにち} take no particle. Clock times and dates take に."
  ],
  ex: [
    ["{魚|さかな}を{食|た}べた。", "(I) ate fish."],
    ["{日本|にほん}に{行|い}く。", "(I'm) going to Japan."],
    ["{家|うち}に{帰|かえ}った。", "(I) went home."],
    ["{学校|がっこう}へ{行|い}かなかった。", "(I) didn't head to school."],
    ["{図書館|としょかん}で{勉強|べんきょう}した。", "(I) studied at the library."],
    ["バスで{帰|かえ}る。", "(I'll) go home by bus."],
    ["{明日|あした}、{友達|ともだち}に{会|あ}う。", "Tomorrow (I'll) meet a friend."],
    ["{毎日|まいにち}、{日本語|にほんご}を{勉強|べんきょう}する。", "(I) study Japanese every day."],
    ["{猫|ねこ}が{部屋|へや}にいる。", "The cat is in the room."],
    ["{公園|こうえん}を{歩|ある}いた。", "(I) walked through the park."],
    ["{何|なに}を{食|た}べた？", "What did (you) eat?"],
    ["{田中|たなか}さんは{車|くるま}で{来|き}た。", "Tanaka-san came by car."],
    ["{三時|さんじ}に{寝|ね}た。", "(I) went to bed at three."],
    ["{高|たか}い{本|ほん}を{買|か}わなかった。", "(I) didn't buy the expensive book."]
  ],
  quiz: [
    { q: "\"Studied at the library\"  {図書館|としょかん}＿{勉強|べんきょう}した。", o: ["に", "で", "を", "へ"], a: 1, why: "で marks where an action happens." },
    { q: "\"The cat is in the room\"  {猫|ねこ}が{部屋|へや}＿いる。", o: ["で", "を", "に", "が"], a: 2, why: "Existence takes に." },
    { q: "\"Ate fish\"  {魚|さかな}＿{食|た}べた。", o: ["を", "に", "で", "へ"], a: 0, why: "を marks the direct object." },
    { q: "\"Go home by bus\"  バス＿{帰|かえ}る。", o: ["に", "を", "で", "は"], a: 2, why: "で marks the means." },
    { q: "Which time word takes に?", o: ["{明日|あした}", "{毎日|まいにち}", "{三時|さんじ}", "{今日|きょう}"], a: 2, why: "Specific clock times take に." }
  ],
  read: { title: "Library day", lines: [
    ["{今日|きょう}は{図書館|としょかん}に{行|い}った。", "Today I went to the library."],
    ["バスで{行|い}った。", "I went by bus."],
    ["{図書館|としょかん}で{日本語|にほんご}を{勉強|べんきょう}した。", "I studied Japanese at the library."],
    ["{田中|たなか}さんに{会|あ}った。{田中|たなか}さんも{勉強|べんきょう}した。", "I met Tanaka-san. Tanaka-san studied too."],
    ["{三時|さんじ}に{公園|こうえん}を{歩|ある}いた。{天気|てんき}はよかった。", "At three we walked through the park. The weather was good."],
    ["{家|うち}に{帰|かえ}った。{猫|ねこ}は{部屋|へや}で{寝|ね}た。", "I went home. The cat slept in the room."]
  ]}
},
{
  id: "transitive", unit: 1, core: "Think self-move and other-move. With a self-move verb the subject moves by itself, so there is no を. With an other-move verb someone moves something else, and that something takes を.", title: "Transitive and intransitive verbs", short: "開ける vs 開く",
  tk: "in-transitive", dolly: "Cure Dolly transitive intransitive verbs",
  points: [
    "Many verbs come in pairs. The transitive one is something someone does to an object (を). The intransitive one is something that just happens to the subject (が).",
    "「{窓|まど}を{開|あ}けた。」 = (I) opened the window.  「{窓|まど}が{開|あ}いた。」 = The window opened.",
    "An intransitive verb never takes を for the thing changing. If nobody is doing it, use が.",
    "Common pairs: {開|あ}ける/{開|あ}く, {閉|し}める/{閉|し}まる, つける/つく, {消|け}す/{消|き}える, {落|お}とす/{落|お}ちる, {入|い}れる/{入|はい}る, {出|だ}す/{出|で}る."
  ],
  table: [["Transitive (を)", "Intransitive (が)"], ["{開|あ}ける open", "{開|あ}く open"], ["{閉|し}める close", "{閉|し}まる close"], ["つける turn on", "つく turn on"], ["{消|け}す turn off", "{消|き}える go off"], ["{落|お}とす drop", "{落|お}ちる fall"], ["{入|い}れる put in", "{入|はい}る enter"], ["{出|だ}す take out", "{出|で}る come out"]],
  ex: [
    ["{私|わたし}が{電気|でんき}をつけた。", "I turned on the light."],
    ["{電気|でんき}がついた。", "The light came on."],
    ["{窓|まど}を{開|あ}けた。", "(I) opened the window."],
    ["{窓|まど}が{開|あ}いた。", "The window opened."],
    ["{電気|でんき}を{消|け}す。", "(I'll) turn off the light."],
    ["{電気|でんき}が{消|き}えた。", "The light went out."],
    ["{財布|さいふ}を{落|お}とした。", "(I) dropped my wallet."],
    ["{財布|さいふ}が{落|お}ちた。", "The wallet fell."],
    ["{部屋|へや}に{入|はい}った。", "(I) entered the room."],
    ["{箱|はこ}に{本|ほん}を{入|い}れた。", "(I) put the book in the box."],
    ["{家|うち}を{出|で}た。", "(I) left the house."],
    ["{田中|たなか}さんがドアを{閉|し}めた。", "Tanaka-san closed the door."],
    ["ドアが{閉|し}まらなかった。", "The door didn't close."]
  ],
  quiz: [
    { q: "\"The light came on.\"", o: ["{電気|でんき}をついた。", "{電気|でんき}がついた。", "{電気|でんき}がつけた。", "{電気|でんき}をつけた。"], a: 1, why: "つく is intransitive, so が." },
    { q: "\"(I) dropped my wallet.\"", o: ["{財布|さいふ}が{落|お}とした。", "{財布|さいふ}を{落|お}ちた。", "{財布|さいふ}を{落|お}とした。", "{財布|さいふ}が{落|お}ちた。"], a: 2, why: "落とす is transitive and takes を." },
    { q: "Which is intransitive?", o: ["{開|あ}ける", "{消|け}す", "{入|はい}る", "{入|い}れる"], a: 2, why: "入る (enter) happens by itself." },
    { q: "\"The window didn't open.\"", o: ["{窓|まど}が{開|あ}かなかった。", "{窓|まど}を{開|あ}かなかった。", "{窓|まど}が{開|あ}けなかった。", "{窓|まど}は{開|あ}けた。"], a: 0, why: "開く is intransitive; past negative 開かなかった." }
  ],
  read: { title: "The dark room", lines: [
    ["{夜|よる}、{部屋|へや}に{入|はい}った。", "At night, I went into the room."],
    ["{電気|でんき}をつけた。でも、{電気|でんき}がつかなかった。", "I turned on the light. But the light didn't come on."],
    ["{窓|まど}を{開|あ}けた。{猫|ねこ}が{入|はい}った。", "I opened the window. The cat came in."],
    ["{財布|さいふ}が{落|お}ちた。{私|わたし}は{分|わ}からなかった。", "My wallet fell. I didn't notice."],
    ["{朝|あさ}、{電気|でんき}がついた。{財布|さいふ}は{箱|はこ}にあった。", "In the morning the light came on. The wallet was in the box."]
  ], note: "でも = but. It appears here as vocabulary; you'll meet it properly later." }
},
{
  id: "relative-clauses", unit: 1, core: "Any sentence that ends in a plain form can turn into one big adjective placed before a noun. That is the whole mechanism, because Japanese has no \"who\", \"which\" or \"that\". Read the clause as a description of the noun that follows it.", title: "Relative clauses and word order", short: "verbs that describe nouns",
  tk: "clause", dolly: "Cure Dolly relative clauses modify nouns",
  points: [
    "Any verb or adjective phrase in plain form can sit directly in front of a noun to describe it, like an adjective. No \"who\" or \"that\" is needed.",
    "「{昨日|きのう}{買|か}った{本|ほん}」 = the book (I) bought yesterday. 「{学校|がっこう}に{行|い}かない{人|ひと}」 = people who don't go to school.",
    "A noun state of being uses だった/じゃない as usual, but present positive だ is not allowed before a noun: 「{先生|せんせい}だった{人|ひと}」 is fine, 「{先生|せんせい}だ{人|ひと}」 is not.",
    "The whole described noun then acts like any other noun and takes particles: は, が, を, に...",
    "Word order: the verb stays at the end. Everything else can move around fairly freely, as long as each piece keeps its particle."
  ],
  ex: [
    ["{先生|せんせい}だった{人|ひと}は{田中|たなか}さんだ。", "The person who was a teacher is Tanaka-san."],
    ["{昨日|きのう}{買|か}った{本|ほん}は{面白|おもしろ}かった。", "The book (I) bought yesterday was interesting."],
    ["{学校|がっこう}に{行|い}かない{人|ひと}は{誰|だれ}？", "Who is the one that doesn't go to school?"],
    ["{魚|さかな}を{食|た}べない{人|ひと}がいる。", "There are people who don't eat fish."],
    ["{銀行|ぎんこう}で{働|はたら}く{友達|ともだち}が{来|き}た。", "My friend who works at a bank came."],
    ["{日本|にほん}に{行|い}った{友達|ともだち}は{帰|かえ}らなかった。", "The friend who went to Japan didn't come back."],
    ["{電気|でんき}を{消|け}した{人|ひと}は{誰|だれ}？", "Who turned off the light?"],
    ["{昨日|きのう}{会|あ}った{人|ひと}は{先生|せんせい}じゃなかった。", "The person (I) met yesterday wasn't a teacher."],
    ["{赤|あか}い{車|くるま}を{買|か}った{人|ひと}は{山田|やまだ}さんだ。", "The one who bought the red car is Yamada-san."],
    ["{図書館|としょかん}で{勉強|べんきょう}する{学生|がくせい}は{静|しず}かだ。", "Students who study at the library are quiet."],
    ["{窓|まど}を{開|あ}けた{子供|こども}が{寝|ね}た。", "The child who opened the window went to sleep."],
    ["{田中|たなか}さんは{昨日|きのう}{図書館|としょかん}に{行|い}った。", "Tanaka-san went to the library yesterday."],
    ["{昨日|きのう}、{田中|たなか}さんは{図書館|としょかん}に{行|い}った。", "Yesterday, Tanaka-san went to the library. (same meaning, different order)"]
  ],
  quiz: [
    { q: "\"The book (I) bought\"", o: ["{買|か}った{本|ほん}", "{本|ほん}を{買|か}った", "{買|か}ったの{本|ほん}", "{本|ほん}{買|か}った"], a: 0, why: "The clause goes directly before the noun." },
    { q: "Which is NOT allowed?", o: ["{先生|せんせい}だった{人|ひと}", "{先生|せんせい}じゃない{人|ひと}", "{先生|せんせい}だ{人|ひと}", "{先生|せんせい}じゃなかった{人|ひと}"], a: 2, why: "Present だ cannot sit before a noun." },
    { q: "「{魚|さかな}を{食|た}べない{人|ひと}」 means", o: ["People don't eat fish", "People who don't eat fish", "Fish people don't eat", "Don't eat fish people"], a: 1, why: "The clause describes 人." },
    { q: "In Japanese, which part must stay at the end?", o: ["The subject", "The topic", "The verb", "The object"], a: 2, why: "The verb (or state of being) closes the sentence." }
  ],
  read: { title: "Who was it?", lines: [
    ["{昨日|きのう}、{図書館|としょかん}で{面白|おもしろ}い{人|ひと}に{会|あ}った。", "Yesterday I met an interesting person at the library."],
    ["{日本|にほん}で{先生|せんせい}だった{人|ひと}だ。", "Someone who was a teacher in Japan."],
    ["{先生|せんせい}が{読|よ}んだ{本|ほん}は{高|たか}かった。", "The book the teacher read was expensive."],
    ["{私|わたし}が{買|か}った{本|ほん}は{高|たか}くなかった。", "The book I bought wasn't expensive."],
    ["{窓|まど}を{閉|し}めた{人|ひと}は{誰|だれ}？", "Who's the one that closed the window?"],
    ["{先生|せんせい}だった{人|ひと}が{閉|し}めた。", "The former teacher closed it."]
  ]}
},
{
  id: "noun-particles", unit: 1, core: "の turns the noun before it into a describer of the noun after it. 「{日本|にほん}の{車|くるま}」 and 「{私|わたし}の{車|くるま}」 work the same way: the first noun describes the second.", title: "Noun particles と, や, とか, の", short: "and, possession, の as a noun",
  tk: "nounparticles", dolly: "Cure Dolly の particle",
  points: [
    "と joins nouns into a complete list (\"A and B\"). With a verb it also means \"together with\": 「{友達|ともだち}と{話|はな}した」.",
    "や lists examples from a longer set (\"A, B, and so on\"). とか does the same more casually and can follow each item.",
    "の links nouns: \"A's B\" or \"B of A\". 「{私|わたし}の{本|ほん}」 = my book, 「{日本|にほん}の{車|くるま}」 = Japanese cars.",
    "の can also stand in for a noun: 「{白|しろ}いの」 = the white one. After a verb clause it turns the whole action into a noun: 「{勉強|べんきょう}するのは{大変|たいへん}だ」 = studying is tough.",
    "In conversation, ending with の or んだ adds an explanatory tone: 「{行|い}かないんだ」 = (the thing is) I'm not going. 「{学生|がくせい}なの？」 = so you're a student? Note the な after a noun."
  ],
  ex: [
    ["{田中|たなか}さんと{山田|やまだ}さんが{来|き}た。", "Tanaka-san and Yamada-san came."],
    ["{友達|ともだち}と{映画|えいが}を{見|み}た。", "(I) watched a movie with a friend."],
    ["{靴|くつ}やシャツを{買|か}った。", "(I) bought shoes, shirts and such."],
    ["{肉|にく}とか{魚|さかな}とか{食|た}べた。", "(I) ate stuff like meat and fish."],
    ["{私|わたし}の{本|ほん}だ。", "It's my book."],
    ["{日本|にほん}の{車|くるま}は{高|たか}い。", "Japanese cars are expensive."],
    ["{先生|せんせい}の{車|くるま}は{赤|あか}かった。", "The teacher's car was red."],
    ["{白|しろ}いのが{好|す}きだ。", "(I) like the white one."],
    ["{毎日|まいにち}{勉強|べんきょう}するのは{大変|たいへん}だ。", "Studying every day is tough."],
    ["{昨日|きのう}{買|か}ったのは{本|ほん}だった。", "What (I) bought yesterday was a book."],
    ["{田中|たなか}さんの{友達|ともだち}は{面白|おもしろ}い{人|ひと}だ。", "Tanaka-san's friend is an interesting person."],
    ["{日本語|にほんご}の{先生|せんせい}と{話|はな}した。", "(I) talked with the Japanese teacher."],
    ["{今日|きょう}は{行|い}かないんだ。", "The thing is, I'm not going today."],
    ["{学生|がくせい}なの？", "Oh, so you're a student?"]
  ],
  quiz: [
    { q: "\"My friend's car\"", o: ["{私|わたし}の{友達|ともだち}の{車|くるま}", "{私|わたし}と{友達|ともだち}と{車|くるま}", "{私|わたし}は{友達|ともだち}の{車|くるま}", "{友達|ともだち}の{私|わたし}の{車|くるま}"], a: 0, why: "の chains possession." },
    { q: "\"Shoes, shirts, etc.\" (not a full list)", o: ["{靴|くつ}とシャツ", "{靴|くつ}やシャツ", "{靴|くつ}のシャツ", "{靴|くつ}もシャツ"], a: 1, why: "や lists examples." },
    { q: "\"I like the red one.\"", o: ["{赤|あか}いが{好|す}きだ。", "{赤|あか}いのが{好|す}きだ。", "{赤|あか}のが{好|す}きだ。", "{赤|あか}いのだ{好|す}き。"], a: 1, why: "の replaces the noun." },
    { q: "\"Studying is fun.\"  {勉強|べんきょう}する＿{楽|たの}しい。", o: ["が", "のは", "と", "や"], a: 1, why: "の turns the verb into a noun; は makes it the topic." }
  ],
  read: { title: "Shopping with Tanaka", lines: [
    ["{昨日|きのう}、{田中|たなか}さんと{町|まち}に{行|い}った。", "Yesterday I went into town with Tanaka-san."],
    ["{田中|たなか}さんは{靴|くつ}やシャツを{買|か}った。", "Tanaka-san bought shoes, shirts and so on."],
    ["{私|わたし}は{本|ほん}を{買|か}った。{日本|にほん}の{本|ほん}だ。", "I bought a book. A Japanese book."],
    ["{田中|たなか}さんが{買|か}ったのは{高|たか}かった。", "What Tanaka-san bought was expensive."],
    ["{私|わたし}が{買|か}ったのは{高|たか}くなかった。", "What I bought wasn't."],
    ["{日本語|にほんご}の{本|ほん}を{読|よ}むのは{楽|たの}しいんだ。", "Reading books in Japanese is fun, you see."]
  ]}
},
{
  id: "adverbs-endings", unit: 1, core: "Adjectives have adverb stems, く for い-adjectives and に for な-adjectives. These same stems feed なる (become) and する (make), so 「{大|おお}きくなる」 = become big and 「きれいにする」 = make clean.", title: "Adverbs and sentence-ending particles", short: "く/に adverbs, よ, ね",
  tk: "adverbs", dolly: "Cure Dolly よ ね particles",
  points: [
    "Turn an い-adjective into an adverb by changing い to く: {早|はや}い → {早|はや}く (early/quickly).",
    "Turn a な-adjective into an adverb with に: {静|しず}か → {静|しず}かに (quietly), {上手|じょうず} → {上手|じょうず}に (skillfully).",
    "With なる (become) and する (make), these forms describe change: 「{大|おお}きくなった」 (got big), 「きれいにした」 (made it clean).",
    "Some words are adverbs already: {全然|ぜんぜん} (not at all, with negatives), いつも (always), よく (often/well), {一緒|いっしょ}に (together).",
    "よ at the end tells the listener something new: \"you know\". ね seeks agreement: \"right?\". よね combines them: \"...right?\" when you're fairly sure."
  ],
  ex: [
    ["{早|はや}く{来|き}た。", "(He) came early."],
    ["{静|しず}かに{食|た}べた。", "(They) ate quietly."],
    ["{日本語|にほんご}を{上手|じょうず}に{話|はな}す。", "(She) speaks Japanese skillfully."],
    ["{今日|きょう}はいい{天気|てんき}だね。", "Nice weather today, huh?"],
    ["{田中|たなか}さんは{来|こ}ないよ。", "Tanaka-san isn't coming, you know."],
    ["{昨日|きのう}{見|み}た{映画|えいが}は{面白|おもしろ}かったね。", "The movie (we) saw yesterday was good, wasn't it?"],
    ["{部屋|へや}をきれいにした。", "(I) cleaned up the room."],
    ["{全然|ぜんぜん}{分|わ}からない。", "(I) don't understand at all."],
    ["{図書館|としょかん}で{静|しず}かに{勉強|べんきょう}したよ。", "(I) studied quietly at the library, you know."],
    ["{猫|ねこ}が{大|おお}きくなった。", "The cat got big."],
    ["{明日|あした}は{雨|あめ}だよね。", "It's going to rain tomorrow, right?"],
    ["いつも{一人|ひとり}で{食|た}べる。", "(I) always eat alone."],
    ["{友達|ともだち}と{一緒|いっしょ}に{行|い}くのが{好|す}きだよ。", "I like going with friends, you know."]
  ],
  quiz: [
    { q: "Adverb form of {静|しず}か", o: ["{静|しず}かく", "{静|しず}かに", "{静|しず}かで", "{静|しず}かな"], a: 1, why: "な-adjective + に." },
    { q: "\"The room got clean.\"  {部屋|へや}がきれい＿なった。", o: ["く", "に", "で", "を"], a: 1, why: "きれい is a な-adjective, so に." },
    { q: "Seeking agreement: \"Fun, right?\"", o: ["{楽|たの}しいよ。", "{楽|たの}しいね。", "{楽|たの}しいの。", "{楽|たの}しいだ。"], a: 1, why: "ね asks for agreement." },
    { q: "Adverb form of {早|はや}い", o: ["{早|はや}に", "{早|はや}く", "{早|はや}いに", "{早|はや}で"], a: 1, why: "い-adjective: い → く." },
    { q: "{全然|ぜんぜん} is normally used with", o: ["Positive verbs", "Negative verbs", "Only nouns", "Questions only"], a: 1, why: "全然 + negative = not at all." }
  ],
  read: { title: "A letter to a friend", lines: [
    ["{山田|やまだ}さん、{元気|げんき}？", "Yamada-san, how are you?"],
    ["{私|わたし}は{毎日|まいにち}{日本語|にほんご}を{勉強|べんきょう}するよ。", "I study Japanese every day, you know."],
    ["{最初|さいしょ}は{全然|ぜんぜん}{分|わ}からなかった。", "At first I didn't understand at all."],
    ["でも、{日本語|にほんご}が{上手|じょうず}になった。", "But my Japanese got good."],
    ["{昨日|きのう}、{日本語|にほんご}の{先生|せんせい}と{一緒|いっしょ}に{映画|えいが}を{見|み}た。", "Yesterday I watched a movie with my Japanese teacher."],
    ["{先生|せんせい}が{好|す}きな{映画|えいが}は{古|ふる}い{日本|にほん}の{映画|えいが}だ。", "The movies my teacher likes are old Japanese films."],
    ["{面白|おもしろ}かったよ。{今度|こんど}、{一緒|いっしょ}に{見|み}ない？", "It was great. Next time, want to watch one together?"]
  ]}
}
];
