// Romaji to hiragana for answer boxes (IME-style, live while typing).
(function () {
  const base = {
    a:'あ',i:'い',u:'う',e:'え',o:'お',
    ka:'か',ki:'き',ku:'く',ke:'け',ko:'こ', ga:'が',gi:'ぎ',gu:'ぐ',ge:'げ',go:'ご',
    sa:'さ',si:'し',shi:'し',su:'す',se:'せ',so:'そ', za:'ざ',zi:'じ',ji:'じ',zu:'ず',ze:'ぜ',zo:'ぞ',
    ta:'た',ti:'ち',chi:'ち',tu:'つ',tsu:'つ',te:'て',to:'と', da:'だ',di:'ぢ',du:'づ',de:'で',do:'ど',
    na:'な',ni:'に',nu:'ぬ',ne:'ね',no:'の',
    ha:'は',hi:'ひ',hu:'ふ',fu:'ふ',he:'へ',ho:'ほ', ba:'ば',bi:'び',bu:'ぶ',be:'べ',bo:'ぼ', pa:'ぱ',pi:'ぴ',pu:'ぷ',pe:'ぺ',po:'ぽ',
    ma:'ま',mi:'み',mu:'む',me:'め',mo:'も', ya:'や',yu:'ゆ',yo:'よ',
    ra:'ら',ri:'り',ru:'る',re:'れ',ro:'ろ', la:'ら',li:'り',lu:'る',le:'れ',lo:'ろ',
    wa:'わ',wi:'うぃ',we:'うぇ',wo:'を', nn:'ん', "n'":'ん', xn:'ん',
    xa:'ぁ',xi:'ぃ',xu:'ぅ',xe:'ぇ',xo:'ぉ',xya:'ゃ',xyu:'ゅ',xyo:'ょ',xtu:'っ',xtsu:'っ',ltu:'っ',
    fa:'ふぁ',fi:'ふぃ',fe:'ふぇ',fo:'ふぉ', va:'ゔぁ',vi:'ゔぃ',vu:'ゔ',ve:'ゔぇ',vo:'ゔぉ',
    she:'しぇ',je:'じぇ',che:'ちぇ',ti_:'てぃ',
    '-':'ー'
  };
  const yRows = { k:'き',g:'ぎ',s:'し',z:'じ',t:'ち',d:'ぢ',n:'に',h:'ひ',b:'び',p:'ぴ',m:'み',r:'り',l:'り',j:'じ' };
  const small = { a:'ゃ', u:'ゅ', o:'ょ' };
  for (const c in yRows) for (const v in small) base[c + 'y' + v] = yRows[c] + small[v];
  for (const v in small) { base['sh' + v] = 'し' + small[v]; base['ch' + v] = 'ち' + small[v]; base['j' + v] = 'じ' + small[v]; }
  base.cha = 'ちゃ'; base.chu = 'ちゅ'; base.cho = 'ちょ'; base.sha = 'しゃ'; base.shu = 'しゅ'; base.sho = 'しょ';
  delete base.ti_;
  const keys = Object.keys(base).sort((a, b) => b.length - a.length);
  const vowels = 'aiueo';

  // final=true also turns a trailing "n" into ん (on submit).
  function toKana(input, final) {
    let s = input.toLowerCase(), out = '';
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      // double consonant -> っ
      if (i + 1 < s.length && c === s[i + 1] && /[bcdfghjkmpqrstvwxyz]/.test(c)) { out += 'っ'; i++; continue; }
      // "nn" + vowel/y = ん + n-row (konnichiha). While typing, keep a trailing "nn" until the next key.
      if (c === 'n' && s[i + 1] === 'n') {
        if (i + 2 < s.length && (vowels.includes(s[i + 2]) || s[i + 2] === 'y')) { out += 'ん'; i++; continue; }
        if (i + 2 === s.length && !final) { out += 'nn'; i += 2; continue; }
      }
      // n before a consonant (not y / n / vowel) -> ん
      if (c === 'n' && i + 1 < s.length && !vowels.includes(s[i + 1]) && s[i + 1] !== 'y' && s[i + 1] !== 'n' && s[i + 1] !== "'") { out += 'ん'; i++; continue; }
      let hit = null;
      for (const k of keys) if (s.startsWith(k, i)) { hit = k; break; }
      if (hit) { out += base[hit]; i += hit.length; continue; }
      out += c; i++;
    }
    if (final) out = out.replace(/n$/, 'ん');
    return out;
  }
  const kataToHira = s => s.replace(/[ァ-ヶ]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0x60));
  window.Kana = { toKana, kataToHira };
})();
