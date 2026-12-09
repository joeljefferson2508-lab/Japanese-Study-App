// Japanese interface. When Settings › Language is 日本語, every piece of interface text that app.js renders
// is swapped for its Japanese version as it appears on screen. Lesson content (explanations, example
// translations) and WaniKani item data are left as they are.
(function () {
  var EXACT = {
    // navigation
    'Home': 'ホーム', 'Search': '検索', 'Grammar': '文法', 'Reading': '読解', 'Listening': '聴解', 'Settings': '設定',
    // dashboard
    "WaniKani isn't connected, so lessons, reviews and kanji search are off.": 'WaniKaniが未接続のため、レッスン・復習・漢字検索は使えません。',
    'Connect in Settings': '設定で接続する',
    'Downloading your WaniKani data for the first time…': 'WaniKaniのデータを初めてダウンロードしています…',
    'Lessons': 'レッスン', 'Reviews': '復習', 'All caught up': 'すべて完了', 'Ready now': '今すぐできます',
    'Next in under an hour': '1時間以内に次の復習', 'None in the next day': '24時間以内はありません',
    'Coming up': '今後の復習', 'now': '今', 'Ready to level up': 'レベルアップできます',
    'Appr.': '見習', 'Guru': '達人', 'Master': '主人', 'Enl.': '悟り', 'Burned': '焼却',
    'Apprentice': '見習', 'Enlightened': '悟り', 'Locked': 'ロック中', 'In lessons': 'レッスン待ち', 'Waiting in lessons': 'レッスン待ち',
    'Start a streak today': '今日から連続記録を始めよう',
    'Search kanji, vocabulary, radicals and grammar': '漢字・単語・部首・文法を検索',
    'Practice': '練習', 'All units': '全ユニット', 'Every lesson finished': '全レッスン完了',
    'Continue': '続ける', 'Start lesson 1': 'レッスン1を始める',
    'Mixed practice': '総合練習', 'Unlocks after lesson 1': 'レッスン1の後に解放されます',
    'Hear it, pick the meaning': '聞いて意味を選ぶ', 'Extra study': '追加学習',
    'Drill Apprentice items, no SRS change': '見習アイテムを練習(SRSは変わりません)',
    'Sync now': '今すぐ同期',
    // search and items
    '漢字, かな, romaji or English': '漢字・かな・ローマ字・英語', 'Filter': '絞り込み',
    'All': 'すべて', 'Radicals': '部首', 'Kanji': '漢字', 'Vocabulary': '単語', 'Radical': '部首',
    'Connect WaniKani in Settings to search radicals, kanji and vocabulary. Grammar search works now.': '部首・漢字・単語を検索するには、設定でWaniKaniを接続してください。文法の検索は今すぐ使えます。',
    'Try 人, ひと, hito, person or "te-form".': '例：人、ひと、hito、person、te-form',
    "This item isn't available. Connect WaniKani in Settings and sync.": 'このアイテムは表示できません。設定でWaniKaniを接続して同期してください。',
    'Used in': '使われている単語', 'Meaning': '意味', 'Made of': '構成要素', 'Meaning mnemonic': '意味の覚え方',
    'Reading mnemonic': '読みの覚え方', 'Example sentences': '例文', 'Play recording': '録音を再生', 'Listen': '聞く',
    // grammar
    "Covers Tae Kim's Guide to Learning Japanese in order, with the core ideas Cure Dolly teaches built into every lesson. Examples, readings and practice only use grammar from lessons you've already covered, so each lesson builds on the last.": 'Tae Kimの日本語文法ガイドを順番に学び、Cure Dollyの核心的な考え方を各レッスンに取り入れています。例文・読解・練習は学習済みの文法だけを使うので、レッスンごとに積み上がっていきます。',
    'Unit 1: Foundations': 'ユニット1：基礎', 'Unit 2: Essential grammar': 'ユニット2：必須文法',
    'Unit 3: Special expressions': 'ユニット3：特別な表現', 'Unit 4: Advanced and native reading': 'ユニット4：上級とネイティブの文章',
    'Sentence core, particles, adjectives, verbs, tense, clauses': '文の核、助詞、形容詞、動詞、時制、節',
    'Polite speech, questions, the て-form, potential, conditionals, giving and receiving': '丁寧語、疑問文、て形、可能形、条件形、授受表現',
    'Causative and receptive, keigo, こと/もの/わけ, hearsay and comparisons': '使役と受身、敬語、こと／もの／わけ、伝聞と比較',
    'Formal style, advanced patterns, 気 expressions, deeper particles, and native text': '書き言葉、上級文型、気の表現、助詞の深掘り、ネイティブの文章',
    "Earlier lessons aren't marked done yet. You can still study this one; its examples use their grammar.": '前のレッスンがまだ完了になっていません。このレッスンも学べますが、例文は前のレッスンの文法を使います。',
    'Core idea': '核心', "Tae Kim's chapter": 'Tae Kimの解説', 'Related Cure Dolly videos': 'Cure Dollyの関連動画',
    'Key points': 'ポイント', 'Examples': '例文',
    'Tap a sentence to show its furigana, tap the English to reveal it, and press the speaker to hear it.': '文をタップするとふりがな、英語をタップすると訳が出ます。スピーカーで音声を再生できます。',
    'Play the whole passage': '全文を再生', 'Lesson quiz': 'レッスンクイズ',
    'Grammar, reading, listening and writing. Score 75% to finish the lesson.': '文法・読解・聴解・作文。75%以上でレッスン完了です。',
    'Passed. This lesson is now part of your practice pool.': '合格！このレッスンが練習に加わりました。',
    'Aim for 75% to finish the lesson.': 'レッスン完了には75%以上が必要です。',
    'Try again': 'もう一度', 'Done ✓': '完了 ✓', 'Mark lesson done': '完了にする', 'Mark done anyway': 'それでも完了にする', 'Next lesson': '次のレッスン',
    'Lesson done. Its sentences now show up in practice, reading and listening.': 'レッスン完了！例文が練習・読解・聴解に出るようになりました。',
    // quizzes
    'What does this mean?': 'これはどういう意味？', 'Write this in Japanese:': '日本語で書いてください：',
    '日本語で (romaji turns into kana)': '日本語で(ローマ字はかなになります)',
    'Kanji or kana are both fine. You can leave out 私は.': '漢字でもかなでもOK。「私は」は省略できます。',
    'Check': '確認', 'Submit': '送信', 'Correct.': '正解！', 'Not quite.': '惜しい！', 'Model answer': '模範解答', 'Next': '次へ',
    'Checking your answer…': '答えを確認しています…', 'It works, but a native speaker would more likely say:': '通じますが、ネイティブならこう言うことが多いです：',
    'Your answer may still be fine. Add a Claude API key in Settings to have any phrasing checked.': 'この答えでも正しいかもしれません。設定でClaude APIキーを追加すると、どんな言い方でもチェックできます。',
    'I was right': '合っていた', 'Mark as right': '正解にする', 'Retry now': '今やり直す', 'Retry later': '後でやり直す', 'Start over': '最初から', 'Play': '再生', 'Slower': 'ゆっくり', 'What did you hear?': '何と言いましたか？',
    'Your answer': '答え', 'Answer': '答え',
    // practice, reading, listening
    'Finish your first grammar lesson to unlock practice.': '最初の文法レッスンを終えると練習が解放されます。',
    'Another round': 'もう一回', 'Back to lessons': 'レッスン一覧へ',
    "Passages unlock as you finish lessons. Each one only uses grammar you've already covered.": 'レッスンを終えるごとに文章が解放されます。どれも学習済みの文法だけを使っています。',
    'Finish lesson 1 to unlock your first passage.': 'レッスン1を終えると最初の文章が解放されます。',
    'From your WaniKani vocabulary': 'WaniKaniの単語から', 'Read 10 sentences': '10文を読む',
    "Connect WaniKani in Settings to read sentences built around the vocabulary you've learned.": '設定でWaniKaniを接続すると、覚えた単語を使った例文が読めます。',
    'WaniKani sentences': 'WaniKaniの例文',
    'Each sentence comes from a vocabulary word you know. The word is shown on the right.': 'どの文も覚えた単語の例文です。単語は右に表示されます。',
    '10 more': 'さらに10文', 'Play all': '全部再生', 'Tap a line for furigana, tap the English to reveal it.': '行をタップするとふりがな、英語をタップすると訳が出ます。',
    'Press play, listen, then pick what it means. The Japanese appears after you answer.': '再生して聞き、意味を選んでください。答えると日本語が表示されます。',
    'This browser has no speech support.': 'このブラウザは音声読み上げに対応していません。',
    'Mix in sentences from my WaniKani vocabulary': 'WaniKaniの単語の例文も混ぜる',
    'Finish lesson 1 to unlock listening practice.': 'レッスン1を終えると聴解練習が解放されます。',
    'understood by ear.': '聞き取れました。',
    // WaniKani sessions
    'Quit': 'やめる', 'Wrap up': 'まとめに入る', 'Wrapping up': 'まとめ中', 'Undo (typo)': '取り消す(打ち間違い)', 'Item info': '詳細',
    "That's a valid reading, but we want the other one.": '正しい読みですが、もう一つの読みを答えてください。',
    'We want the meaning, not the reading.': '読みではなく、意味を答えてください。',
    'We want the reading, not the meaning.': '意味ではなく、読みを答えてください。',
    "That's the kanji reading. We want the vocabulary reading.": 'それは漢字の読みです。単語の読みを答えてください。',
    "That's a vocabulary reading. We want the kanji reading.": 'それは単語の読みです。漢字の読みを答えてください。',
    'Use kana for readings.': '読みはかなで答えてください。', 'Close enough. Check the spelling.': 'ほぼ正解。つづりを確認してください。',
    'Reviews done': '復習完了', 'Extra study done': '追加学習完了', 'Lessons learned': 'レッスン完了',
    'Back to dashboard': 'ホームに戻る', 'Dashboard': 'ホーム', 'No reviews right now': '今は復習がありません', 'No lessons available': 'レッスンはありません',
    'Connect WaniKani in': '先に', 'first.': 'でWaniKaniを接続してください。', 'No apprentice items to practice yet.': '練習できる見習アイテムはまだありません。',
    'Practice up to 20 of your Apprentice items. Nothing is sent to WaniKani, so your SRS schedule is untouched.': '見習アイテムを最大20個練習します。WaniKaniには送信しないので、SRSの予定は変わりません。',
    'Start': '開始', 'Back': '戻る', 'Start quiz': 'クイズを始める',
    // settings
    'Display': '表示', 'Mode': 'モード', 'Theme': 'テーマ', 'Auto': '自動', 'Light': 'ライト', 'Dark': 'ダーク',
    'Text size': '文字サイズ', 'Standard': '標準', 'Large': '大', 'Larger': '特大', 'Contrast': 'コントラスト', 'High': '高',
    'Motion': '動き', 'Reduce': '減らす', 'Auto follows your device settings.': '「自動」は端末の設定に合わせます。',
    'Sync across devices': '端末間の同期', 'Link for your other devices': '他の端末用リンク', 'Copy': 'コピー', 'Stop on this device': 'この端末で停止',
    'First device: set up sync': '最初の端末：同期を設定', 'Another device: join': '別の端末：参加', 'Turn on sync': '同期をオンにする', 'Join': '参加',
    'Setting up…': '設定中…', 'Joining…': '参加中…', 'Syncing…': '同期中…', 'Synced': '同期済み', 'Sync is on.': '同期がオンになりました。', 'This device is synced.': 'この端末は同期されました。', 'Link copied.': 'リンクをコピーしました。',
    'Wrong passphrase.': 'パスフレーズが違います。', 'No sync data found for that code.': 'そのコードの同期データが見つかりません。', 'Use a passphrase of at least 8 characters.': 'パスフレーズは8文字以上にしてください。', "GitHub didn't accept that token.": 'GitHubがそのトークンを受け付けませんでした。',
    "Your lessons, quiz progress, settings and keys sync between your devices automatically. They're stored encrypted with your passphrase in a private GitHub Gist.": 'レッスン、クイズの進み具合、設定、キーは端末間で自動的に同期されます。パスフレーズで暗号化して、非公開のGitHub Gistに保存しています。',
    "Open it on your phone or other computer and enter your passphrase. That's all: your WaniKani, Claude and voice keys come along.": 'スマホや別のパソコンで開いて、パスフレーズを入力するだけです。WaniKani・Claude・音声のキーも一緒に移ります。',
    'Set this up once and your lessons, quiz progress, settings and keys follow you to every device. Everything is encrypted with your passphrase before it leaves this device and kept in a private GitHub Gist in your account.': '一度設定すれば、レッスン、クイズの進み具合、設定、キーがすべての端末で使えます。データはこの端末でパスフレーズにより暗号化され、あなたのアカウントの非公開GitHub Gistに保存されます。',
    'Stories': '物語',
    'All stories': 'すべての物語',
    'Lesson passages': 'レッスンの文章',
    'Play the story': '物語を再生',
    'Listen only': '聞くだけ',
    'Show the text': '文を表示',
    'Show English': '英語を表示',
    'Hide English': '英語を隠す',
    'Tap a sentence to hear it and see its English.': '文をタップすると音声と英訳が出ます。',
    'Check your understanding': '理解度チェック',
    'Mark story finished': '物語を読み終えた',
    'Finished ✓': '読了 ✓',
    'Continue the course': 'コースを続ける',
    'Speaking': 'スピーキング',
    'Read aloud': '音読',
    'Shadowing': 'シャドーイング',
    'Tap and speak': 'タップして話す',
    'Record': '録音',
    'Record again': 'もう一度録音',
    'Play mine': '自分の声を再生',
    'Play model': 'お手本を再生',
    'I said it right': '正しく言えた',
    'Not yet': 'まだ',
    'Say this out loud:': '声に出して言ってください：',
    'Repeat what you hear:': '聞こえた通りに繰り返してください：',
    "Can't talk right now: skip speaking": '今は話せない：スピーキングをとばす',
    'Speaking questions in lesson quizzes': 'レッスンのクイズにスピーキング問題を入れる',
    'Great.': 'すばらしい。',
    'Good, close enough.': 'いいですね、ほぼ正解。',
    'Mark it myself': '自分で採点する',
    'What to work on': '取り組むべきこと',
    'Skills': 'スキル',
    'Grammar below 75%': '正答率75%未満の文法',
    'WaniKani leeches': 'WaniKaniの苦手アイテム',
    'Work on next': '次に取り組むこと',
    'Next up': '次はこれ',
    'Media checkpoints': 'メディアのチェックポイント',
    'Next media checkpoint': '次のメディアのチェックポイント',
    'Practice listening': 'リスニングを練習',
    'Practice speaking': 'スピーキングを練習',
    'Practice reading': 'リーディングを練習',
    'Practice writing': 'ライティングを練習',
    'Practice grammar': '文法を練習',
    'Practice weak grammar': '苦手な文法を練習',
    'Drill leeches': '苦手アイテムを練習',
    'Do reviews': '復習する',
    'Read it': '読む',
    'Weak grammar': '苦手な文法',
    'Leech drill': '苦手アイテムの練習',
    'Writing': 'ライティング',
    'Say it out loud and get it checked': '声に出して確認してもらう',
    'Your weak spots, and what to do next': '苦手なところと次にやること',
    'When you can read and watch real Japanese': '本物の日本語が読める・見られる時期',
    'Grammar in this story:': 'この物語の文法：',
    'Questions about the story, plus a couple of lines to catch by ear.': '物語についての質問と、耳で聞き取る文がいくつかあります。',
    'no data yet': 'データなし',
    'Built from your answers in quizzes and practice, and your WaniKani accuracy. It gets sharper the more you study.': 'クイズや練習の答えとWaniKaniの正答率から作っています。勉強するほど正確になります。',
    "When real Japanese should start to feel comfortable, based on the grammar you've finished and your WaniKani level. These are estimates: you'll still look up some words, and that's normal. Trying something a little early is a great way to learn.": '終えた文法とWaniKaniのレベルから、本物の日本語が楽しめるようになる時期の目安です。あくまで目安なので、知らない単語を調べるのは普通のことです。少し早めに挑戦するのも良い勉強になります。',
    'Connect WaniKani in Settings so kanji level counts too.': '設定でWaniKaniを接続すると、漢字のレベルも反映されます。',
    'Language': '言語', 'Interface language': '表示言語', 'Fonts': 'フォント', 'Interface font': 'UIフォント', 'Japanese font': '日本語フォント',
    'Lesson explanations and English translations stay in English so you can still follow them.': 'レッスンの説明と英訳は、理解しやすいよう英語のままです。',
    'Notebook': 'ノート', 'Sakura': '桜', 'Matcha': '抹茶', 'Ocean': '海', 'Hojicha': 'ほうじ茶', 'Wisteria': '藤', 'Sumi ink': '墨',
    'Disconnect': '接続を解除', 'Connect': '接続',
    'Paste your WaniKani API token': 'WaniKaniのAPIトークンを貼り付け',
    'The token stays on this device and is only sent to WaniKani.': 'トークンはこの端末にだけ保存され、WaniKaniにだけ送信されます。',
    'Writing answers (optional AI check)': '作文の採点(AIチェック・任意)',
    'Key saved on this device.': 'キーはこの端末に保存されています。', 'Remove key': 'キーを削除', 'Save': '保存',
    'The key stays on this device and is only sent to api.anthropic.com.': 'キーはこの端末にだけ保存され、api.anthropic.comにだけ送信されます。',
    'Furigana': 'ふりがな', 'Show furigana': 'ふりがなの表示',
    "Only on kanji I haven't learned on WaniKani": 'WaniKaniで未習の漢字だけ', 'Always': '常に表示', 'Never (tap a sentence to show)': '表示しない(文をタップで表示)',
    'Count a kanji as learned from': '漢字を「習得済み」とする段階', 'Apprentice 1': '見習1',
    'Blur English until tapped': 'タップするまで英語をぼかす', 'Japanese voice': '日本語の音声', 'Device default': '端末の標準',
    'No Japanese voice found on this device. Add one in your system speech settings.': 'この端末に日本語の音声がありません。システムの読み上げ設定で追加してください。',
    'Lessons and reviews': 'レッスンと復習', 'Lesson batch size': '一度に学ぶレッスン数', 'Review order': '復習の順番',
    'Random': 'ランダム', 'Lower levels first': '低いレベルから', 'Play vocabulary audio after the reading': '読みの後に単語の音声を再生',
    'Grammar progress': '文法の進み具合', 'Reset grammar progress': '文法の進み具合をリセット', 'Tap again to confirm': 'もう一度タップで確定',
    'Credits': 'クレジット', 'Up to date.': '最新です。', 'WaniKani connected.': 'WaniKaniに接続しました。',
    'Checking your account…': 'アカウントを確認しています…',
    'WaniKani rejected the API token. Check it in Settings.': 'WaniKaniがAPIトークンを拒否しました。設定で確認してください。',
    'WaniKani is rate limiting. Try again in a minute.': 'WaniKaniのアクセス制限中です。1分後にもう一度お試しください。',
    'Speech is not available in this browser.': 'このブラウザでは音声読み上げが使えません。',
    "No Japanese voice found. Add one in your device's speech settings.": '日本語の音声が見つかりません。端末の読み上げ設定で追加してください。',
    'New words': '新しい言葉', 'Quick drill': 'クイック練習',
    "These use kanji you haven't started on WaniKani yet. Have a quick look before the examples. In sentences they're underlined; tap one to see its meaning. Once you finish this lesson (or get one right in the drill), it counts as known everywhere in the app.": 'WaniKaniでまだ始めていない漢字を使った言葉です。例文の前にさっと確認しましょう。文中では下線が引かれていて、タップすると意味が出ます。このレッスンを終えるか、練習で正解すると、アプリ全体で「習得済み」として扱われます。',
    "Tap a sentence to show its furigana, tap the English to reveal it, and press the speaker to hear it. Sentences that use only kanji you know on WaniKani come first.": '文をタップするとふりがな、英語をタップすると訳が出ます。スピーカーで音声を再生できます。WaniKaniで知っている漢字だけの文が先に並びます。',
    'Voice source': '音声の種類', 'Auto (online voice on iPhone and iPad)': '自動(iPhone・iPadではオンライン音声)',
    'Online voice (plays with the ringer off)': 'オンライン音声(マナーモードでも再生)', 'Device voice (works offline)': '端末の音声(オフラインで使用可)',
    "The online voice sends only the sentence being read to Google's text-to-speech. Without a connection the device voice is used.": 'オンライン音声は、読み上げる文だけをGoogleの音声合成に送信します。接続がないときは端末の音声を使います。',
    'No sound? Try Settings › Listening › Voice source › Online voice, which plays even with the ringer off.': '音が出ない場合は、設定 › 聴解 › 音声の種類 › オンライン音声 をお試しください。マナーモードでも再生されます。',
    'Your WaniKani sentences': 'WaniKaniの単語で作った例文',
    "Written for you from kanji and words you've started on WaniKani, using only grammar up to this lesson. They're also used in this lesson's quiz.": 'WaniKaniで始めた漢字と単語、このレッスンまでの文法だけを使って作った例文です。このレッスンのクイズにも使われます。',
    "Get 10 new sentences for this lesson, written by Claude from the kanji and vocabulary you've started on WaniKani. Takes about half a minute and costs a few cents.": 'WaniKaniで始めた漢字と単語を使って、Claudeがこのレッスン用の例文を10個作ります。30秒ほどかかり、数セントの費用がかかります。',
    'Write sentences for me': '例文を作る', 'Write a new set': '新しく作り直す', 'Writing sentences…': '例文を作成中…',
    'Add a Claude API key in': '', 'to get sentences written from your own WaniKani words.': 'でClaude APIキーを追加すると、自分のWaniKaniの単語で例文を作れます。',
    'Tap the speaker or Play to hear it.': 'スピーカーか再生をタップすると聞けます。',
    "The online voice didn't load, so the phone's own voice is used (it's muted when the ringer is off).": 'オンライン音声を読み込めなかったため、端末の音声を使います(マナーモードでは消音になります)。',
    'Natural voice (Google Cloud key)': '自然な音声(Google Cloudのキー)', 'Natural voice': '自然な音声', 'Natural voice is on.': '自然な音声がオンになりました。',
    'Woman (Neural2 B)': '女性(Neural2 B)', 'Man (Neural2 C)': '男性(Neural2 C)', 'Man, deeper (Neural2 D)': '男性・低め(Neural2 D)', 'Woman, soft (WaveNet A)': '女性・やわらかい(WaveNet A)',
    "That isn't a Claude API key. Make one at platform.claude.com › API keys; it starts with sk-ant-api.": 'Claude APIキーではありません。platform.claude.com › API keys で作成してください(sk-ant-api で始まります)。',
    'Sections': 'セクション', 'Loading…': '読み込み中…'
  };
  var RX = [
    [/^Longer stories to read and listen to\. Each one unlocks when you finish the lessons it needs, and uses only grammar you've learned by then\. (\d+) of (\d+) unlocked\.$/, '読んで聞ける長めの物語です。必要なレッスンを終えると解放され、それまでに習った文法だけを使っています。$2話中$1話が解放済み。'],
    [/^Unlocks after lesson (\d+): (.+)\. (\d+) lessons? to go\.$/, 'レッスン$1「$2」の後に解放。あと$3レッスン。'],
    [/^Reach WaniKani level (\d+)$/, 'WaniKaniレベル$1に到達'], [/^(\d+) more WaniKani levels? \(level (\d+)\)$/, 'WaniKaniをあと$1レベル(レベル$2)'],
    [/^Finish (\d+) more lessons? \(through (.+)\)$/, 'あと$1レッスン(「$2」まで)'], [/^Finish (\d+) more lessons? \(through (.+)\) and (.+)$/, 'あと$1レッスン(「$2」まで)、$3'],
    [/^Next lesson: (.+)$/, '次のレッスン：$1'], [/^Unread story: (.+)$/, '未読の物語：$1'], [/^(.+) is your weakest skill$/, '一番苦手なスキル：$1'], [/^Grammar to review: (.+)$/, '復習したい文法：$1'], [/^(\d+) WaniKani leeches$/, 'WaniKaniの苦手アイテム$1個'], [/^(\d+) reviews waiting$/, '復習が$1件たまっています'],
    [/^(\d+) of (\d+) unlocked$/, '$2話中$1話が解放済み'], [/^(\d+) ready for you now$/, '$1件が今すぐ楽しめます'], [/^(\d+)% match$/, '一致率$1%'], [/^Heard: (.*)$/, '聞き取り：$1'],
    [/^Next story unlocks in (\d+) lessons\.$/, '次の物語はあと$1レッスンで解放されます。'], [/^Lesson done\. New story unlocked: (.+)!$/, 'レッスン完了。新しい物語が解放されました：$1！'],
    [/^Synced (.+)$/, '$1に同期'], [/^Last synced (.+)$/, '最終同期 $1'], [/^Sync failed: (.+)$/, '同期に失敗：$1'],
    [/^Next batch: (\d+)$/, '次は$1個'],
    [/^Next in (\d+) h$/, 'あと$1時間'],
    [/^(\d+) in 24 h$/, '24時間で$1件'],
    [/^Level (\d+|\?)$/, 'レベル$1'],
    [/^(\d+) \/ (\d+) kanji$/, '漢字 $1 / $2'],
    [/^(\d+) more kanji to level up$/, 'レベルアップまで漢字あと$1個'],
    [/^WaniKani level (\d+)$/, 'WaniKani レベル$1'],
    [/^(\d+)-day streak$/, '$1日連続'],
    [/^(\d+) \/ (\d+) grammar lessons$/, '文法レッスン $1 / $2'],
    [/^(\d+)% of the course finished$/, 'コースの$1%を完了'],
    [/^15 questions from (\d+) lessons$/, '$1レッスンから15問'],
    [/^(\d+) passages \+ WaniKani sentences$/, '$1本の文章 + WaniKaniの例文'],
    [/^(\d+) passages$/, '$1本の文章'],
    [/^WaniKani synced at (.+)$/, 'WaniKani 同期：$1'],
    [/^WaniKani \((\d+) of (\d+)\)$/, 'WaniKani($2件中$1件)'],
    [/^WaniKani \((\d+)\)$/, 'WaniKani($1件)'],
    [/^Nothing found for “(.*)”\.$/, '「$1」は見つかりませんでした。'],
    [/^Apprentice (\d)$/, '見習$1'], [/^Guru (\d)$/, '達人$1'],
    [/^Next review (.+)$/, '次の復習：$1'],
    [/^(.+) · (\d+) of (\d+) done$/, function (m, a, d, n) { return tr(a) + ' · ' + n + '課中' + d + '課完了'; }],
    [/^(\d+) ex\.$/, '例文$1'],
    [/^Mixed practice \((\d+) lessons\)$/, '総合練習($1レッスン)'],
    [/^· Lesson (\d+) of (\d+)$/, '· レッスン $1 / $2'],
    [/^Reading: (.+)$/, '読解：$1'],
    [/^Question (\d+) of (\d+)(?: · (\w+))?$/, function (m, a, b, k) { return '第' + a + '問 / ' + b + (k ? ' · ' + tr(k) : ''); }],
    [/^(\d+) correct$/, '$1問正解'],
    [/^AI check failed: (.*)$/, 'AIチェックに失敗しました：$1'],
    [/^15 questions drawn from all (\d+) lessons you've finished\. Ones you miss come back more often\.$/, '完了した$1レッスンから15問出題します。間違えた問題ほどよく出ます。'],
    [/^After: (.+)$/, '$1 の後'],
    [/^(\d+) lines$/, '$1行'],
    [/^Natural voice: (.*)$/, '自然な音声：$1'],
    [/^Could not write sentences: (.*)$/, '例文を作れませんでした：$1'],
    [/^new words\.$/, '個の新しい言葉を正解。'],
    [/^(\d+) example sentences from words you've reached (\w+) on\. Only sentences that use grammar you've finished are shown, so more unlock as you complete lessons\.$/, function (m, n, st) { return tr(st) + '以上の単語の例文が' + n + '件あります。終えた文法だけを使った文を表示するので、レッスンを進めるほど増えます。'; }],
    [/^(\d+) \/ (\d+) done · (\d+)%$/, '$1 / $2 完了 · $3%'],
    [/^(Radical|Kanji|Vocabulary) (meaning|reading)$/, function (m, t, k) { return tr(t) + 'の' + (k === 'meaning' ? '意味' : '読み'); }],
    [/^Wrapped up\. The other item is still waiting for next time\.$/, 'まとめ完了。残りの1個は次回に回ります。'],
    [/^Wrapping up · (\d+) left$/, 'まとめ中 · 残り$1'],
    [/^Wrapping up: (\d+) items? left$/, 'まとめ中：残り$1個'],
    [/^Wrapped up\. The other (\d+) are still waiting for next time\.$/, 'まとめ完了。残りの$1個は次回に回ります。'],
    [/^(\d+) items?, (\d+)% of answers correct\.$/, '$1個、正答率$2%'],
    [/^(\d+) lessons marked done\.$/, '$1レッスン完了済み。'],
    [/^Connected as (.+), level (\d+)\.$/, '$1 として接続中(レベル$2)。'],
    [/^Connected\.$/, '接続中。'],
    [/^Downloading subjects (\d+) \/ (\d+)$/, 'アイテムをダウンロード中 $1 / $2'],
    [/^Downloading your progress (\d+) \/ (\d+)$/, '進み具合をダウンロード中 $1 / $2'],
    [/^WaniKani error: (.+)$/, 'WaniKaniのエラー：$1'],
    [/^Speed:$/, '速さ：'],
    [/^Test: (.+)$/, 'テスト：$1']
  ];
  // Text inside these stays as written: Japanese sentences, English translations, lesson explanations, WaniKani data.
  var SKIP = '.en,.jp,.ch,.mn,.pts,.core p,.res b,.item,.info p,.opt,.t,script,style,textarea,[data-raw]';
  function tr(s) {
    if (Object.prototype.hasOwnProperty.call(EXACT, s)) return EXACT[s];
    for (var i = 0; i < RX.length; i++) if (RX[i][0].test(s)) return s.replace(RX[i][0], RX[i][1]);
    return null;
  }
  function on() { return document.documentElement.lang === 'ja'; }
  function textNode(n) {
    var raw = n.nodeValue; if (!raw || !/[A-Za-z]/.test(raw)) return;
    var p = n.parentElement; if (!p || p.closest(SKIP)) return;
    var key = raw.trim().replace(/\s+/g, ' '); if (!key) return;
    var t = tr(key); if (t == null) return;
    // keep a space beside Latin text and symbols; Japanese needs none
    var lead = /^\s/.test(raw) && !/^[぀-ヿ一-龯（「]/.test(t), trail = /\s$/.test(raw) && !/[぀-ヿ一-龯）」。！？]$/.test(t);
    n.nodeValue = (lead ? ' ' : '') + t + (trail ? ' ' : '');
  }
  function attrs(el) {
    ['placeholder', 'aria-label', 'title'].forEach(function (a) {
      var v = el.getAttribute(a); if (!v || !/[A-Za-z]/.test(v)) return;
      var t = tr(v.trim()); if (t != null) el.setAttribute(a, t);
    });
  }
  function walk(root) {
    if (!on() || !root) return;
    if (root.nodeType === 3) { textNode(root); return; }
    if (root.nodeType !== 1) return;
    if (root.closest && root.closest(SKIP)) return;
    attrs(root);
    root.querySelectorAll('[placeholder],[aria-label],[title]').forEach(attrs);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(textNode);
  }
  var busy = false;
  var mo = new MutationObserver(function (muts) {
    if (busy || !on()) return; busy = true;
    try { muts.forEach(function (m) { if (m.type === 'characterData') textNode(m.target); else m.addedNodes.forEach(walk); }); }
    finally { busy = false; }
  });
  function start() {
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    walk(document.body);
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  window.I18N = { tr: tr, refresh: function () { walk(document.body); } };
})();
