// Typed-meaning checker: grades an English meaning the learner types for a Japanese word or sentence.
// Works on the device with no key. It accepts any wording that keeps the key words of one of the accepted
// meanings (with plurals, -ing forms, common synonyms and small typos allowed), and turns down answers
// that flip the meaning: a missing or extra "not", or past against present.
(function (root) {
  var CONTR = [[/\b(did|do|does|is|are|was|were|has|have|had|must|should|could|would|ca|wo)nt\b/g, "$1n't"], [/\bwon't\b/g, 'will not'], [/\bcan't\b/g, 'can not'], [/\bcannot\b/g, 'can not'], [/\bshan't\b/g, 'shall not'], [/\bain't\b/g, 'is not'],
    [/n't\b/g, ' not'], [/'re\b/g, ' are'], [/'m\b/g, ' am'], [/'ll\b/g, ' will'], [/'ve\b/g, ' have'], [/'d\b/g, ' would'], [/'s\b/g, ' s']];
  // words that carry no meaning of their own here (Japanese leaves out "I", "it", "the" and so on)
  var STOP = ('a an the i you he she it we they me him her us them my your his its our their mine yours ours theirs s is am are be been being was were ' +
    'to of do does did done will would shall should have has had that which who whom so and or then just really also too oh well um ' +
    'san kun chan sama someone somebody something one ones there here up please thing things way').split(' ');
  var STOPSET = {}; STOP.forEach(function (w) { STOPSET[w] = 1; });
  var KEEP = { this: 1, that: 0, these: 1, those: 1, here: 0, there: 0, please: 0 };
  var NEG = { not: 1, no: 1, never: 1, nothing: 1, nobody: 1, none: 1, nowhere: 1, neither: 1, nor: 1 };
  var PAST_AUX = { was: 1, were: 1, did: 1, had: 1 };
  var IRREG = ('ate went came saw said told made took gave got bought thought knew wrote read slept drank met left found felt kept ' +
    'heard sat stood ran began swam spoke broke chose drove fell forgot flew grew hid held hurt lost paid put sent sold sang taught ' +
    'understood woke wore won became brought caught fought meant spent built lent lit rode rose shot shut stole struck threw').split(' ');
  var PASTSET = {}; IRREG.forEach(function (w) { PASTSET[w] = 1; });
  // a past-tense irregular verb counts the same as its base form for matching (tense is checked separately)
  var BASE = { ate: 'eat', went: 'go', came: 'come', saw: 'see', said: 'say', told: 'tell', made: 'make', took: 'take', gave: 'give', got: 'get',
    bought: 'buy', thought: 'think', knew: 'know', wrote: 'write', slept: 'sleep', drank: 'drink', met: 'meet', left: 'leave', found: 'find',
    felt: 'feel', kept: 'keep', heard: 'hear', sat: 'sit', stood: 'stand', ran: 'run', began: 'begin', swam: 'swim', spoke: 'speak',
    broke: 'break', chose: 'choose', drove: 'drive', fell: 'fall', forgot: 'forget', flew: 'fly', grew: 'grow', hid: 'hide', held: 'hold',
    lost: 'lose', paid: 'pay', sent: 'send', sold: 'sell', sang: 'sing', taught: 'teach', understood: 'understand', woke: 'wake', wore: 'wear',
    won: 'win', became: 'become', brought: 'bring', caught: 'catch', fought: 'fight', meant: 'mean', spent: 'spend', built: 'build',
    lent: 'lend', rode: 'ride', rose: 'rise', stole: 'steal', threw: 'throw', gone: 'go', eaten: 'eat', seen: 'see', taken: 'take',
    given: 'give', written: 'write', spoken: 'speak', known: 'know', drunk: 'drink', begun: 'begin', swum: 'swim', broken: 'break',
    chosen: 'choose', driven: 'drive', fallen: 'fall', forgotten: 'forget', flown: 'fly', grown: 'grow', hidden: 'hide', stolen: 'steal',
    thrown: 'throw', woken: 'wake', worn: 'wear', ridden: 'ride', risen: 'rise', children: 'child', people: 'person', men: 'man', women: 'woman' };
  // groups of words that mean the same thing in these lessons
  var SYN = [
    ['mom', 'mother', 'mum', 'mama'], ['dad', 'father', 'papa'], ['movie', 'film'], ['big', 'large', 'huge'], ['small', 'little', 'tiny'],
    ['buy', 'purchase'], ['home', 'house'], ['friend', 'pal', 'buddy'], ['teacher', 'sensei', 'instructor'], ['kid', 'child'],
    ['begin', 'start'], ['finish', 'end'], ['talk', 'speak'], ['say', 'tell'], ['fast', 'quick'], ['quickly', 'fast', 'soon'],
    ['near', 'close', 'nearby'], ['pretty', 'beautiful', 'lovely'], ['delicious', 'tasty', 'yummy', 'good'], ['interesting', 'fun', 'fascinating'],
    ['scary', 'frightening', 'afraid', 'scared'], ['shop', 'store'], ['rain', 'raining', 'rainy'], ['test', 'exam'], ['job', 'work'],
    ['want', 'wish', 'like'], ['like', 'love', 'enjoy'], ['many', 'lot', 'lots', 'much'], ['grandma', 'grandmother'], ['grandpa', 'grandfather'],
    ['person', 'man', 'woman', 'guy', 'people'], ['cold', 'chilly'], ['hot', 'warm'], ['tired', 'exhausted'], ['happy', 'glad'],
    ['now', 'currently'], ['already', 'yet'], ['maybe', 'perhaps', 'probably', 'might', 'may'], ['must', 'have', 'need'],
    ['can', 'able'], ['meal', 'food', 'rice'], ['bath', 'shower'], ['station', 'stop'], ['early', 'soon'], ['go', 'head']
  ];
  var SYNOF = {}; SYN.forEach(function (g, gi) { g.forEach(function (w) { (SYNOF[w] = SYNOF[w] || []).push(gi); }); });

  function norm(s) {
    s = String(s || '').toLowerCase().replace(/[‘’`´]/g, "'").replace(/[“”]/g, '"');
    s = s.replace(/\([^)]*\)/g, ' ').replace(/\[[^\]]*\]/g, ' '); // "(It) is a person." – brackets are optional
    CONTR.forEach(function (c) { s = s.replace(c[0], c[1]); });
    s = s.replace(/\b(\d+)(st|nd|rd|th)\b/g, '$1').replace(/-/g, ' ').replace(/[^a-z0-9' ]/g, ' ').replace(/'/g, '');
    return s.replace(/\s+/g, ' ').trim();
  }
  function stem(w) {
    if (BASE[w]) return BASE[w];
    if (w.length > 5 && /ies$/.test(w)) return w.slice(0, -3) + 'y';
    if (w.length > 4 && /(ches|shes|xes|sses)$/.test(w)) return w.slice(0, -2);
    if (w.length > 3 && /[^s]s$/.test(w) && !/(us|is|ss)$/.test(w)) w = w.slice(0, -1);
    if (w.length > 5 && /ing$/.test(w)) { w = w.slice(0, -3); if (/(.)\1$/.test(w) && !/(ll|ss)$/.test(w)) w = w.slice(0, -1); }
    else if (w.length > 4 && /ied$/.test(w)) w = w.slice(0, -3) + 'y';
    else if (w.length > 4 && /ed$/.test(w)) { w = w.slice(0, -2); if (/(.)\1$/.test(w) && !/(ll|ss)$/.test(w)) w = w.slice(0, -1); }
    return w.replace(/e$/, '');
  }
  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 3;
    var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j;
    var pp = null;
    for (i = 1; i <= a.length; i++) {
      var c = [i];
      for (j = 1; j <= b.length; j++) {
        c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (pp && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], pp[j - 2] + 1); // swapped letters
      }
      pp = p; p = c;
    }
    return p[b.length];
  }
  function analyse(s) {
    var toks = norm(s).split(' ').filter(Boolean);
    var past = false, neg = false, content = [];
    toks.forEach(function (t, i) {
      if (NEG[t]) { neg = true; return; }
      if (PAST_AUX[t] || PASTSET[t] || (t.length > 3 && /ed$/.test(t) && toks[i - 1] !== 'be' && toks[i - 1] !== 'is' && toks[i - 1] !== 'am' && toks[i - 1] !== 'are')) past = true;
      if (STOPSET[t] && !KEEP[t]) return;
      content.push(t);
    });
    // "used to", "had to" etc. are past even though "used"/"had" look like other words
    return { raw: toks, past: past, neg: neg, content: content };
  }
  function same(a, b) {
    if (a === b) return 0;
    var sa = stem(a), sb = stem(b);
    if (sa === sb) return 0;
    var ga = SYNOF[a] || SYNOF[sa], gb = SYNOF[b] || SYNOF[sb];
    if (ga && gb && ga.some(function (g) { return gb.indexOf(g) >= 0; })) return 0;
    if (/^\d+$/.test(a) || /^\d+$/.test(b)) return -1;
    var d = lev(a, b), n = Math.min(a.length, b.length);
    if (n >= 5 && d === 1) return 1;
    if (n >= 7 && d === 2) return 1;
    return -1;
  }
  // how well the answer covers one accepted meaning
  function score(ans, ref) {
    var used = [], hit = 0, typo = [];
    ref.content.forEach(function (w) {
      var best = -1, at = -1;
      ans.content.forEach(function (a, k) { if (used[k]) return; var r = same(a, w); if (r >= 0 && (best < 0 || r < best)) { best = r; at = k; } });
      if (at >= 0) { used[at] = 1; hit++; if (best === 1) typo.push([ans.content[at], w]); }
    });
    var extra = ans.content.length - used.filter(Boolean).length;
    return { hit: hit, need: ref.content.length, extra: extra, typo: typo };
  }
  function check(answer, alts) {
    var a = analyse(answer);
    if (!a.raw.length) return { ok: false, empty: true };
    var best = null;
    (alts || []).filter(Boolean).forEach(function (alt) {
      var r = analyse(alt);
      if (norm(answer) === norm(alt)) { best = { ok: true, exact: true, alt: alt }; return; }
      if (best && best.exact) return;
      var s = score(a, r), need = r.content.length;
      var cov = need ? s.hit / need : (a.content.length ? 0 : 1);
      var pass;
      if (need <= 2) pass = s.hit === need && s.extra <= need;
      else pass = cov >= 0.75 && s.extra <= Math.max(2, Math.ceil(need / 2));
      var why = '';
      if (pass && a.neg !== r.neg) { pass = false; why = r.neg ? 'The Japanese is negative (not / don\'t).' : 'The Japanese isn\'t negative.'; }
      if (pass && a.past !== r.past) { pass = false; why = r.past ? 'The Japanese is in the past tense.' : 'The Japanese isn\'t in the past tense.'; }
      var res = { ok: pass, cov: cov, typo: s.typo, why: why, alt: alt };
      if (!best || (pass && !best.ok) || (pass === best.ok && cov > (best.cov || 0))) best = res;
    });
    return best || { ok: false };
  }
  // the accepted meanings for a word from a dictionary line like "rest; recess; respite (esp. ...)"
  function split(m) {
    return String(m || '').split(/\s*[;,/]\s*/).map(function (x) { return x.replace(/\([^)]*\)/g, '').trim(); }).filter(Boolean);
  }
  root.Meaning = { check: check, split: split, norm: norm };
})(typeof window !== 'undefined' ? window : globalThis);
