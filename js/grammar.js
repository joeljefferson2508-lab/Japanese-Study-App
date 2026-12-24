// Grammar checker: finds which taught grammar a Japanese sentence uses, so the app only shows sentences whose
// grammar the learner has already covered. Pattern matching on the surface text; it errs on the side of flagging
// (a sentence it is unsure about is held back until later). Each rule names the lesson that teaches it.
(function () {
  const RULES = [
    // [lesson id, label, pattern]
    ['polite-form', 'polite です/ます', /です|ます|ませ|まし(?=た|ょう)/],
    ['negative-verbs', 'negative verbs', /(?:[かがさたなばまらわえけげせねべめれていきぎしちにびみり]|こ)な(?:い|か|く)(?!いだ)/],
    ['past-tense', 'past tense', /(?:^|[^だか])った(?=[。、！？!?よねのけかなっ」』ー\s]|$)|[いしきぎちにびみりえけげせねべめれてんでう]た(?=[。、！？!?よねのけかなっ」』ー\s]|$)|[っん]だ(?=[。、！？!?よねのけかっ」』\s]|$)/],
    ['te-form', 'て-form', /[っいしきぎちにびみりえけげせねべめれ]て(?!ん|ぃ|る|い[るたま])|[っいしきぎちにびみりえけげせねべめれ]て(?=い[るたま])|[んい]で(?=[^すしは]|$)(?!ん)/],
    ['te-iru', 'ている / てしまう', /[てで]い(?:る|た|ま)|(?<![育建])[てで]る(?=[。、！？!?よねのかけ」]|$)|[てで]しま|ちゃ[うっ]|じゃ[うっ]/],
    ['potential', 'potential form', /でき[るなたまて]|られ[るなたまてず]/],
    ['naru-suru', 'なる / ことにする / ようになる', /ように(?:な|す)|ことに(?:な|す|し)|ことがあ/],
    ['conditionals', 'conditionals (ば, たら, なら)', /[えけげせてねべめれ]ば(?!かり|ん)|[っいしきぎちにびみりえけげせねべめれ]たら|[んい]だら|かったら|なら(?!ない|な[くか])/],
    ['must-may', 'must / may', /なければ(?:なら|いけ|だめ)|なくては|なきゃ|なくちゃ|[てで]もいい|[てで]はいけ|ちゃだめ|ちゃいけ|ないと(?:いけ|だめ)|[てで]もかまわ/],
    ['desire-volitional', 'たい / ほしい / volitional', /たが[っるらり]|[いきぎしちにびみりえけげせねべめれ]た(?:い|く|かっ)(?!へん|せつ)|ほしい|欲しい|ましょう|[おこそとのぼもろごよ]う(?=[。、！？!?か]|と[思おす])|よう(?=[。、！？!?か]|と[思おす])/],
    ['quoting', 'quoting (と言う, と思う)', /と(?:言|いう|いっ|いわ|思|おも|聞|きい|きく)|って言/],
    ['to-iu', 'という', /という|っていう/],
    ['trying', 'てみる / ようとする', /[てで]み(?:る|た|て|ま|よ)|ようとし/],
    ['giving-receiving', 'giving and receiving', /あげ[るたてまよ]|くれ[るたてまな]|もら[うっいわえお]|くださ(?:る|っ|いま)|いただ|さしあげ/],
    ['requests-commands', 'requests and commands', /ください(?!ま)|下さい|なさい|ちょうだい|ないで(?=[。、！？!?ね]|$)/],
    ['casual-speech', 'casual contractions', /じゃん|っけ|とく(?=[。、！？!?よね]|$)|っていうか/],
    ['receptive', 'receptive (passive)', /[あかがさたなばまわ]れ[るたてなま]|され[るたてなま]/],
    ['causative', 'causative', /させ|[かがさたなばまらわ]せ(?:[てるらなまたず]|られ)/],
    ['keigo', 'keigo', /いらっしゃ|おっしゃ|召し上が|めしあが|なさ(?:る|っ|いま)|ござい|申し|もうし|参り|まいり|拝見|伺|おり(?:ます|まし)|いたし|ご存じ|お[^\s。、]{1,4}(?:になり|ください)/],
    ['koto-mono-tokoro', 'こと / もの / ところ', /ものだ|もの[。！]|ところ(?:だ|で[す。、])|[^う]ことだ/],
    ['certainty', 'かもしれない / だろう', /かもしれ|かも[。！？]|でしょ|だろう|に違いな|にちがいな/],
    ['should-expected', 'べき / はず / わけ', /べき|はず|わけ/],
    ['amounts', 'しか / ばかり / すぎる', /しか(?!っ)|ばかり|すぎ|過ぎ|ほど/],
    ['seems-hearsay', 'そう / よう / みたい / らしい', /そう(?:だ|です|な|に)|ようだ|ような|ように(?![なしす])|(?:^|[^一-龯いきぎしちにびみりえけげせねべめれてで])みたい|らしい|っぽい/],
    ['comparison', 'comparisons', /より|方が|ほうが/],
    ['easy-hard', 'やすい / にくい', /[いきぎしちにびみりえけげせねべめれ](?:やす|にく|づら)[いかくそ]/],
    ['negatives-2', 'ずに / せず', /ずに|せず|[かがさたなばまらわ]ず[、。]/],
    ['timing', 'ながら / とたん / うちに', /ながら|とたん|うちに/],
    ['mama', 'まま', /まま|っぱなし/],
    ['formal-dearu', 'である', /である|であり|であっ|であろう/],
    ['even-sae', 'さえ / すら', /さえ|すら|はおろか/],
    ['garu-signs', 'がる', /(?:しが|[怖寒嫌痛暑]が)[っるらり]|めい[てた]/],
    ['gatai-kaneru', 'がたい / かねる', /がたい|かね(?:る|ま|な)/],
    ['gachi-tsutsu', 'がち / つつ', /がち|つつ|きらいがあ/],
    ['mai-volitional', 'まい', /まい[がと。、]/],
    ['darake-mamire', 'だらけ / まみれ', /だらけ|まみれ|ずくめ/],
    ['ya-inaya', 'や否や / 次第', /や否や|や いなや|が早いか|そばから|次第/],
    ['other-advanced', 'からには / あげく', /からには|以上(?:は|、)|あげく|がてら|思いきや|ものの/]
  ];
  // Words that look like grammar but aren't (stripped before checking)
  const WORDS = /おはようございます|ありがとうございます|おめでとうございます|はじめまして|いただきます|ごちそうさま|あなた|また|ふたり|たくさん|ただ|たち|まだ|いつも|すてき|たいへん|大変|たいせつ|大切|少な|危な|おかね|でも|ために|ありがとう|おはよう|そうです(?=ね|か)|そうだね|ごちそうさま|ちょっと|ばかり(?=だ)|ずっと|^まず|「まず|まず、|うちに(?=[来く帰かえ遊あそい行])/g;
  const ORDER = (window.LESSONS || []).map(l => l.id);
  const pos = id => ORDER.indexOf(id);
  function strip(s) { return String(s).replace(/\{([^|}]+)\|[^}]+\}/g, '$1').replace(WORDS, '　'); }
  // Lessons a sentence needs: [{id, label}]
  function needs(s) { const t = strip(s); return RULES.filter(r => r[2].test(t)).map(r => ({ id: r[0], label: r[1] })); }
  // Is a sentence fine for someone who has covered the lessons in `known` (Set of ids)?
  function fits(s, known) { return needs(s).every(n => known.has(n.id)); }
  // Highest lesson index a sentence needs (-1 if none)
  function level(s) { return needs(s).reduce((m, n) => Math.max(m, pos(n.id)), -1); }
  window.Grammar = { RULES, WORDS, needs, fits, level };
})();
