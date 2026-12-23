// Media checkpoints and end goals (#media): real Japanese for every level, each with a way to show you understood it.
// Three kinds of piece:
//   text   a real book in the app (data/media-texts.js, loaded when opened): read it, then a test
//   audio  a real recording: listen without the text, then a test
//   others something you read, watch or hear outside the app: a short report afterwards
// Books and recordings are assigned only when nothing in them is new: the lessons are done, every word is known
// (data/media-words.js) and the expressions no lesson teaches have been learned. What's missing is taught first (words()).
// Results are in LS 'media': {id: {best, passed: time, look: words looked up, x: expressions learned, rep: {title, say, line, at}}}.
// app.js calls MediaGoals(app) with the helpers it shares.
window.MediaGoals = function (app) {
  const { $, esc, LS, main, routes, go, L, WK, TTS, ruby, plain, shuffle, lessonIdx, runQuiz, resumable, showLookup, closeLookup, glossJp, GL, bump, markStudied, toast } = app;
  const isDone = id => app.done().has(id);
  const MW = window.MEDIA_WORDS || { w: [], t: {}, x: {} };
  const BATCH = 10; // new words a day for the next piece

  // g: the lesson it needs. For books and recordings that is the last lesson whose grammar they use; for the rest it's an estimate.
  // wk: the WaniKani level it belongs to. For books and recordings, the level where few enough words are left to teach them here.
  // audio: names of recordings built into the app, audio/<hash of the name>.mp3 (tools/media/recordings.json)
  const LIST = [
    { id: 'comprehensible', kind: 'YouTube', name: 'Comprehensible Japanese (beginner videos)', why: 'Simple stories told with pictures and gestures.', g: 'polite-form', wk: 0 },
    { id: 'tadoku1', kind: 'Reading', name: 'Graded readers, levels 0 and 1 (Tadoku books)', why: 'Short stories with furigana, in plain and polite Japanese.', g: 'adverbs-endings', wk: 3 },
    { id: 'teppei-beginners', kind: 'Podcast', name: 'Nihongo con Teppei for Beginners', why: 'Slow, clear talk about daily life.', g: 'te-form', wk: 0 },
    { id: 'tadoku2', kind: 'Reading', name: 'Graded readers, levels 2 and 3', why: 'Longer stories with て-forms, conditionals and more kanji.', g: 'conditionals', wk: 8 },
    { id: 'yotsuba', kind: 'Manga', name: 'よつばと！ (Yotsuba&!)', why: 'Everyday casual speech, furigana on every kanji. The classic first manga.', g: 'casual-speech', wk: 8 },
    { id: 'song1', kind: 'Song', name: 'A Japanese children\'s song (e.g. どんぐりころころ)', why: 'Short, slow and clear. Your first whole song by ear.', g: 'casual-speech', wk: 6 },
    { id: 'teppei', kind: 'Podcast', name: 'Nihongo con Teppei (the main show)', why: 'Natural speed, casual and polite speech.', g: 'keigo', wk: 10 },
    { id: 'kyonen', kind: 'Short story', text: 'kyonen', name: '去年の木 (Last Year\'s Tree)', by: '新美南吉 (Nankichi Niimi)', why: 'Your first real story by a Japanese author. Two pages, few kanji.', g: 'seems-hearsay', wk: 8 },
    { id: 'amedama', kind: 'Short story', text: 'amedama', name: '飴だま (The Candy)', by: '新美南吉 (Nankichi Niimi)', why: 'A mother, two children and a samurai share a ferry. Three pages.', g: 'timing', wk: 10 },
    { id: 'shirokuma', kind: 'Anime', name: 'しろくまカフェ (Polar Bear Café), Japanese subtitles', why: 'Slow, everyday conversation and wordplay.', g: 'seems-hearsay', wk: 12 },
    { id: 'nhkeasy', kind: 'News', name: 'NHK News Web Easy', why: 'Real news rewritten simply, with furigana and audio.', g: 'seems-hearsay', wk: 15 },
    { id: 'shonen', kind: 'Manga', name: 'Shōnen manga with furigana (e.g. ワンピース, 鬼滅の刃)', why: 'Furigana helps with kanji; the challenge is casual grammar and slang.', g: 'mama', wk: 15 },
    { id: 'tebukuro', kind: 'Story', text: 'tebukuro', name: '手袋を買いに (Buying Mittens)', by: '新美南吉 (Nankichi Niimi)', why: 'A fox cub goes to town alone. A classic every Japanese child knows, about nine pages.', g: 'formal-dearu', wk: 25 },
    { id: 'ghibli', kind: 'Film', name: 'Studio Ghibli films (e.g. 魔女の宅急便), Japanese subtitles', why: 'Clear speech, everyday and polite language.', g: 'mama', wk: 20 },
    { id: 'rousoku', kind: 'Audiobook', text: 'rousoku', audio: ['media:rousoku-1'], mins: 4, name: '赤い蝋燭 (The Red Candle)', by: '新美南吉 (Nankichi Niimi)', why: 'Your first real story by ear only: four minutes, read by a person.', g: 'formal-dearu', wk: 20 },
    { id: 'chumon', kind: 'Story', text: 'chumon', name: '注文の多い料理店 (The Restaurant of Many Orders)', by: '宮沢賢治 (Kenji Miyazawa)', why: 'Two hunters find a strange restaurant. School textbooks have carried it for decades. About 14 pages.', g: 'ya-inaya', wk: 35 },
    { id: 'lightnovel', kind: 'Novel', name: 'Light novels (e.g. 魔女の旅々)', why: 'Few furigana, long descriptive sentences.', g: 'other-advanced', wk: 30 },
    { id: 'gon', kind: 'Audiobook', text: 'gon', audio: [1, 2, 3, 4, 5, 6].map(n => 'media:gon-' + n), mins: 16, name: 'ごん狐 (Gon, the Little Fox)', by: '新美南吉 (Nankichi Niimi)', why: 'Sixteen minutes by ear, no text. Nearly everyone in Japan reads this one in fourth grade.', g: 'other-advanced', wk: 35 },
    { id: 'drama', kind: 'TV', name: 'Dramas and variety shows without subtitles', why: 'Fast, natural speech with slang.', g: 'native-story', wk: 30 },
    { id: 'nhk', kind: 'News', name: 'NHK News (regular) and news podcasts', why: 'Formal vocabulary and written-style grammar.', g: 'native-news', wk: 40 },
    { id: 'kumo', kind: 'Literature', text: 'kumo', name: '蜘蛛の糸 (The Spider\'s Thread)', by: '芥川龍之介 (Ryūnosuke Akutagawa)', why: 'Literary, very polite narration and rare kanji. Seven dense pages.', g: 'native-story', wk: 42 },
    { id: 'newspaper', kind: 'Newspaper', name: 'Newspapers (朝日新聞, 読売新聞)', why: 'No furigana, formal style, nearly all jōyō kanji.', g: 'native-news', wk: 50 },
    // the end goals
    { id: 'goal-song', goal: 1, kind: 'Song', name: 'Understand a whole song by ear', why: 'Any song you like, sung for Japanese listeners. No lyrics on screen.', g: 'native-story', wk: 35 },
    { id: 'goal-show', goal: 1, kind: 'Show', name: 'Watch a whole episode with no subtitles', why: 'An anime or drama episode, start to finish, with no subtitles in any language.', g: 'native-story', wk: 45 },
    { id: 'kokoro', goal: 1, kind: 'Novel', text: 'kokoro', max: 25, jaTest: 1, name: 'Read from a real novel: こころ', by: '夏目漱石 (Sōseki Natsume)', why: 'The first three chapters of one of the best-selling novels in Japan, with a test written in Japanese.', g: 'native-story', wk: 50 },
    { id: 'goal-book', goal: 1, kind: 'Book', name: 'Finish a whole book', why: 'A real book written for Japanese readers, cover to cover.', g: 'native-story', wk: 55 }
  ].map((m, i) => ({ ...m, i, gi: lessonIdx(m.g) })).sort((p, q) => p.gi - q.gi || p.wk - q.wk);

  // Tests: [question, right answer, wrong answers...]
  const Q = {
    kyonen: [
      ['Why did the bird leave the tree?', 'Winter was coming, so it had to go south', 'The tree had stopped listening', 'It had found a new friend', 'People were cutting down the forest'],
      ['What did the bird promise?', 'To come back next year and sing again', 'To bring the tree some seeds', 'To stay until the snow melted', 'To write a song about the tree'],
      ['What did the bird find when it came back?', 'Only the tree\'s roots', 'The tree covered in snow', 'Another bird in the tree', 'A factory where the forest had been'],
      ['What had the tree been made into?', 'Matches', 'A gate', 'A lamp stand', 'Paper'],
      ['What did the girl by the lamp say?', 'The matches had burned up, but the flame they lit was still burning', 'She had sold the matches in the village', 'She had never seen any matches', 'The lamp had gone out last night'],
      ['What did the bird do at the end?', 'Sang last year\'s song to the flame, then flew away', 'Blew out the lamp and cried', 'Went back to live by the roots', 'Asked the girl to plant a new tree']],
    amedama: [
      ['Who got on the ferry last?', 'A samurai who came running', 'A woman with two children', 'A candy seller', 'The boatman\'s son'],
      ['Why did the children laugh?', 'The fierce-looking samurai was nodding off', 'The boat was rocking', 'Their mother told a joke', 'The samurai\'s beard fell off'],
      ['What was the problem with the candy?', 'There was only one piece for two children', 'It had fallen in the water', 'The samurai had eaten it', 'The mother had left it at home'],
      ['What did the mother say she would do?', 'Buy more once they reached the other side', 'Give the candy to the samurai', 'Cut the candy in half', 'Tell their father'],
      ['Why did the mother turn pale?', 'She thought the samurai was going to kill the children', 'The boat was sinking', 'She was seasick', 'She had lost her money'],
      ['What did the samurai use his sword for?', 'Splitting the candy in two', 'Scaring the children into silence', 'Cutting the boat\'s rope', 'Catching a fish']],
    rousoku: [
      ['Where did the monkey find the candle?', 'On a trip toward the village', 'On top of the mountain', 'In a tree', 'By the river'],
      ['What did the monkey think it was?', 'A firework', 'A carrot', 'A flower', 'A toy'],
      ['Why did the animals crowd around so eagerly?', 'None of them had ever seen a firework', 'They were cold', 'They wanted to eat it', 'It was already lit'],
      ['Where did they decide to set it off?', 'At the top of the mountain, that night', 'In the village', 'By the river the next day', 'In the monkey\'s house'],
      ['What went wrong once they were ready?', 'Nobody wanted to be the one to light it', 'It started raining', 'The candle was gone', 'They had no fire'],
      ['How did they choose who would light it?', 'They drew lots', 'They ran a race', 'The oldest had to do it', 'The monkey chose'],
      ['Why couldn\'t the weasel do it?', 'It was very short-sighted', 'Its head went into its shell', 'It fell asleep', 'It was too small to reach'],
      ['What happened at the end?', 'The candle just burned quietly', 'There was a huge explosion', 'The boar burned its nose', 'The fire spread through the grass']],
    tebukuro: [
      ['Why did the cub think something was in its eye?', 'It had never seen snow, and the light off it was so bright', 'A thorn had blown in', 'Snow fell from a branch onto its face', 'Its mother\'s fur had tickled it'],
      ['What fell on the cub while it was playing?', 'Snow from the branch of a fir tree', 'A pile of leaves', 'Bread crumbs', 'A bird\'s nest'],
      ['Why did the mother want to buy mittens?', 'So the cub\'s hands wouldn\'t get chilblains', 'So nobody would see its paws', 'As a birthday present', 'Because the cub had lost its old ones'],
      ['What did the cub think the town\'s lights were?', 'Stars that were low in the sky', 'Fireflies', 'The eyes of other foxes', 'The moon on the snow'],
      ['Why didn\'t the mother go into town herself?', 'A bad memory made her legs freeze up', 'She had hurt her foot', 'She had to guard the den', 'She didn\'t have enough money'],
      ['What did she do to one of the cub\'s paws?', 'Turned it into a human child\'s hand', 'Painted it white', 'Wrapped it in cloth', 'Hid a coin under it'],
      ['What mistake did the cub make at the hat shop?', 'It put the wrong hand through the door', 'It went into the wrong shop', 'It forgot the money', 'It called out like a fox'],
      ['How did the hatter decide to sell the mittens?', 'He clinked the coins and heard they were real', 'He felt sorry for the cub', 'He didn\'t notice it was a fox', 'He was afraid of foxes'],
      ['What did the cub hear under a window?', 'A mother singing her child to sleep', 'People planning a fox hunt', 'The hatter telling his wife the story', 'A dog barking'],
      ['How does the mother fox react to the cub\'s story?', 'She wonders whether humans really are good', 'She is angry and scolds the cub', 'She decides to move to town', 'She doesn\'t believe a word']],
    chumon: [
      ['What are the two gentlemen doing in the mountains?', 'Hunting for fun', 'Looking for a lost dog', 'Travelling to an inn', 'Buying land'],
      ['How do they react when their dogs die?', 'They complain about how much money they lost', 'They bury them and weep', 'They blame each other', 'They run to find the guide'],
      ['How do they first read 「注文の多い料理店」?', 'As a busy restaurant with a lot of orders coming in', 'As a restaurant with strict rules', 'As a place that serves strange food', 'As a restaurant that is closed'],
      ['What are they told to do about their boots?', 'Clean off the mud, and later take them off', 'Carry them in their hands', 'Leave them outside the front door', 'Polish them with cream'],
      ['Why do they think they must leave their guns behind?', 'Someone very important must be dining there', 'The owner is afraid of noise', 'Guns are banned in the area', 'The guns are broken'],
      ['What do they do with the leftover cream?', 'Secretly eat it while pretending to rub it on their faces', 'Put it in their pockets', 'Give it to each other', 'Throw it away'],
      ['What is odd about the perfume?', 'It smells like vinegar', 'The bottle is empty', 'It smells of fish', 'It burns their skin'],
      ['Which instruction finally makes them suspicious?', 'To rub salt all over themselves', 'To put cream on their ears', 'To take off their glasses', 'To comb their hair'],
      ['What were the "orders" really for?', 'Preparing the two men to be eaten', 'Keeping the restaurant clean', 'Testing whether they were noble', 'Teaching them manners'],
      ['How are they saved?', 'Their dogs burst in through the door', 'They break a window', 'The guide shoots the cat', 'They talk the boss out of it'],
      ['What never goes back to normal?', 'Their faces, crumpled like waste paper', 'Their appetite', 'Their hair, which turned white', 'Their friendship']],
    gon: [
      ['What kind of fox is Gon at the start?', 'One who lives alone and is always making mischief', 'One who guards the village', 'One who steals only from the rich', 'One who is sick and weak'],
      ['What did Gon do at the river?', 'Threw Hyōjū\'s fish back into the water', 'Cut Hyōjū\'s net', 'Pushed Hyōjū in', 'Hid Hyōjū\'s clothes'],
      ['What happened with the eel?', 'It wrapped itself around Gon\'s neck', 'Gon gave it back', 'It bit Hyōjū', 'It got away'],
      ['Whose funeral did Gon see?', 'Hyōjū\'s mother\'s', 'Yasuke\'s wife\'s', 'Hyōjū\'s father\'s', 'The lord\'s'],
      ['What did Gon imagine afterwards, in his den?', 'That she had died wanting to eat eel', 'That the villagers were coming for him', 'That Hyōjū would move away', 'That the river had flooded'],
      ['Why was Hyōjū beaten up?', 'The sardine seller thought he was the thief', 'He had insulted Kasuke', 'He hadn\'t paid for the funeral', 'He caught fish on someone\'s land'],
      ['What did Gon bring to Hyōjū\'s house after that?', 'Chestnuts and matsutake mushrooms', 'Eels from the river', 'Money', 'Sweet potatoes'],
      ['Who does Kasuke say is behind the gifts?', 'The gods', 'A fox', 'Hyōjū\'s mother\'s ghost', 'A rich neighbour'],
      ['How does Gon feel when he hears that?', 'That it isn\'t fair, since he is the one bringing them', 'Relieved to stay hidden', 'Proud and happy', 'Afraid of the gods'],
      ['What happens at the end?', 'Hyōjū shoots Gon, then sees the chestnuts and understands', 'Hyōjū thanks Gon and they become friends', 'Gon runs away and never returns', 'Hyōjū misses, and Gon hides in the shed']],
    kumo: [
      ['What time of day is it in paradise when the story opens?', 'Morning', 'Noon', 'Evening', 'Midnight'],
      ['What was the one good thing Kandata had done?', 'He decided not to step on a spider', 'He gave food to a beggar', 'He saved a man from a fire', 'He returned something he had stolen'],
      ['Where does the thread come from?', 'A spider on a lotus leaf in paradise', 'The Buddha\'s robe', 'The Mountain of Needles', 'Kandata\'s own memory'],
      ['Why does hell seem so silent?', 'The sinners are too worn out even to cry', 'Nobody else is there', 'Sound cannot travel in the dark', 'They are forbidden to speak'],
      ['What does Kandata see when he looks down?', 'Countless sinners climbing up after him', 'The Buddha watching him', 'The thread beginning to burn', 'The pond drying up'],
      ['What does he shout?', 'That the thread is his, and they should get off', 'That they should hurry', 'That the thread is about to break', 'That he will come back for them'],
      ['Where does the thread break?', 'Right where Kandata is hanging', 'At the very top', 'Far below him', 'It does not break; he lets go'],
      ['Why does the Buddha look sad?', 'Kandata cared only about saving himself', 'The spider had died', 'Every sinner had been lost', 'The lotus flowers had wilted'],
      ['How do the lotus flowers in paradise react?', 'They take no notice at all', 'They close their petals', 'They turn red', 'They lose their scent']],
    kokoro: [
      ['「私」が先生の本名を書かないのはなぜですか。', '「先生」と呼ぶ方が自分にとって自然だから', '先生に書くなと頼まれたから', '本名を知らないから', '世間に知られると困るから'],
      ['「私」が鎌倉へ行ったのはなぜですか。', '海水浴に来ていた友達に誘われたから', '先生に会いたかったから', '病気の母を見舞うため', '学校の授業があったから'],
      ['友達が急に帰ることになったきっかけは何ですか。', '母が病気だという電報', '学校の授業が始まったこと', 'お金がなくなったこと', '「私」とけんかをしたこと'],
      ['友達は電報の内容をどう思いましたか。', '信じなかった', 'とても心配した', '冗談だと思って笑った', '「私」が送ったものだと思った'],
      ['友達が夏休みに実家へ帰らなかったのはなぜですか。', '気の進まない結婚をすすめられていたから', '帰るお金がなかったから', '勉強が忙しかったから', '海が好きだったから'],
      ['「私」がたくさんの人の中で先生に気がついたのはなぜですか。', '先生が西洋人と一緒だったから', '先生が大きな声を出したから', '先生が有名な人だったから', '先生が「私」に手を振ったから'],
      ['先生を初めて見た時、「私」はどう感じましたか。', 'どこかで見たことのある顔だと思った', '怖い人だと思った', '日本人ではないと思った', '自分の父に似ていると思った'],
      ['先生と話すきっかけになった出来事は何ですか。', '落ちた眼鏡を「私」が拾ったこと', '「私」が海でおぼれたこと', '西洋人に紹介されたこと', '茶屋で席をゆずったこと'],
      ['鎌倉での先生の様子に合うものはどれですか。', '周りに注意を払わず、いつも一人でいた', '誰とでも楽しそうに話していた', '毎日違う時刻に来ていた', '泳げないので砂浜に座っていた'],
      ['先生が泊まっていたのはどこですか。', '寺の境内にある別荘のような建物', '海のそばのホテル', '「私」と同じ宿', '友達の家の別荘'],
      ['「先生」という呼び方について、「私」は何と説明しましたか。', '年上の人に対する自分の口癖だ', '学校の先生に似ているからだ', '友達がそう呼んでいたからだ', '尊敬する作家だからだ'],
      ['最後に「私」が失望を感じたのはなぜですか。', '先生に見覚えがないと言われたから', '先生が東京へ帰ってしまったから', '先生が怒って返事をしなかったから', '先生が西洋人の話を断ったから']]
  };

  // What to tick off and write about, for the pieces outside the app
  const NEED = {
    'goal-song': ['I listened to the whole song without looking at the lyrics', 'I checked the lyrics afterwards, and I had understood it'],
    'goal-show': ['No subtitles, in any language', 'The whole episode, start to finish', 'I followed what was going on without stopping to look words up'],
    'goal-book': ['It was written for Japanese readers, not learners', 'I read it from the first page to the last', 'I could read for pages at a time without a dictionary'],
    song1: ['I listened to the whole song', 'I can say what it is about']
  };
  const need = m => NEED[m.id] || (/Reading|Manga|Novel|News|Newspaper/.test(m.kind) && m.id !== 'nhk' ? ['I read at least one whole chapter, story or article', 'I understood it without an English translation'] : ['I watched or listened to at least one whole episode, video or film', 'I followed it without English subtitles']);

  // ---------- progress ----------
  const all = () => LS.get('media', {});
  const res = id => all()[id] || {};
  const put = (id, r) => { const d = all(); d[id] = { ...d[id], ...r }; LS.set('media', d); };
  const passed = m => !!res(m.id).passed;
  // Words of a book: known, still in reviews (here or on WaniKani), or new. app.wordState(spellings) says which.
  function wordsOf(m) {
    const out = { n: 0, ok: 0, rev: 0, fresh: [], x: !(MW.x[m.text] || []).length || !!res(m.id).x };
    for (const i of MW.t[m.text] || []) {
      const [w, , , alt] = MW.w[i]; if (alt === '*') continue; // taught by the grammar lessons
      const s = app.wordState([w, ...(alt ? alt.split(' ') : [])]); out.n++;
      if (s === 'ok') out.ok++; else if (s) out.rev++; else out.fresh.push(i);
    }
    return out;
  }
  function status(m) {
    const left = L.slice(0, m.gi + 1).filter(l => !isDone(l.id)).length;
    const lvl = WK.user ? +WK.user.level : null, lvLeft = lvl == null ? (m.text ? 0 : m.wk) : Math.max(0, m.wk - lvl);
    const w = m.text && !passed(m) ? wordsOf(m) : null, open = !left && !lvLeft; // open: time to learn what's missing
    const gp = (m.gi + 1 - left) / (m.gi + 1), wp = w ? w.ok / Math.max(1, w.n) : m.wk ? Math.min(1, (lvl || 0) / m.wk) : 1;
    return { ready: open && (!w || (w.ok === w.n && w.x)), open, left, lvLeft, lvl, w, p: Math.min(w ? 0.99 : 1, (gp + wp) / 2) };
  }
  // for Home: the next thing coming up
  const next = () => LIST.find(m => !m.goal && !passed(m) && !status(m).ready) || LIST.find(m => !passed(m));
  // for Today's plan: a piece you know everything in, or else the next words for the first piece you're at the level for
  function task() {
    const l = LIST.filter(m => m.text && !passed(m)).map(m => [m, status(m)]), r = l.find(([, s]) => s.ready); if (r) return { m: r[0] };
    const o = l.find(([, s]) => s.open); if (!o) return null;
    const { fresh, x } = o[1].w, n = Math.min(BATCH, fresh.length); return n || !x ? { m: o[0], words: n } : null;
  }
  const mins = m => m.mins ? m.mins + 5 : m.text ? { kyonen: 8, amedama: 9, tebukuro: 25, chumon: 35, kumo: 25, kokoro: 45 }[m.id] : 30;

  const leftText = (m, s) => [s.left ? `Finish ${s.left} more lesson${s.left === 1 ? '' : 's'} (through ${esc(plain(L[m.gi].title))})` : '', s.lvLeft ? (s.lvl == null ? `Reach WaniKani level ${m.wk}` : `${s.lvLeft} more WaniKani level${s.lvLeft === 1 ? '' : 's'} (level ${m.wk})`) : '', s.w && s.w.ok < s.w.n ? `${s.w.ok} of ${s.w.n} words known` : '', s.open && s.w && !s.w.x ? 'Learn its expressions' : ''].filter(Boolean).map(x => `<span>${x}</span>`).join(' · ');
  const day = t => new Date(t).toLocaleDateString([], { year: 'numeric', month: 'short', day: 'numeric' });
  function row(m) {
    const s = status(m), r = res(m.id), ok = !!r.passed;
    return `<li class="${ok ? 'done' : ''}"><a href="#media-${m.id}"><span class="num" lang="ja">${ok ? '済' : s.ready ? '可' : Math.round(s.p * 100) + '%'}</span><span><span class="pill">${m.kind}</span> <b data-raw>${esc(m.name)}</b><br><span class="small mute">${esc(m.why)}</span><br><span class="small">${ok ? `<span>Done ${day(r.passed)}</span>` : s.ready ? (m.text ? '<span>Ready: you know every word and all the grammar</span>' : '<span>You should be ready for this</span>') : leftText(m, s)}</span></span><span class="small mute mwhere">${m.audio ? 'Listen here' : m.text ? 'Read here' : ''}</span></a></li>`;
  }

  function hub() {
    const goals = LIST.filter(m => m.goal), rest = LIST.filter(m => !m.goal), did = rest.filter(passed), open = rest.filter(m => !passed(m)), ready = open.filter(m => status(m).ready), later = open.filter(m => !status(m).ready);
    const sec = (h, l) => l.length ? `<h2>${h}</h2><ol class="lessons media">${l.map(row).join('')}</ol>` : '';
    main.innerHTML = `<h1>Media checkpoints</h1><p class="mute">Real Japanese for every level, leading up to four end goals. Each one asks you to show you understood it. </p><p class="mute">The stories and recordings in the app are assigned in Today's plan once you know every word and all the grammar in them. When you're close, the last words are taught first. For things outside the app, the level is an estimate.</p>
      ${!WK.user ? '<p class="small">Connect WaniKani in Settings so the words you know there count too.</p>' : ''}
      <h2>Your end goals</h2><p class="small mute">Finish all four and you can say you're literate in Japanese. <span>${goals.filter(passed).length} of ${goals.length} done.</span></p><ol class="lessons media goals">${goals.map(row).join('')}</ol>
      ${sec('Ready for you', ready)}${sec('On the way', later)}${sec('Finished', did)}`;
  }

  // ---------- the books (loaded when first needed) ----------
  let loading = null;
  function texts() {
    if (window.MEDIA_TEXTS && window.MEDIA_TEXTS.ready) return Promise.resolve(window.MEDIA_TEXTS.t);
    return loading = loading || new Promise((ok, no) => {
      const s = document.createElement('script'); s.src = 'data/media-texts.js';
      s.onload = () => {
        // their words join the look-up list the stories use, so the same tap-to-look-up works
        const T = window.MEDIA_TEXTS, at = GL.w.length; GL.w.push(...MW.w.map(w => w.slice(0, 3)));
        for (const t of Object.values(T.t)) for (const p of t.paras) for (const [jp, code] of p.s) if (code) GL.s[plain(jp)] = code.replace(/\.(\d+)/g, (_, n) => '.' + (+n + at));
        T.ready = true; ok(T.t);
      };
      s.onerror = () => { loading = null; s.remove(); no(new Error('load')); };
      document.head.append(s);
    });
  }
  const bookHtml = t => { let n = 0; return t.paras.map((p, i) => p.k === 'h' ? `<h3 class="bkh" data-p="${i}" lang="ja">${esc(p.s[0][0])}</h3>` : `<p class="jp storyp bkp${p.k === 's' ? ' bks' : ''}" data-p="${i}" lang="ja">${p.s.map(([jp]) => `<span class="sent" data-i="${n++}">${glossJp(jp)}</span>`).join('')}</p>`).join(''); };
  const srcHtml = t => `<p class="small faint" data-raw style="margin-top:22px">${t.src.slice(0, -2).map(esc).join('<br>')}<br><a href="https://www.aozora.gr.jp/" target="_blank" rel="noopener">青空文庫 (Aozora Bunko)</a></p>`;
  const crumbs = '<p class="small"><a href="#media">Media checkpoints</a></p>';
  const head = m => `${crumbs}<h1 data-raw>${esc(m.name)}</h1><p class="mute" style="margin-top:-6px">${m.by ? `<span data-raw>${esc(m.by)}</span>. ` : ''}<span>${esc(m.why)}</span></p>`;
  const early = m => { const s = status(m); return s.ready || passed(m) ? '' : m.text ? `<div class="notice"><span class="sp"><b>Not yet.</b> <span>This one is assigned once you know everything in it.</span><br><span class="small">${leftText(m, s)}</span></span><a class="btn pri" href="#media-words-${m.id}">Learn its words</a></div>` : `<p class="small mute"><span>A bit early for this one, but you can try.</span> ${leftText(m, s)}</p>`; };

  // ---------- what to know before a piece: its new words, a batch at a time, then its expressions ----------
  // A word counts as learned here once it's right both ways; it then comes back in Grammar reviews like every other word.
  function words(m) {
    const s = status(m); if (!s.w) { location.hash = '#media-' + m.id; return; }
    const w = s.w, ids = w.fresh.slice(0, BATCH), xs = !ids.length && !w.x ? MW.x[m.text] : null, item = ([b, r, mean]) => ({ b, r, m: mean });
    const list = ids.map(i => item(MW.w[i])), all = MW.t[m.text].map(i => item(MW.w[i])), jp = x => x.r ? `{${x.b}|${x.r}}` : x.b;
    main.innerHTML = `<p class="small"><a href="#media-${m.id}" data-raw>${esc(m.name)}</a></p><h1>Words to know first</h1>
      <p class="mute">${w.ok} of ${w.n} words known</p><div class="meter"><i style="width:${w.ok / Math.max(1, w.n) * 100}%"></i></div>
      ${w.rev ? `<p class="small mute">${w.rev} still in your reviews. They count once you've remembered them for a day or so (Guru on WaniKani).</p>` : ''}
      ${list.length ? `<h2>New words</h2><p class="small mute">The next ${list.length} of ${w.fresh.length}, in the order the piece uses them. Look them over, then take the quiz. They come back in your grammar reviews.</p><div class="card newwords"><div class="nw">${list.map(x => `<div class="nwi"><span class="row"><span class="jp sp" lang="ja">${esc(x.b)}</span>${app.sayBtn(x.b)}</span>${x.r ? `<span class="r" lang="ja">${esc(x.r)}</span>` : ''}<span class="m en">${esc(x.m)}</span></div>`).join('')}</div></div>`
      : xs ? `<h2>Expressions</h2><p class="small mute">The lessons don't teach these, and this piece uses them.</p><div class="card newwords"><div class="nw">${xs.map(([p, mean, ex]) => `<div class="nwi"><span class="jp" lang="ja">${esc(p)}</span><span class="r" lang="ja">${esc(ex)}</span><span class="m en">${esc(mean)}</span></div>`).join('')}</div></div>`
      : `<div class="notice" style="margin-top:14px"><span class="sp">${s.ready ? 'You know everything in this piece.' : 'Nothing new to learn here right now.'}</span>${s.ready ? `<a class="btn pri" href="#media-${m.id}">Open it</a>` : ''}</div>`}
      ${list.length || xs ? '<div class="row" style="margin-top:14px"><button class="btn pri" id="mwgo">Quiz me on these</button></div><div id="quiz"></div>' : ''}`;
    const go1 = $('#mwgo'); if (!go1) return;
    const pick = (right, pool) => { const o = shuffle([right, ...shuffle([...new Set(pool)].filter(x => x !== right)).slice(0, 3)]); return { o, a: o.indexOf(right) }; };
    go1.onclick = () => {
      const why = (a, b) => `<p><span class="jp" lang="ja">${ruby(a)}</span> ${esc(b)}</p>`;
      const qs = xs ? shuffle(xs).map(([p, mean, ex]) => ({ kind: 'vocab', q: `What does ${p} mean here?`, jp: ex, ...pick(mean, xs.map(x => x[1])), plainOpts: true, why: why(p, mean) }))
        : [...shuffle(list).map(x => ({ kind: 'vocab', q: 'What does this word mean?', jp: jp(x), ...pick(x.m, list.concat(shuffle(all).slice(0, 9)).map(y => y.m)), plainOpts: true, why: why(jp(x), x.m), w1: x.b })),
           ...shuffle(list).map(x => ({ kind: 'vocab', q: `Which word means “${x.m}”?`, ...pick(jp(x), list.concat(shuffle(all).slice(0, 9)).filter(y => y.m !== x.m).map(jp).concat(jp(x))), plainOpts: false, why: why(jp(x), x.m), w2: x.b }))];
      const got1 = new Set(), got2 = new Set(); let left = xs ? new Set(xs.map(x => x[2])) : null;
      main.querySelectorAll('.newwords, #mwgo').forEach(x => x.remove());
      runQuiz($('#quiz'), qs, () => {
        const learned = list.filter(x => got1.has(x.b) && got2.has(x.b)).map(x => x.b), fin = xs && !left.size;
        if (learned.length) app.teach(learned); if (fin) put(m.id, { x: 1 }); markStudied(); if (learned.length || fin) bump('mediaw');
        const now = status(m), more = now.w.fresh.length || !now.w.x;
        return `<p><b>${xs ? (fin ? 'You know its expressions now.' : 'Not all of them yet. Try once more.') : `${learned.length} of ${list.length} words learned.`}</b></p><p class="small mute">${now.w.fresh.length ? `${now.w.fresh.length} new words left for this piece. Today's plan brings the next ones tomorrow.` : ''}</p><div class="row">${more ? '<button class="btn" data-act="more">Learn more now</button>' : ''}<a class="btn pri" href="#media">Media checkpoints</a></div>`;
      }, () => go(), { again: q => q, onAnswer: (q, right) => { if (right) { if (q.w1) got1.add(q.w1); if (q.w2) got2.add(q.w2); if (left) left.delete(q.jp); } } });
    };
  }

  // the test, shared by books and recordings: questions follow the story, choices are shuffled
  function test(box, m, look) {
    const key = 'quiz.media.' + m.id, kind = m.audio ? 'listen' : 'read';
    const rq = resumable(key, () => Q[m.id].map(([q, ...o]) => { const s = shuffle(o); return { q, o: s, a: s.indexOf(o[0]), plainOpts: true, kind }; })), qs = rq.qs;
    runQuiz(box, qs, (score, total = qs.length) => {
      const pct = Math.round(score / Math.max(1, total) * 100), over = m.max && look > m.max, ok = pct >= 80 && !over, first = ok && !passed(m), old = res(m.id);
      put(m.id, { best: Math.max(pct, old.best || 0), look, cur: null, ...(first ? { passed: Date.now() } : {}) }); LS.del('mediapos.' + m.id); LS.del('quiz.mediatest.' + m.id); markStudied(); bump('media');
      return `<div class="stamp">${ok ? '合' : '試'}</div><p><b>${pct}%</b> (${score} / ${total}). <span>${ok ? (m.goal ? 'You read a real Japanese novel and understood it. That is the goal. おめでとうございます！' : 'Passed. You understood real Japanese.') : over && pct >= 80 ? `You understood it, but you looked up ${look} words. The goal is ${m.max} or fewer, so come back and read it again later.` : 'Not quite 80% yet. Go through it once more, then take the test again.'}</span></p>
        ${m.audio ? '' : `<p class="small mute">Words looked up: ${look}</p>`}<div class="row"><button class="btn${ok ? '' : ' pri'}" data-act="again">${ok ? 'See the text' : m.audio ? 'Listen again' : 'Read it again'}</button><a class="btn${ok ? ' pri' : ''}" href="#media">Media checkpoints</a></div>`;
    }, () => go(), { test: true, saveKey: key, state: rq.state });
  }

  // Reading: the book as printed (only its own furigana). Looking a word up is fine and is counted.
  function reader(m, t) {
    const ok = passed(m), cur = new Set(res(m.id).cur || []), testing = !ok && LS.get('quiz.mediatest.' + m.id, 0);
    if (testing) { main.innerHTML = `${head(m)}<p class="small mute"><span>The text is hidden during the test.</span> <button class="btn quiet" id="bkback" style="min-height:36px">Back to the text</button></p><div id="quiz"></div>`; $('#bkback').onclick = () => { LS.del('quiz.mediatest.' + m.id); LS.del('quiz.media.' + m.id); go(); }; test($('#quiz'), m, cur.size); return; }
    const lines = t.paras.filter(p => p.k !== 'h').flatMap(p => p.s.map(x => x[0])), pos = LS.get('mediapos.' + m.id, 0);
    main.innerHTML = `${head(m)}${early(m)}
      <p class="small mute">${ok ? '<span>Tap a word to look it up, or the space between words to hear the sentence.</span>' : `<span>Printed as in the book, with only its own furigana. Tap a word if you need to look it up. Then take a test of ${Q[m.id].length} questions without the text.</span>${m.max ? ` <b>To reach this goal, look up ${m.max} words or fewer.</b>` : ''}`}</p>
      ${pos > 3 && !ok ? '<p><button class="btn" id="bkpos">Pick up where you left off</button></p>' : ''}
      <div class="book">${bookHtml(t)}</div>
      <div class="bkbar row"><span class="small sp">${ok ? `<span>Done ${day(res(m.id).passed)}</span> · <span>Best: ${res(m.id).best}%</span>` : `<span id="bklook">Words looked up: ${cur.size}</span>`}</span>${ok ? '<button class="btn" id="bktest">Take the test again</button>' : '<button class="btn pri" id="bkdone">I\'ve read it: start the test</button>'}</div>${srcHtml(t)}`;
    const sents = [...main.querySelectorAll('.book .sent')];
    $('.book').onclick = e => {
      const sp = e.target.closest('.sent'), w = e.target.closest('.w'); if (!sp) return; const jp = lines[+sp.dataset.i];
      if (w) { showLookup(w, jp); const g = w.dataset.g, word = g !== 'p' && GL.w[+g][0]; if (!ok && word && !cur.has(word)) { cur.add(word); put(m.id, { cur: [...cur] }); $('#bklook').textContent = 'Words looked up: ' + cur.size; } return; }
      if (ok) { sents.forEach(x => x.classList.toggle('now', x === sp)); TTS.speak(plain(jp)).then(() => sp.classList.remove('now')); }
    };
    const start = () => { closeLookup(); LS.set('quiz.mediatest.' + m.id, 1); go(); };
    const bd = $('#bkdone'); if (bd) bd.onclick = start;
    const bt = $('#bktest'); if (bt) bt.onclick = () => { main.querySelector('.book').hidden = true; bt.closest('.bkbar').outerHTML = '<div id="quiz"></div>'; test($('#quiz'), m, res(m.id).look || 0); scrollTo(0, 0); };
    const bp = $('#bkpos'); if (bp) bp.onclick = () => { const p = main.querySelector(`.book [data-p="${pos}"]`); if (p) p.scrollIntoView({ block: 'start' }); };
    if (!ok) {
      let tm = 0; const paras = [...main.querySelectorAll('.book [data-p]')];
      const onScroll = () => { if (tm) return; tm = setTimeout(() => { tm = 0; const p = paras.find(x => x.getBoundingClientRect().bottom > 60); if (p && document.body.contains(p) && scrollY > 200) LS.set('mediapos.' + m.id, +p.dataset.p); }, 400); };
      addEventListener('scroll', onScroll, { passive: true }); app.onLeave(() => { removeEventListener('scroll', onScroll); clearTimeout(tm); });
    }
  }

  // Listening: a recording by a person, no text until the test is passed
  function listener(m, t) {
    const ok = passed(m), heard = new Set(res(m.id).cur || []), n = m.audio.length;
    if (!ok && LS.get('quiz.mediatest.' + m.id, 0)) { main.innerHTML = `${head(m)}<p class="small mute"><button class="btn quiet" id="bkback" style="min-height:36px">Back to the recording</button></p><div id="quiz"></div>`; $('#bkback').onclick = () => { LS.del('quiz.mediatest.' + m.id); LS.del('quiz.media.' + m.id); go(); }; test($('#quiz'), m, 0); return; }
    main.innerHTML = `${head(m)}${early(m)}<p class="small mute">${ok ? '' : `<span>Listen to all of it, as often as you like. The text stays hidden until you pass the test of ${Q[m.id].length} questions.</span>`}</p>
      <ol class="tracks">${m.audio.map((_, i) => `<li data-t="${i}" class="${heard.has(i) || ok ? 'done' : ''}">${n > 1 ? `<span class="num">${i + 1}</span>` : ''}<audio controls preload="none"></audio><span class="small mute" data-h>${heard.has(i) || ok ? 'Heard' : ''}</span></li>`).join('')}</ol>
      <div id="auderr"></div><div class="row" style="margin-top:14px">${ok ? `<span class="small sp"><span>Done ${day(res(m.id).passed)}</span> · <span>Best: ${res(m.id).best}%</span></span>` : `<button class="btn pri" id="bkdone"${heard.size >= n ? '' : ' disabled'}>Start the test</button>`}</div>
      ${ok ? `<h2>The text</h2><div class="book">${bookHtml(t)}</div>` : ''}<p class="small faint" data-raw style="margin-top:22px">Recording: LibriVox, read by ekzemplaro (public domain).</p>${ok ? srcHtml(t) : ''}`;
    const au = [...main.querySelectorAll('.tracks audio')], mark = i => { heard.add(i); const li = main.querySelector(`[data-t="${i}"]`); if (li) { li.classList.add('done'); li.querySelector('[data-h]').textContent = 'Heard'; } if (!ok) put(m.id, { cur: [...heard] }); const b = $('#bkdone'); if (b && heard.size >= n) b.disabled = false; };
    au.forEach((a, i) => {
      app.audioUrl(TTS.fnv(m.audio[i])).then(u => { a.src = u; });
      a.onplay = () => { TTS.stop(); au.forEach(x => { if (x !== a) x.pause(); }); };
      a.onended = () => { mark(i); if (au[i + 1]) au[i + 1].play().catch(() => {}); };
      a.onerror = () => { const x = $('#auderr'); if (!x || x.innerHTML) return; x.innerHTML = `<div class="notice" style="margin-top:12px"><span class="sp">The recording couldn't load. Check your connection, or listen to the app's own voice read it.</span><button class="btn" id="ttsall">Use the app's voice</button></div>`; $('#ttsall').onclick = e => readAloud(e.currentTarget); };
    });
    const parts = []; t.paras.forEach(p => { if (p.k === 'h' && n > 1) parts.push([]); else { if (!parts.length) parts.push([]); if (p.k !== 'h') parts[parts.length - 1].push(...p.s.map(x => x[0])); } });
    async function readAloud(b) {
      if (b.dataset.on) { delete b.dataset.on; TTS.stop(); b.textContent = 'Use the app\'s voice'; return; }
      b.dataset.on = 1; b.textContent = 'Stop'; au.forEach(x => x.pause());
      for (let i = 0; i < parts.length; i++) { for (const jp of parts[i]) { if (!b.dataset.on || !document.body.contains(b)) return; if (await TTS.speak(plain(jp)) === false) { toast('No voice could play here.'); delete b.dataset.on; b.textContent = 'Use the app\'s voice'; return; } } mark(Math.min(i, n - 1)); }
      delete b.dataset.on; b.textContent = 'Use the app\'s voice';
    }
    app.onLeave(() => au.forEach(x => x.pause()));
    const bd = $('#bkdone'); if (bd) bd.onclick = () => { LS.set('quiz.mediatest.' + m.id, 1); go(); };
    if (ok) { const lines = t.paras.filter(p => p.k !== 'h').flatMap(p => p.s.map(x => x[0])); $('.book').onclick = e => { const sp = e.target.closest('.sent'), w = e.target.closest('.w'); if (w) showLookup(w, lines[+sp.dataset.i]); }; }
  }

  // Outside the app: tick what you did and write about it. Goals ask for Japanese.
  const jpLen = s => (s.match(/[ぁ-んァ-ヶ一-龯々ー]/g) || []).length;
  function report(m) {
    const r = res(m.id), rep = r.rep, song = m.kind === 'Song', min = m.goal ? 60 : 0, d = LS.get('mediadraft.' + m.id, {});
    main.innerHTML = `${head(m)}${early(m)}
      ${rep ? `<section class="mrep"><h2>What you wrote</h2><p class="small mute"><span>Done ${day(rep.at)}</span></p><h3 data-raw>${esc(rep.title)}</h3><p data-raw style="white-space:pre-line">${esc(rep.say)}</p>${rep.line ? `<p class="jp" data-raw lang="ja">「${esc(rep.line)}」</p>` : ''}</section><h2>Do another one</h2>` : ''}
      <form id="mrf" class="mrf"><p class="small mute">${m.goal ? 'This one happens outside the app, so the proof is yours to give. Be honest with yourself.' : 'Watch, read or listen to it outside the app, then come back and fill this in.'}</p>
        <label class="fl"><span>${m.goal ? (song ? 'Which song?' : m.kind === 'Show' ? 'Which show and episode?' : 'Which book?') : 'What exactly?'}</span><input class="tok" name="title" value="${esc(d.title || '')}" autocomplete="off" required></label>
        <fieldset>${need(m).map(x => `<label class="row small ck"><input type="checkbox" required><span class="sp">${x}</span></label>`).join('')}</fieldset>
        <label class="fl"><span>${song ? 'What is the song about?' : /News/.test(m.kind) ? 'What was it about?' : 'What happened?'}${m.goal ? ' Write it in Japanese.' : ' Japanese or English, your choice.'}</span><textarea class="tok" name="say" rows="6" ${m.goal ? 'lang="ja"' : ''} required>${esc(d.say || '')}</textarea></label>
        ${m.goal ? `<p class="small mute" id="mrn">Japanese characters: ${jpLen(d.say || '')} of ${min}</p>` : ''}
        <label class="fl"><span>${song ? 'A line you caught by ear' : 'A line you liked or remember (optional)'}</span><input class="tok" name="line" lang="ja" value="${esc(d.line || '')}" autocomplete="off"${song ? ' required' : ''}></label>
        <button class="btn pri">${m.goal ? 'I reached this goal' : 'Mark as finished'}</button></form>`;
    const f = $('#mrf'), val = () => ({ title: f.title.value.trim(), say: f.say.value.trim(), line: f.line.value.trim() });
    f.oninput = () => { LS.set('mediadraft.' + m.id, val()); const c = $('#mrn'); if (c) c.textContent = `Japanese characters: ${jpLen(f.say.value)} of ${min}`; };
    f.onsubmit = e => {
      e.preventDefault(); const v = val();
      if (!v.title || (m.goal ? jpLen(v.say) < min : v.say.length < 20)) { toast(m.goal ? `Write a little more in Japanese: at least ${min} characters.` : 'Write a sentence or two about it first.'); f.say.focus(); return; }
      put(m.id, { passed: r.passed || Date.now(), rep: { ...v, at: Date.now() } }); LS.del('mediadraft.' + m.id); markStudied(); bump('media'); go();
      toast(m.goal ? 'Goal reached. おめでとうございます！' : 'Finished. One more piece of real Japanese.');
    };
  }

  routes.media = id => {
    const pre = /^words-/.test(id || '') && LIST.find(x => x.text && 'words-' + x.id === id); if (pre) return words(pre);
    const m = LIST.find(x => x.id === id); if (!m) return hub();
    if (!m.text) return report(m);
    if (window.MEDIA_TEXTS && window.MEDIA_TEXTS.ready) return (m.audio ? listener : reader)(m, window.MEDIA_TEXTS.t[m.text]);
    const here = location.hash; main.innerHTML = `${head(m)}<p class="mute">Loading…</p>`;
    texts().then(() => { if (location.hash === here) go(); }).catch(() => { if (location.hash === here) main.innerHTML = `${head(m)}<div class="notice"><span class="sp">This text couldn't load. Check your connection and try again.</span></div>`; });
  };
  return { LIST, Q, status, passed, next, task, mins, words: MW.w };
};
