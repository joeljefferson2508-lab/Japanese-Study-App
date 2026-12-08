/* Unit 4: Advanced topics (part 1). Scope follows Tae Kim's "Advanced Topics" (CC BY-NC-SA 3.0);
   core ideas draw on concepts taught by Cure Dolly. All sentences are original to this app. */
window.LESSONS.push(
{
  id: "formal-dearu", unit: 4, title: "Formal written style: である", short: "である, であり, ではなく, ず connective",
  tk: "formal", dolly: "Cure Dolly である",
  core: "Newspapers, essays and textbooks don't use です or plain だ the way speech does. They use である, which is simply で (the particle) + ある (exists): \"exists as\". Once you know that, the written forms stop looking strange: であり is its stem used to join sentences, ではなく is \"not as A, but\", and the old negative ず joins clauses in place of ないで.",
  points: [
    "Noun / な-adj + である replaces だ in formal writing: 「{猫|ねこ}は{動物|どうぶつ}である」. Past: であった. Negative: ではない.",
    "Stem connectives: formal writing joins clauses with the verb stem or であり instead of the て-form: 「{東京|とうきょう}は{首都|しゅと}であり、{最大|さいだい}の{都市|とし}である」, 「{雨|あめ}が{降|ふ}り、{風|かぜ}が{吹|ふ}いた」.",
    "AではなくB = not A but B.",
    "ず as a connective = without / not and: 「{原因|げんいん}は{分|わ}からず、{調査|ちょうさ}が{続|つづ}いている」.",
    "であろう is the formal だろう: 「{影響|えいきょう}は{大|おお}きいであろう」."
  ],
  ex: [
    ["{吾輩|わがはい}は{猫|ねこ}である。", "I am a cat. (the famous opening of a Natsume Soseki novel)"],
    ["{言葉|ことば}は{文化|ぶんか}である。", "Language is culture."],
    ["{日本|にほん}は{島国|しまぐに}であり、{山|やま}が{多|おお}い。", "Japan is an island nation and has many mountains."],
    ["{問題|もんだい}は{時間|じかん}ではなく、お{金|かね}である。", "The problem is not time but money."],
    ["{事故|じこ}の{原因|げんいん}は{分|わ}からず、{調査|ちょうさ}が{続|つづ}いている。", "The cause of the accident is unknown, and the investigation continues."],
    ["{彼|かれ}は{医者|いしゃ}であった。", "He was a doctor."],
    ["{朝|あさ}から{雨|あめ}が{降|ふ}り、{気温|きおん}も{下|さ}がった。", "It rained from the morning, and the temperature dropped too."],
    ["この{傾向|けいこう}は{今後|こんご}も{続|つづ}くであろう。", "This trend will likely continue from now on."],
    ["{必要|ひつよう}なのは{才能|さいのう}ではなく{努力|どりょく}である。", "What you need is not talent but effort."],
    ["{参加者|さんかしゃ}は{百人|ひゃくにん}を{超|こ}え、{会場|かいじょう}は{満員|まんいん}であった。", "Participants exceeded 100 and the venue was full."]
  ],
  quiz: [
    { q: "Formal written version of 「{学生|がくせい}だ」", o: ["{学生|がくせい}である", "{学生|がくせい}でいる", "{学生|がくせい}にある", "{学生|がくせい}であります only"], a: 0, why: "である replaces だ in formal writing." },
    { q: "\"Not A but B\"", o: ["AではなくB", "AでありB", "AであろうB", "AだけB"], a: 0, why: "ではなく = not as A." },
    { q: "In formal writing, 「{雨|あめ}が{降|ふ}って、」 often becomes", o: ["{雨|あめ}が{降|ふ}り、", "{雨|あめ}が{降|ふ}るであり、", "{雨|あめ}が{降|ふ}らず、", "{雨|あめ}が{降|ふ}ろう、"], a: 0, why: "The stem acts as a connective." }
  ],
  read: { title: "Encyclopedia entry: Kyoto", lines: [
    ["{京都|きょうと}は{日本|にほん}の{古|ふる}い{都|みやこ}であり、{千年以上|せんねんいじょう}の{歴史|れきし}を{持|も}つ。", "Kyoto is an old capital of Japan and has over a thousand years of history."],
    ["{市内|しない}には{寺|てら}や{神社|じんじゃ}が{多|おお}く、{毎年|まいとし}{多|おお}くの{観光客|かんこうきゃく}が{訪|おとず}れる。", "There are many temples and shrines in the city, and many tourists visit each year."],
    ["しかし、{観光|かんこう}だけの{町|まち}ではなく、{大学|だいがく}も{多|おお}い{学生|がくせい}の{町|まち}である。", "However, it is not only a tourist town but also a student town with many universities."],
    ["{近年|きんねん}は{観光客|かんこうきゃく}が{増|ふ}えすぎ、{住民|じゅうみん}の{生活|せいかつ}への{影響|えいきょう}が{問題|もんだい}となっている。", "In recent years tourists have increased too much, and the effect on residents' lives has become a problem."]
  ]}
},
{
  id: "even-sae", unit: 4, title: "The minimum: さえ, すら, でも, おろか", short: "even, if only, let alone",
  tk: "even", dolly: "Cure Dolly さえ でも",
  core: "さえ marks the most basic case and says \"even this\". Flip it into a conditional and it becomes the minimum you need: 「お{金|かね}さえあれば」 = if only I have money (that's all it takes). すら is a stiffer written さえ. おろか points the other way: \"forget about A, not even B\".",
  points: [
    "Noun + さえ = even: 「{子供|こども}さえ{知|し}っている」. With particles: でさえ, にさえ.",
    "さえ + conditional = if only, as long as: 「{時間|じかん}さえあれば」, 「{薬|くすり}を{飲|の}みさえすれば{治|なお}る」 (stem + さえ + すれば).",
    "すら = even (formal, usually negative): 「{名前|なまえ}すら{書|か}けない」.",
    "でも = even (lighter): 「{子供|こども}でもできる」.",
    "AはおろかBも〜ない = not to mention A, not even B: 「{漢字|かんじ}はおろか、ひらがなも{読|よ}めない」."
  ],
  ex: [
    ["そんなこと、{子供|こども}でさえ{知|し}っている。", "Even a child knows that."],
    ["{忙|いそが}しくて、{食事|しょくじ}をする{時間|じかん}さえない。", "I'm so busy I don't even have time to eat."],
    ["お{金|かね}さえあれば、{何|なん}でもできると{思|おも}っていた。", "I used to think that as long as I had money I could do anything."],
    ["この{薬|くすり}を{飲|の}みさえすれば、すぐ{治|なお}ります。", "If you just take this medicine, you'll get better right away."],
    ["{君|きみ}さえよければ、{明日|あした}{行|い}こう。", "As long as you're okay with it, let's go tomorrow."],
    ["{彼|かれ}は{自分|じぶん}の{名前|なまえ}すら{書|か}けなかった。", "He couldn't even write his own name."],
    ["これは{子供|こども}でもできる{問題|もんだい}だ。", "This is a problem even a child can do."],
    ["{旅行|りょこう}はおろか、{近所|きんじょ}の{散歩|さんぽ}もできない。", "Forget traveling, I can't even take a walk around the neighborhood."],
    ["{住所|じゅうしょ}さえ{分|わ}かれば、{会|あ}いに{行|い}けるのに。", "If only I knew the address, I could go see them."],
    ["{一言|ひとこと}さえ{言|い}わずに{去|さ}っていった。", "She left without saying even a word."]
  ],
  quiz: [
    { q: "\"If only I had time\"", o: ["{時間|じかん}さえあれば", "{時間|じかん}すらあれば", "{時間|じかん}はおろか", "{時間|じかん}でもあれば only"], a: 0, why: "さえ + conditional = if only." },
    { q: "\"Just take this and you'll be fine.\"  {飲|の}み＿＿すれば", o: ["さえ", "すら", "でも", "おろか"], a: 0, why: "Stem + さえ + すれば." },
    { q: "「{漢字|かんじ}はおろか、ひらがなも{読|よ}めない」", o: ["Can read kanji but not hiragana", "Can't read hiragana, let alone kanji", "Can read both", "Kanji is easier"], a: 1, why: "AはおろかBも〜ない." }
  ],
  read: { title: "First week abroad", lines: [
    ["{日本|にほん}に{来|き}た{時|とき}、{漢字|かんじ}はおろか、ひらがなさえ{読|よ}めなかった。", "When I came to Japan, I couldn't read hiragana, let alone kanji."],
    ["コンビニで{水|みず}を{買|か}うことすら{大変|たいへん}だった。", "Even buying water at a convenience store was hard."],
    ["でも{先生|せんせい}は「{毎日|まいにち}{少|すこ}しずつ{勉強|べんきょう}しさえすれば、{必|かなら}ず{読|よ}めるようになる」と{言|い}った。", "But my teacher said, \"As long as you study a little every day, you'll definitely be able to read.\""],
    ["{今|いま}では{新聞|しんぶん}でも{少|すこ}しは{読|よ}める。", "Now I can read a bit of even a newspaper."]
  ]}
},
{
  id: "garu-signs", unit: 4, title: "Showing signs: がる, げ, めく", short: "others' feelings, appearances",
  tk: "signs", dolly: "Cure Dolly がる third person feelings",
  core: "Japanese treats feelings as something only the feeler can state directly. You can say {寒|さむ}い about yourself, but for someone else you describe what shows: {寒|さむ}がっている, they are acting cold. がる turns an inner feeling into an outward sign. げ and めく do the same for appearances.",
  points: [
    "い/な-adj stem + がる = show signs of feeling: {寒|さむ}がる, {怖|こわ}がる, {嫌|いや}がる. Usually ている: {寒|さむ}がっている.",
    "たい → たがる: someone else wants: 「{弟|おとうと}がゲームを{買|か}いたがっている」. The object often switches to を.",
    "Adjective stem + げ = seeming, with an air of: {悲|かな}しげな{顔|かお}, {楽|たの}しげに{話|はな}す. Written, slightly literary.",
    "Noun + めく = take on the feel of: {春|はる}めく, {秋|あき}めいてきた.",
    "がり屋 = a person who tends to feel it: {寒|さむ}がり (sensitive to cold), {恥|は}ずかしがり (shy)."
  ],
  ex: [
    ["{子供|こども}が{犬|いぬ}を{怖|こわ}がっている。", "The child is scared of the dog."],
    ["{妹|いもうと}は{新|あたら}しい{靴|くつ}を{欲|ほ}しがっている。", "My little sister wants new shoes."],
    ["{彼|かれ}は{一人|ひとり}で{行|い}きたがっている。", "He wants to go by himself."],
    ["{猫|ねこ}はお{風呂|ふろ}を{嫌|いや}がる。", "Cats hate baths."],
    ["{私|わたし}は{寒|さむ}がりなので、{冬|ふゆ}が{苦手|にがて}だ。", "I get cold easily, so I don't do well in winter."],
    ["そんなに{恥|は}ずかしがらないで。", "Don't be so shy."],
    ["{彼女|かのじょ}は{悲|かな}しげな{目|め}で{窓|まど}の{外|そと}を{見|み}ていた。", "She was looking out the window with sad eyes."],
    ["{子供|こども}たちが{楽|たの}しげに{遊|あそ}んでいる。", "The children are playing happily."],
    ["{風|かぜ}が{少|すこ}し{春|はる}めいてきた。", "The wind has started to feel a little like spring."],
    ["{皮肉|ひにく}めいた{言|い}い{方|かた}はやめて。", "Stop talking so sarcastically."]
  ],
  quiz: [
    { q: "\"My brother wants to go.\" (third person)", o: ["{弟|おとうと}は{行|い}きたい", "{弟|おとうと}は{行|い}きたがっている", "{弟|おとうと}は{行|い}きたげだ", "{弟|おとうと}は{行|い}きめく"], a: 1, why: "たい → たがる for others." },
    { q: "{寒|さむ}がり means", o: ["Coldness", "Someone sensitive to cold", "It got cold", "Cold-looking weather"], a: 1, why: "がり = a person who tends to feel it." },
    { q: "{春|はる}めく means", o: ["Spring ended", "Take on the feel of spring", "Want spring", "Spring-hating"], a: 1, why: "Noun + めく." }
  ],
  read: { title: "Our cat", lines: [
    ["うちの{猫|ねこ}はとても{寒|さむ}がりだ。", "Our cat is very sensitive to the cold."],
    ["{冬|ふゆ}になると、いつもこたつに{入|はい}りたがる。", "When winter comes, it always wants to get under the kotatsu."],
    ["{知|し}らない{人|ひと}が{来|く}ると{怖|こわ}がって{隠|かく}れるが、{私|わたし}には{甘|あま}えたがる。", "It's scared and hides when strangers come, but it always wants to be pampered by me."],
    ["{今朝|けさ}は{窓|まど}のそばで{気持|きも}ちよさげに{寝|ね}ていた。", "This morning it was sleeping by the window, looking very comfortable."],
    ["{外|そと}はもう{春|はる}めいてきたようだ。", "It seems it's already beginning to feel like spring outside."]
  ]}
},
{
  id: "gatai-kaneru", unit: 4, title: "Can't bring myself to: がたい, かねる, わけにはいかない", short: "non-feasibility",
  tk: "feasibility", dolly: "Cure Dolly かねる",
  core: "The potential form says you're unable. These patterns say something more delicate: that it's hard to accept, or that you can't do it in good conscience. They are the language of formal refusals. In customer service, 「{分|わ}かりかねます」 is a polite \"I can't tell you\", not a confession of ignorance.",
  points: [
    "Stem + がたい = hard to (emotionally or morally): {信|しん}じがたい, {許|ゆる}しがたい, {忘|わす}れがたい.",
    "Stem + かねる = can't (politely refuse): {分|わ}かりかねます, お{答|こた}えしかねます.",
    "Stem + かねない = could well happen (something bad): 「{事故|じこ}になりかねない」. Note: the negative means it IS possible.",
    "Review: わけにはいかない = can't (because of circumstances). ようがない = there is no way to: {連絡|れんらく}のしようがない."
  ],
  ex: [
    ["{信|しん}じがたい{話|はなし}だ。", "It's a hard-to-believe story."],
    ["{彼|かれ}のしたことは{許|ゆる}しがたい。", "What he did is hard to forgive."],
    ["あの{夏|なつ}は{忘|わす}れがたい{思|おも}い{出|で}だ。", "That summer is an unforgettable memory."],
    ["{申|もう}し{訳|わけ}ございませんが、その{件|けん}についてはお{答|こた}えしかねます。", "I'm very sorry, but I'm unable to answer regarding that matter."],
    ["{担当|たんとう}ではないので、{分|わ}かりかねます。", "I'm not in charge of that, so I'm afraid I can't say."],
    ["そんな{運転|うんてん}をしたら、{事故|じこ}を{起|お}こしかねない。", "Driving like that, you could easily cause an accident."],
    ["{寝不足|ねぶそく}が{続|つづ}くと、{病気|びょうき}になりかねない。", "If lack of sleep continues, you could get sick."],
    ["{電話番号|でんわばんごう}も{知|し}らないから、{連絡|れんらく}のしようがない。", "I don't even know the phone number, so there's no way to contact them."],
    ["{見|み}るに{見|み}かねて{手伝|てつだ}った。", "I couldn't stand by and watch, so I helped."]
  ],
  quiz: [
    { q: "Polite refusal: \"I'm unable to accept that.\"", o: ["お{受|う}けしかねます", "お{受|う}けしがたいです", "お{受|う}けしかねないです", "{受|う}けられないもん"], a: 0, why: "かねる = politely can't." },
    { q: "「{事故|じこ}になりかねない」 means", o: ["There won't be an accident", "It could lead to an accident", "The accident is hard to believe", "Accidents can't happen"], a: 1, why: "かねない = could well happen." },
    { q: "\"Hard to believe\"", o: ["{信|しん}じかねない", "{信|しん}じがたい", "{信|しん}じようがある", "{信|しん}じすぎる"], a: 1, why: "がたい = hard to (emotionally)." }
  ],
  read: { title: "Customer service", lines: [
    ["「{昨日|きのう}{買|か}った{商品|しょうひん}を{返品|へんぴん}したいんですが。」", "\"I'd like to return something I bought yesterday.\""],
    ["「{申|もう}し{訳|わけ}ございません。セール{品|ひん}は{返品|へんぴん}をお{受|う}けしかねます。」", "\"I'm very sorry. We are unable to accept returns on sale items.\""],
    ["「そんなこと、どこにも{書|か}いてなかったですよ。{納得|なっとく}しがたいです。」", "\"That wasn't written anywhere. I find that hard to accept.\""],
    ["「{私|わたし}では{判断|はんだん}しかねますので、{店長|てんちょう}を{呼|よ}んでまいります。」", "\"I'm not able to make that decision, so I'll go get the manager.\""]
  ]}
},
{
  id: "gachi-tsutsu", unit: 4, title: "Tendencies: がち, つつ, きらいがある", short: "tends to, while, has a habit of",
  tk: "tendency", dolly: "Cure Dolly がち つつ",
  core: "These endings describe patterns rather than single events. がち is an unwanted tendency (\"prone to\"). きらいがある is a formal, critical \"has a habit of\". つつ is a written ながら, and つつある is a change that is in progress.",
  points: [
    "Stem / noun + がち = tends to (usually negative): {忘|わす}れがち, {病気|びょうき}がち, {曇|くも}りがち. It's a な-adjective: {忘|わす}れがちな{人|ひと}.",
    "Dictionary form + きらいがある = has a (bad) tendency to: 「{一人|ひとり}で{抱|かか}え{込|こ}むきらいがある」.",
    "Stem + つつ = while (written ながら): 「{悪|わる}いと{知|し}りつつ」 often means \"even though\".",
    "Stem + つつある = in the process of changing: 「{増|ふ}えつつある」."
  ],
  ex: [
    ["{冬|ふゆ}は{運動不足|うんどうぶそく}になりがちだ。", "In winter you tend to not get enough exercise."],
    ["{最近|さいきん}、{約束|やくそく}を{忘|わす}れがちです。", "Lately I tend to forget appointments."],
    ["{子供|こども}の{頃|ころ}は{病気|びょうき}がちだった。", "I was sickly as a child."],
    ["{今週|こんしゅう}は{曇|くも}りがちの{天気|てんき}が{続|つづ}くでしょう。", "This week, mostly cloudy weather will probably continue."],
    ["{彼|かれ}は{物事|ものごと}を{大|おお}げさに{言|い}うきらいがある。", "He has a habit of exaggerating things."],
    ["{体|からだ}に{悪|わる}いと{知|し}りつつ、たばこをやめられない。", "Even though I know it's bad for me, I can't quit smoking."],
    ["{景色|けしき}を{楽|たの}しみつつ、{山道|やまみち}を{歩|ある}いた。", "I walked the mountain path while enjoying the scenery."],
    ["{一人|ひとり}で{暮|く}らす{高齢者|こうれいしゃ}が{増|ふ}えつつある。", "The number of elderly people living alone is increasing."],
    ["{町|まち}は{少|すこ}しずつ{元|もと}の{姿|すがた}を{取|と}り{戻|もど}しつつある。", "The town is gradually regaining its original form."]
  ],
  quiz: [
    { q: "\"I tend to oversleep.\"", o: ["{寝坊|ねぼう}しがちだ", "{寝坊|ねぼう}しつつある", "{寝坊|ねぼう}しかねる", "{寝坊|ねぼう}しがたい"], a: 0, why: "がち = prone to." },
    { q: "「{増|ふ}えつつある」 means", o: ["Will increase someday", "Is in the process of increasing", "Hardly increases", "Tends not to increase"], a: 1, why: "つつある = ongoing change." },
    { q: "「{悪|わる}いと{知|し}りつつ」 best means", o: ["While learning it's bad", "Even though I know it's bad", "Because it's bad", "So that I know it's bad"], a: 1, why: "つつ with knowing often = even though." }
  ],
  read: { title: "Remote work", lines: [
    ["{在宅勤務|ざいたくきんむ}をする{人|ひと}が{増|ふ}えつつある。", "The number of people working from home is increasing."],
    ["{通勤|つうきん}がなくて{楽|らく}だが、{運動不足|うんどうぶそく}になりがちだ。", "No commute is easy, but you tend to get too little exercise."],
    ["また、{仕事|しごと}と{生活|せいかつ}の{境|さかい}があいまいになるきらいがある。", "Also, the line between work and life tends to blur."],
    ["{体|からだ}に{悪|わる}いと{知|し}りつつ、{一日中|いちにちじゅう}{座|すわ}っている{人|ひと}も{多|おお}い。", "Many people sit all day even though they know it's bad for them."]
  ]}
},
{
  id: "mai-volitional", unit: 4, title: "Advanced volitional: まい, うが〜まいが", short: "won't, whether or not",
  tk: "volitional2", dolly: "Cure Dolly まい",
  core: "まい is the negative of the volitional. Where よう means \"let's / I will\", まい means \"I will not\" or \"surely not\". Pair the two and you get a firm \"whether you do or not\": 「{行|い}こうが{行|い}くまいが」.",
  points: [
    "まい = will not / probably not. う-verbs: dictionary + まい ({行|い}くまい). る-verbs: stem or dictionary + まい ({食|た}べまい / {食|た}べるまい). する → するまい / すまい, {来|く}る → {来|こ}まい / くるまい.",
    "Resolve: 「{二度|にど}と{行|い}くまい」 = I'll never go again.",
    "Conjecture: 「{雨|あめ}は{降|ふ}るまい」 = it surely won't rain (written).",
    "Volitional + が / と = no matter: 「{何|なに}を{言|い}われようが、{気|き}にしない」.",
    "Volitional + が + まい + が = whether or not: 「{雨|あめ}が{降|ふ}ろうが{降|ふ}るまいが、{行|い}く」."
  ],
  ex: [
    ["あんな{店|みせ}には{二度|にど}と{行|い}くまい。", "I'll never go to that shop again."],
    ["もう{同|おな}じ{失敗|しっぱい}はするまいと{決|き}めた。", "I decided I would never make the same mistake again."],
    ["この{雲|くも}なら、{雨|あめ}は{降|ふ}るまい。", "With these clouds, it surely won't rain."],
    ["{誰|だれ}が{何|なん}と{言|い}おうが、{私|わたし}は{諦|あきら}めない。", "No matter what anyone says, I won't give up."],
    ["{雨|あめ}が{降|ふ}ろうが{降|ふ}るまいが、{試合|しあい}は{行|おこな}われる。", "Whether it rains or not, the game will be held."],
    ["{信|しん}じようが{信|しん}じまいが、これは{本当|ほんとう}の{話|はなし}だ。", "Believe it or not, this is a true story."],
    ["{高|たか}かろうが{安|やす}かろうが、{必要|ひつよう}なものは{買|か}う。", "Whether it's expensive or cheap, I buy what I need."],
    ["{君|きみ}が{来|こ}ようが{来|く}るまいが、{僕|ぼく}は{行|い}くよ。", "Whether you come or not, I'm going."]
  ],
  quiz: [
    { q: "\"I'll never eat there again.\"", o: ["{二度|にど}と{食|た}べるまい", "{二度|にど}と{食|た}べよう", "{二度|にど}と{食|た}べがちだ", "{二度|にど}と{食|た}べつつ"], a: 0, why: "まい = will not." },
    { q: "\"Whether you go or not\"", o: ["{行|い}こうが{行|い}くまいが", "{行|い}くが{行|い}かないが", "{行|い}けば{行|い}かなければ only", "{行|い}きつつ{行|い}かず"], a: 0, why: "Volitional + が + まい + が." },
    { q: "「{何|なに}を{言|い}われようが」 means", o: ["Whatever I'm told", "Because I was told", "I want to be told", "Let's tell them"], a: 0, why: "Volitional + が = no matter." }
  ],
  read: { title: "Resolution", lines: [
    ["{去年|きょねん}は{何度|なんど}も{勉強|べんきょう}をさぼってしまった。", "Last year I skipped studying many times."],
    ["{今年|ことし}は{同|おな}じ{失敗|しっぱい}はするまい。", "This year I won't make the same mistake."],
    ["{忙|いそが}しかろうが{疲|つか}れていようが、{毎日|まいにち}{十分|じゅっぷん}は{勉強|べんきょう}する。", "Busy or tired, I'll study at least ten minutes every day."],
    ["{誰|だれ}が{見|み}ていようがいまいが、{自分|じぶん}のために{続|つづ}けるのだ。", "Whether anyone is watching or not, I'll keep going for my own sake."]
  ]}
},
{
  id: "darake-mamire", unit: 4, title: "Covered in it: だらけ, まみれ, ずくめ", short: "full of, smeared with, all",
  tk: "covered", dolly: "Cure Dolly だらけ",
  core: "Three suffixes for \"covered with\" that differ in feel. だらけ is \"full of\" something unwanted: mistakes, dust, wounds. まみれ is physically smeared with a liquid or powder: mud, sweat, blood. ずくめ is \"all\" of something, and can be positive: {黒|くろ}ずくめ (all in black), いいことずくめ.",
  points: [
    "Noun + だらけ = full of, riddled with (negative): {間違|まちが}いだらけ, {傷|きず}だらけ, ほこりだらけ.",
    "Noun + まみれ = smeared with, coated in: {泥|どろ}まみれ, {汗|あせ}まみれ, {血|ち}まみれ.",
    "Noun + ずくめ = entirely, nothing but: {黒|くろ}ずくめ, いいことずくめ.",
    "All three act like nouns: 「{泥|どろ}まみれの{靴|くつ}」, 「{間違|まちが}いだらけだ」, 「{傷|きず}だらけになった」."
  ],
  ex: [
    ["この{作文|さくぶん}は{間違|まちが}いだらけだ。", "This essay is full of mistakes."],
    ["{部屋|へや}がほこりだらけになっている。", "The room has gotten covered in dust."],
    ["{子供|こども}たちは{泥|どろ}まみれになって{帰|かえ}ってきた。", "The kids came home covered in mud."],
    ["{汗|あせ}まみれのシャツを{洗|あら}った。", "I washed the sweat-soaked shirt."],
    ["{黒|くろ}ずくめの{男|おとこ}が{立|た}っていた。", "A man dressed all in black was standing there."],
    ["{新|あたら}しい{仕事|しごと}はいいことずくめだ。", "The new job is nothing but good things."],
    ["{猫|ねこ}と{遊|あそ}んで、{手|て}が{傷|きず}だらけだ。", "I played with the cat and my hands are covered in scratches."],
    ["{借金|しゃっきん}だらけの{生活|せいかつ}から{抜|ぬ}け{出|だ}したい。", "I want to get out of this life buried in debt."]
  ],
  quiz: [
    { q: "\"Full of mistakes\"", o: ["{間違|まちが}いだらけ", "{間違|まちが}いまみれ", "{間違|まちが}いずくめ", "{間違|まちが}いがち"], a: 0, why: "だらけ = full of (bad things)." },
    { q: "\"Covered in mud\"", o: ["{泥|どろ}ずくめ", "{泥|どろ}まみれ", "{泥|どろ}めく", "{泥|どろ}がる"], a: 1, why: "まみれ = smeared with a substance." },
    { q: "Which can be positive?", o: ["だらけ", "まみれ", "ずくめ", "None"], a: 2, why: "いいことずくめ = all good." }
  ],
  read: { title: "Moving day", lines: [
    ["{引|ひ}っ{越|こ}しの{日|ひ}、{古|ふる}い{部屋|へや}はほこりだらけだった。", "On moving day the old room was covered in dust."],
    ["{一日中|いちにちじゅう}{働|はたら}いて、{汗|あせ}まみれになった。", "I worked all day and got soaked in sweat."],
    ["{手|て}も{傷|きず}だらけだ。", "My hands are covered in cuts too."],
    ["でも{新|あたら}しい{部屋|へや}は{広|ひろ}くて{明|あか}るくて、いいことずくめだ。", "But the new room is spacious and bright, nothing but good."]
  ]}
},
{
  id: "ya-inaya", unit: 4, title: "As soon as: や否や, が早いか, そばから, 次第", short: "immediate events",
  tk: "immedate", dolly: "Cure Dolly 次第",
  core: "Japanese has a whole set of \"the instant that\" patterns. たとたん (Unit 3) adds surprise. や{否|いな}や and が{早|はや}いか are written and dramatic. そばから is \"no sooner than\" with a repeating, frustrating feel. 次第 is the polite business \"as soon as\", used for future plans.",
  points: [
    "Dictionary + や{否|いな}や / や = the moment that (written): 「ベルが{鳴|な}るや{否|いな}や」.",
    "Dictionary + が{早|はや}いか = no sooner than (written, dramatic).",
    "Dictionary / た + そばから = no sooner than, again and again: 「{覚|おぼ}えるそばから{忘|わす}れる」.",
    "Stem + 次第 = as soon as (future, polite request): 「{分|わ}かり{次第|しだい}ご{連絡|れんらく}します」. Noun + 次第 = depends on: 「あなた{次第|しだい}だ」.",
    "Review: たとたん (as soon as, unexpectedly), てから (after)."
  ],
  ex: [
    ["ベルが{鳴|な}るや{否|いな}や、{学生|がくせい}たちは{教室|きょうしつ}を{飛|と}び{出|だ}した。", "The moment the bell rang, the students dashed out of the classroom."],
    ["{彼|かれ}は{家|いえ}に{帰|かえ}るが{早|はや}いか、ベッドに{倒|たお}れ{込|こ}んだ。", "No sooner had he got home than he collapsed onto the bed."],
    ["{単語|たんご}を{覚|おぼ}えるそばから{忘|わす}れてしまう。", "No sooner do I memorize a word than I forget it."],
    ["{片付|かたづ}けたそばから{子供|こども}が{散|ち}らかす。", "As soon as I tidy up, the kids make a mess again."],
    ["{結果|けっか}が{分|わ}かり{次第|しだい}、ご{連絡|れんらく}いたします。", "I'll contact you as soon as the results are known."],
    ["{準備|じゅんび}ができ{次第|しだい}、{出発|しゅっぱつ}しましょう。", "Let's set off as soon as we're ready."],
    ["{成功|せいこう}するかどうかはあなた{次第|しだい}です。", "Whether you succeed depends on you."],
    ["{天気|てんき}{次第|しだい}で{予定|よてい}を{変|か}えます。", "We'll change the plan depending on the weather."]
  ],
  quiz: [
    { q: "\"I'll call you as soon as I arrive.\"", o: ["{着|つ}き{次第|しだい}{電話|でんわ}します", "{着|つ}いたとたん{電話|でんわ}します", "{着|つ}くそばから{電話|でんわ}します", "{着|つ}くや{否|いな}や{電話|でんわ}した"], a: 0, why: "次第 is for future plans; とたん/や否や describe past events." },
    { q: "「{覚|おぼ}えるそばから{忘|わす}れる」", o: ["Forget before learning", "Forget as soon as I learn, again and again", "Learn next to forgetting", "Learn after forgetting"], a: 1, why: "そばから = no sooner than, repeatedly." },
    { q: "「あなた{次第|しだい}」 means", o: ["After you", "It's up to you", "Next to you", "Because of you"], a: 1, why: "Noun + 次第 = depends on." }
  ],
  read: { title: "Email from a company", lines: [
    ["{面接|めんせつ}にお{越|こ}しいただき、ありがとうございました。", "Thank you for coming to the interview."],
    ["{結果|けっか}は{決|き}まり{次第|しだい}、メールでお{知|し}らせいたします。", "We will notify you by email as soon as the result is decided."],
    ["{一週間|いっしゅうかん}ほどかかる{見込|みこ}みですが、{応募者|おうぼしゃ}の{数|かず}{次第|しだい}で{遅|おく}れる{場合|ばあい}もございます。", "We expect it to take about a week, but it may be delayed depending on the number of applicants."],
    ["メールが{届|とど}くや{否|いな}や、{私|わたし}はすぐに{開|ひら}いた。", "The moment the email arrived, I opened it right away."]
  ]}
},
{
  id: "other-advanced", unit: 4, title: "Other advanced patterns", short: "からには, 以上, 上に, あげく, がてら, と思いきや",
  tk: "other", dolly: "Cure Dolly からには",
  core: "These are connectors you'll meet constantly in novels and news. Most build on pieces you already know: からには is から + に + は (\"given that\"), 以上 is \"above this point\", あげく is \"at the end of\". Read them as their parts and they make sense.",
  points: [
    "Plain + からには / 以上(は) = since, now that (so you must): 「{約束|やくそく}したからには{守|まも}る」.",
    "Plain + {上|うえ}に = on top of, not only: 「{安|やす}い{上|うえ}においしい」.",
    "た + あげく = after a lot of (with a bad result): 「{悩|なや}んだあげく、やめた」.",
    "Stem / する-noun + がてら = while at it, combined with: 「{散歩|さんぽ}がてら{買|か}い{物|もの}する」.",
    "Plain + と{思|おも}いきや = I thought X, but actually: 「{晴|は}れると{思|おも}いきや、{雨|あめ}だった」.",
    "Plain + ものの = although (written): 「{買|か}ったものの、{使|つか}っていない」."
  ],
  ex: [
    ["やると{言|い}ったからには、{最後|さいご}までやる。", "Since I said I'd do it, I'll do it to the end."],
    ["{日本|にほん}に{住|す}む{以上|いじょう}、{日本語|にほんご}を{勉強|べんきょう}するべきだ。", "As long as you live in Japan, you should study Japanese."],
    ["この{店|みせ}は{安|やす}い{上|うえ}に、{量|りょう}も{多|おお}い。", "This shop is cheap, and on top of that the portions are big."],
    ["{散々|さんざん}{迷|まよ}ったあげく、{何|なに}も{買|か}わなかった。", "After agonizing over it, I ended up buying nothing."],
    ["{散歩|さんぽ}がてら、パンを{買|か}いに{行|い}った。", "I went to buy bread while out for a walk."],
    ["{簡単|かんたん}だと{思|おも}いきや、{意外|いがい}と{難|むずか}しかった。", "I thought it would be easy, but it was surprisingly hard."],
    ["{運動|うんどう}を{始|はじ}めたものの、{三日|みっか}でやめてしまった。", "I started exercising, but I quit after three days."],
    ["{雨|あめ}が{降|ふ}っている{上|うえ}に、{風|かぜ}も{強|つよ}い。", "Not only is it raining, the wind is strong too."]
  ],
  quiz: [
    { q: "\"Since I promised, I'll go.\"", o: ["{約束|やくそく}したからには{行|い}く", "{約束|やくそく}したあげく{行|い}く", "{約束|やくそく}したがてら{行|い}く", "{約束|やくそく}したものの{行|い}く"], a: 0, why: "からには = given that, so must." },
    { q: "「{悩|なや}んだあげく」 suggests", o: ["A quick decision", "Long worrying, then a (often bad) result", "Worrying while doing something else", "Worrying on top of something"], a: 1, why: "あげく = at the end of a long process." },
    { q: "\"I thought it would rain, but it didn't.\"", o: ["{降|ふ}ると{思|おも}いきや、{降|ふ}らなかった", "{降|ふ}るからには{降|ふ}らなかった", "{降|ふ}る{上|うえ}に{降|ふ}らなかった", "{降|ふ}るがてら{降|ふ}らなかった"], a: 0, why: "と思いきや = expectation reversed." }
  ],
  read: { title: "The new bike", lines: [
    ["{健康|けんこう}のために{自転車|じてんしゃ}を{買|か}った。", "I bought a bicycle for my health."],
    ["{散々|さんざん}{迷|まよ}ったあげく、{一番|いちばん}{高|たか}いのを{選|えら}んでしまった。", "After a lot of agonizing, I ended up choosing the most expensive one."],
    ["{高|たか}い{上|うえ}に{重|おも}いが、{買|か}ったからには{毎日|まいにち}{乗|の}るつもりだ。", "It's expensive and heavy, but since I bought it, I plan to ride it every day."],
    ["{今日|きょう}は{散歩|さんぽ}がてら{乗|の}ってみようと{思|おも}いきや、{雨|あめ}だった。", "Today I thought I'd try riding it on a stroll, but it rained."]
  ]}
}
);
