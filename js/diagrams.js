// Interactive pictures for grammar lessons: window.DIAGRAMS[lessonId](box, h) fills the lesson's "See it" card.
// h = { ruby, esc, say, sayBtn, plain }. Sentences use {kanji|reading} markup and only the grammar of their lesson.
// Drawn with theme colours (CSS variables) so they follow light/dark mode and every theme.
(function () {
  const D = {};
  const C = { ink: 'var(--ink)', soft: 'var(--soft)', faint: 'var(--faint)', line: 'var(--line-strong)', shu: 'var(--shu)', ai: 'var(--ai)', ok: 'var(--ok)', kan: 'var(--kan)', sunk: 'var(--sunk)', card: 'var(--card)' };
  const svg = (w, hgt, body, label) => `<svg viewBox="0 0 ${w} ${hgt}" role="img" aria-label="${label || ''}" style="font-family:var(--jp),var(--font)">${body}</svg>`;
  const txt = (x, y, s, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" font-size="${o.fs || 14}" fill="${o.c || C.ink}" font-weight="${o.w || 400}">${s}</text>`;
  const arrowDef = id => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>`;
  // A row of buttons; picking one calls render(item) and marks it pressed
  function picker(box, items, label, render, start = 0) {
    const row = document.createElement('div'); row.className = 'dg-ctl'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', label);
    row.innerHTML = items.map((it, i) => `<button class="btn" data-i="${i}" aria-pressed="${i === start}">${it.label}</button>`).join('');
    box.appendChild(row);
    row.querySelectorAll('button').forEach(b => b.onclick = () => { row.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); render(items[+b.dataset.i], +b.dataset.i); });
    render(items[start], start);
    return row;
  }
  const area = (box, cls = '') => { const d = document.createElement('div'); d.className = cls; box.appendChild(d); return d; };
  const intro = (box, h, t) => { box.insertAdjacentHTML('beforeend', `<p class="small mute" style="margin:0 0 4px">${t}</p>`); };
  const line = (h, jp, en) => `<div class="row" style="align-items:center"><div class="jp sp dg-out" lang="ja">${h.ruby(jp)}</div>${h.sayBtn(jp)}</div>${en ? `<div class="small mute">${h.esc(en)}</div>` : ''}`;

  // ---------- conjugation machine ----------
  const ROW = { う: 'わいうえお', く: 'かきくけこ', ぐ: 'がぎぐげご', す: 'さしすせそ', つ: 'たちつてと', ぬ: 'なにぬねの', ぶ: 'ばびぶべぼ', む: 'まみむめも', る: 'らりるれろ' };
  const VERBS = [
    { d: '{食|た}べる', t: 'ru', en: 'eat' }, { d: '{見|み}る', t: 'ru', en: 'see' }, { d: '{行|い}く', t: 'u', en: 'go' }, { d: '{話|はな}す', t: 'u', en: 'speak' },
    { d: '{待|ま}つ', t: 'u', en: 'wait' }, { d: '{飲|の}む', t: 'u', en: 'drink' }, { d: '{買|か}う', t: 'u', en: 'buy' }, { d: '{遊|あそ}ぶ', t: 'u', en: 'play' },
    { d: '{帰|かえ}る', t: 'u', en: 'go home' }, { d: '{泳|およ}ぐ', t: 'u', en: 'swim' }, { d: 'する', t: 'suru', en: 'do' }, { d: '{来|く}る', t: 'kuru', en: 'come' }
  ];
  const ADJS = [{ d: '{高|たか}い', t: 'i', en: 'tall, expensive' }, { d: '{暑|あつ}い', t: 'i', en: 'hot' }, { d: 'いい', t: 'ii', en: 'good' }, { d: '{静|しず}か', t: 'na', en: 'quiet' }, { d: '{元気|げんき}', t: 'na', en: 'well, lively' }];
  const vRow = (v, n) => { const last = v.d.slice(-1); return [v.d.slice(0, -1), ROW[last][n]]; }; // n: 0 a, 1 i, 3 e, 4 o
  const vStem = v => v.t === 'ru' ? [v.d.slice(0, -1), ''] : v.t === 'suru' ? ['', 'し'] : v.t === 'kuru' ? ['{来|き}', ''] : vRow(v, 1);
  const vNeg = v => v.t === 'ru' ? [v.d.slice(0, -1), ''] : v.t === 'suru' ? ['', 'し'] : v.t === 'kuru' ? ['{来|こ}', ''] : v.d.endsWith('う') ? [v.d.slice(0, -1), 'わ'] : vRow(v, 0);
  function vTe(v, past) {
    const a = past ? 'た' : 'て', b = past ? 'だ' : 'で';
    if (v.t === 'ru') return [v.d.slice(0, -1), a];
    if (v.t === 'suru') return ['', 'し' + a];
    if (v.t === 'kuru') return ['{来|き}', a];
    const s = v.d.slice(0, -1), l = v.d.slice(-1);
    if (v.d === '{行|い}く') return [s, 'っ' + a];
    return [s, { う: 'っ' + a, つ: 'っ' + a, る: 'っ' + a, む: 'ん' + b, ぶ: 'ん' + b, ぬ: 'ん' + b, く: 'い' + a, ぐ: 'い' + b, す: 'し' + a }[l]];
  }
  const VFORMS = {
    dict: { label: 'dictionary', f: v => [v.d, ''], rule: 'The plain, present form.' },
    neg: { label: 'not (ない)', f: v => { const [s, e] = vNeg(v); return [s, e + 'ない']; }, rule: v => v.t === 'ru' ? 'る-verb: drop る, add ない.' : v.t === 'u' ? (v.d.endsWith('う') ? 'Ends in う: it becomes わ, then add ない.' : 'う-verb: last sound moves to the あ row, add ない.') : 'Irregular.' },
    past: { label: 'past (た)', f: v => vTe(v, true), rule: v => v.t === 'ru' ? 'る-verb: drop る, add た.' : v.t === 'u' ? (v.d === '{行|い}く' ? '行く is the one exception: 行った.' : 'う-verb: same sound change as the て-form, with た/だ.') : 'Irregular.' },
    pastneg: { label: 'didn\'t (なかった)', f: v => { const [s, e] = vNeg(v); return [s, e + 'なかった']; }, rule: 'Make the ない form, then ない → なかった.' },
    te: { label: 'て-form', f: v => vTe(v, false), rule: v => v.t === 'ru' ? 'る-verb: drop る, add て.' : v.t === 'u' ? (v.d === '{行|い}く' ? '行く is the one exception: 行って.' : 'う・つ・る → って, む・ぶ・ぬ → んで, く → いて, ぐ → いで, す → して.') : 'Irregular.' },
    masu: { label: 'polite (ます)', f: v => { const [s, e] = vStem(v); return [s, e + 'ます']; }, rule: v => v.t === 'ru' ? 'る-verb: drop る, add ます.' : v.t === 'u' ? 'う-verb: last sound moves to the い row, add ます.' : 'Irregular.' },
    masen: { label: 'polite not (ません)', f: v => { const [s, e] = vStem(v); return [s, e + 'ません']; }, rule: 'The ます stem + ません.' },
    pot: { label: 'can (potential)', f: v => v.t === 'ru' ? [v.d.slice(0, -1), 'られる'] : v.t === 'suru' ? ['', 'できる'] : v.t === 'kuru' ? ['{来|こ}', 'られる'] : (() => { const [s, e] = vRow(v, 3); return [s, e + 'る']; })(), rule: v => v.t === 'ru' ? 'る-verb: drop る, add られる.' : v.t === 'u' ? 'う-verb: last sound moves to the え row, add る.' : 'Irregular: する → できる.' },
    vol: { label: 'let\'s (volitional)', f: v => v.t === 'ru' ? [v.d.slice(0, -1), 'よう'] : v.t === 'suru' ? ['', 'しよう'] : v.t === 'kuru' ? ['{来|こ}', 'よう'] : (() => { const [s, e] = vRow(v, 4); return [s, e + 'う']; })(), rule: v => v.t === 'ru' ? 'る-verb: drop る, add よう.' : v.t === 'u' ? 'う-verb: last sound moves to the お row, add う.' : 'Irregular.' },
    tai: { label: 'want to (たい)', f: v => { const [s, e] = vStem(v); return [s, e + 'たい']; }, rule: 'The ます stem + たい. It then works like an い-adjective.' },
    ba: { label: 'if (ば)', f: v => v.t === 'ru' ? [v.d.slice(0, -1), 'れば'] : v.t === 'suru' ? ['', 'すれば'] : v.t === 'kuru' ? ['{来|く}', 'れば'] : (() => { const [s, e] = vRow(v, 3); return [s, e + 'ば']; })(), rule: 'Last sound moves to the え row, add ば (る-verbs: れば).' },
    tara: { label: 'if / when (たら)', f: v => { const [s, e] = vTe(v, true); return [s, e + 'ら']; }, rule: 'The past form + ら.' },
    caus: { label: 'make/let (causative)', f: v => v.t === 'ru' ? [v.d.slice(0, -1), 'させる'] : v.t === 'suru' ? ['', 'させる'] : v.t === 'kuru' ? ['{来|こ}', 'させる'] : (() => { const [s, e] = vNeg(v); return [s, e + 'せる']; })(), rule: 'う-verb: あ row + せる. る-verb: drop る, add させる.' },
    pass: { label: 'is done (passive)', f: v => v.t === 'ru' ? [v.d.slice(0, -1), 'られる'] : v.t === 'suru' ? ['', 'される'] : v.t === 'kuru' ? ['{来|こ}', 'られる'] : (() => { const [s, e] = vNeg(v); return [s, e + 'れる']; })(), rule: 'う-verb: あ row + れる. る-verb: drop る, add られる.' }
  };
  const AFORMS = {
    dict: { label: 'is', f: a => a.t === 'na' ? [a.d, 'だ'] : [a.d, ''] },
    neg: { label: 'is not', f: a => a.t === 'na' ? [a.d, 'じゃない'] : a.t === 'ii' ? ['', 'よくない'] : [a.d.slice(0, -1), 'くない'] },
    past: { label: 'was', f: a => a.t === 'na' ? [a.d, 'だった'] : a.t === 'ii' ? ['', 'よかった'] : [a.d.slice(0, -1), 'かった'] },
    pastneg: { label: 'was not', f: a => a.t === 'na' ? [a.d, 'じゃなかった'] : a.t === 'ii' ? ['', 'よくなかった'] : [a.d.slice(0, -1), 'くなかった'] },
    noun: { label: 'before a noun', f: a => a.t === 'na' ? [a.d, 'な{人|ひと}'] : [a.d, '{人|ひと}'] },
    adv: { label: 'adverb (-ly)', f: a => a.t === 'na' ? [a.d, 'に'] : a.t === 'ii' ? ['', 'よく'] : [a.d.slice(0, -1), 'く'] },
    te: { label: 'て-form (and…)', f: a => a.t === 'na' ? [a.d, 'で'] : a.t === 'ii' ? ['', 'よくて'] : [a.d.slice(0, -1), 'くて'] }
  };
  const ARULE = a => a.t === 'na' ? 'な-adjective: works like a noun, so だ / じゃない / だった go after it, and な before a noun.' : a.t === 'ii' ? 'いい is built on よい: よくない, よかった…' : 'い-adjective: drop the last い and add くない, かった, くなかった, くて, く.';
  function conjugator(forms, { verbs = true, adjs = false, title } = {}) {
    return (box, h) => {
      intro(box, h, title || 'Pick a word and a form. The part that changes is coloured.');
      const words = [...(verbs ? VERBS : []), ...(adjs ? ADJS : [])];
      let w = words[0], f = forms[0];
      const out = area(box);
      const draw = () => {
        const isAdj = ADJS.includes(w), F = (isAdj ? AFORMS : VFORMS)[f] || (isAdj ? AFORMS.dict : VFORMS.dict), [stem, end] = F.f(w), rule = isAdj ? ARULE(w) : typeof F.rule === 'function' ? F.rule(w) : F.rule, full = stem + end;
        out.innerHTML = `<div class="row" style="align-items:center"><div class="jp sp dg-out" lang="ja">${h.ruby(stem)}<b style="color:var(--shu)">${h.ruby(end)}</b></div>${h.sayBtn(full)}</div><p class="small mute dg-note">${h.esc(w.en)} · ${h.esc(isAdj ? (w.t === 'na' ? 'な-adjective' : 'い-adjective') : { ru: 'る-verb', u: 'う-verb', suru: 'irregular', kuru: 'irregular' }[w.t])}. ${h.esc(rule || '')}</p>`;
      };
      const wr = picker(box, words.map(x => ({ label: h.ruby(x.d), x })), 'Word', it => { w = it.x; const ok = (ADJS.includes(w) ? AFORMS : VFORMS); fr && fr.querySelectorAll('button').forEach(b => b.hidden = !ok[forms[+b.dataset.i]]); if (!ok[f]) { f = forms.find(x => ok[x]); fr.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', forms[+b.dataset.i] === f)); } draw(); });
      wr.classList.add('jp');
      var fr = picker(box, forms.map(k => ({ label: h.esc((VFORMS[k] || AFORMS[k]).label), k })), 'Form', it => { f = it.k; draw(); });
      box.appendChild(out); draw();
    };
  }
  D['verbs'] = conjugator(['dict', 'masu'], { title: 'Every verb ends in an う-row sound. Tap through them: る-verbs and う-verbs behave differently once you conjugate.' });
  D['negative-verbs'] = conjugator(['dict', 'neg']);
  D['past-tense'] = conjugator(['dict', 'past', 'pastneg']);
  D['adjectives'] = conjugator(['dict', 'neg', 'past', 'pastneg', 'noun'], { verbs: false, adjs: true });
  D['adverbs-endings'] = conjugator(['dict', 'adv'], { verbs: false, adjs: true, title: 'Adjectives become adverbs: い-adjectives take く, な-adjectives take に.' });
  D['polite-form'] = conjugator(['dict', 'masu', 'masen']);
  D['te-form'] = conjugator(['dict', 'te', 'past'], { adjs: true, title: 'The て-form follows the same sound change as the past tense. Compare them.' });
  D['potential'] = conjugator(['dict', 'pot']);
  D['desire-volitional'] = conjugator(['dict', 'tai', 'vol']);
  D['causative'] = conjugator(['dict', 'caus', 'pass']);

  // ---------- は vs が ----------
  D['particles-wa-mo-ga'] = (box, h) => {
    intro(box, h, 'は sets the topic (what we\'re talking about). が points at the one thing, often new information. Same words, different question answered:');
    const out = area(box);
    picker(box, [
      { label: '{私|わたし}は{学生|がくせい}だ', jp: '{私|わたし}は{学生|がくせい}だ。', q: 'What are you?', topic: '私', news: '学生', en: 'As for me, (I\'m) a student.' },
      { label: '{私|わたし}が{学生|がくせい}だ', jp: '{私|わたし}が{学生|がくせい}だ。', q: 'Who is the student?', topic: '学生 (the student)', news: '私', en: 'I am the one who is the student.' },
      { label: '{私|わたし}も{学生|がくせい}だ', jp: '{私|わたし}も{学生|がくせい}だ。', q: 'He\'s a student. And you?', topic: '私 too', news: '学生', en: 'I\'m a student too.' }
    ].map(x => ({ ...x, label: h.ruby(x.label) })), 'Sentence', it => {
      out.innerHTML = svg(560, 130, `
        <rect x="10" y="40" width="250" height="60" rx="10" fill="${C.sunk}" stroke="${C.line}"/>${txt(135, 30, 'Already known (topic)', { fs: 12, c: C.soft })}${txt(135, 77, it.topic, { fs: 18 })}
        <rect x="300" y="40" width="250" height="60" rx="10" fill="none" stroke="${C.shu}" stroke-width="2.5"/>${txt(425, 30, 'The new information', { fs: 12, c: C.shu })}${txt(425, 77, it.news, { fs: 18, w: 700 })}
        ${txt(280, 122, 'Answers: “' + it.q + '”', { fs: 13, c: C.soft })}`, 'Topic and new information') + line(h, it.jp, it.en);
    });
    box.appendChild(out);
  };

  // ---------- こ・そ・あ・ど ----------
  D['kosoado'] = (box, h) => {
    intro(box, h, 'Where the thing is decides the word: near me, near you, away from us both, or which?');
    const out = area(box);
    const Z = { こ: ['near the speaker', 'これ', 'この{本|ほん}', 'ここ'], そ: ['near the listener', 'それ', 'その{本|ほん}', 'そこ'], あ: ['away from both of you', 'あれ', 'あの{本|ほん}', 'あそこ'], ど: ['which one? (a question)', 'どれ', 'どの{本|ほん}', 'どこ'] };
    picker(box, Object.keys(Z).map(k => ({ label: k, k })), 'Zone', it => {
      const k = it.k, hi = (z, x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${k === z ? C.shu : 'none'}" fill-opacity=".14" stroke="${k === z ? C.shu : C.line}" stroke-width="${k === z ? 2.5 : 1}" stroke-dasharray="${k === z ? '' : '4 4'}"/>`;
      out.innerHTML = svg(560, 170, `${hi('こ', 110, 95, 62)}${hi('そ', 300, 95, 62)}${hi('あ', 480, 95, 62)}
        <circle cx="90" cy="95" r="16" fill="${C.ai}"/>${txt(90, 140, 'me', { fs: 12, c: C.soft })}<rect x="128" y="85" width="22" height="18" rx="3" fill="${C.soft}"/>
        <circle cx="320" cy="95" r="16" fill="${C.ok}"/>${txt(320, 140, 'you', { fs: 12, c: C.soft })}<rect x="276" y="85" width="22" height="18" rx="3" fill="${C.soft}"/>
        <rect x="469" y="85" width="22" height="18" rx="3" fill="${C.soft}"/>
        ${txt(110, 22, 'こ', { fs: 18, w: 700, c: k === 'こ' ? C.shu : C.soft })}${txt(300, 22, 'そ', { fs: 18, w: 700, c: k === 'そ' ? C.shu : C.soft })}${txt(480, 22, 'あ', { fs: 18, w: 700, c: k === 'あ' ? C.shu : C.soft })}
        ${k === 'ど' ? txt(280, 165, '? which one ?', { fs: 16, c: C.shu, w: 700 }) : ''}`, 'Distance zones') +
        `<p class="small mute dg-note">${Z[k][0]}</p><div class="row jp" lang="ja" style="gap:16px;font-size:1.2em">${Z[k].slice(1).map(w => `<span>${h.ruby(w)}</span>`).join('')}</div><p class="small faint">thing · thing + noun · place</p>`;
    });
    box.appendChild(out);
  };

  // ---------- ている ----------
  D['te-iru'] = (box, h) => {
    intro(box, h, 'ている has two jobs, depending on the verb: an action going on right now, or a state left behind by something that already happened.');
    const out = area(box);
    picker(box, [
      { label: 'Action in progress', jp: '{今|いま}、ご{飯|はん}を{食|た}べている。', en: 'I\'m eating right now.', kind: 'prog' },
      { label: 'Resulting state', jp: '{窓|まど}が{開|あ}いている。', en: 'The window is open (someone opened it earlier).', kind: 'state' }
    ], 'Use', it => {
      const prog = it.kind === 'prog';
      out.innerHTML = svg(560, 110, `${arrowDef('ar1')}<line x1="20" y1="60" x2="540" y2="60" stroke="${C.line}" stroke-width="2" marker-end="url(#ar1)"/>
        <line x1="330" y1="30" x2="330" y2="90" stroke="${C.ink}" stroke-dasharray="3 3"/>${txt(330, 104, 'now', { fs: 12, c: C.soft })}
        ${prog ? `<rect x="250" y="48" width="170" height="24" rx="12" fill="${C.shu}" fill-opacity=".85"/>${txt(335, 41, 'still going on', { fs: 12, c: C.shu })}`
          : `<circle cx="150" cy="60" r="8" fill="${C.ai}"/>${txt(150, 41, 'it happened', { fs: 12, c: C.ai })}<rect x="158" y="54" width="300" height="12" rx="6" fill="${C.shu}" fill-opacity=".5"/>${txt(330, 41, 'the result is still here', { fs: 12, c: C.shu })}`}`, 'Timeline') + line(h, it.jp, it.en);
    });
    box.appendChild(out);
  };

  // ---------- transitive / intransitive ----------
  D['transitive'] = (box, h) => {
    intro(box, h, 'Many verbs come in pairs. One has someone doing it to something (を). The other just happens (が).');
    const out = area(box);
    picker(box, [
      ['{開|あ}ける', '{開|あ}く', '{田中|たなか}さんがドアを{開|あ}けた。', 'ドアが{開|あ}いた。', 'open'],
      ['{閉|し}める', '{閉|し}まる', '{田中|たなか}さんがドアを{閉|し}めた。', 'ドアが{閉|し}まった。', 'close'],
      ['つける', 'つく', '{私|わたし}が{電気|でんき}をつけた。', '{電気|でんき}がついた。', 'turn on'],
      ['{入|い}れる', '{入|はい}る', '{私|わたし}が{箱|はこ}に{本|ほん}を{入|い}れた。', '{本|ほん}が{箱|はこ}に{入|はい}った。', 'put in / go in'],
      ['{落|お}とす', '{落|お}ちる', '{私|わたし}が{財布|さいふ}を{落|お}とした。', '{財布|さいふ}が{落|お}ちた。', 'drop / fall']
    ].map(([a, b, s1, s2, en]) => ({ label: h.ruby(a) + ' / ' + h.ruby(b), a, b, s1, s2, en })), 'Pair', it => {
      out.innerHTML = `<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">
        <div class="card" style="margin:0">${svg(240, 70, `${arrowDef('ar2')}<circle cx="40" cy="35" r="14" fill="${C.ai}"/>${txt(40, 64, 'someone', { fs: 11, c: C.soft })}<line x1="58" y1="35" x2="160" y2="35" stroke="${C.shu}" stroke-width="2.5" marker-end="url(#ar2)"/>${txt(110, 26, 'を', { fs: 14, c: C.shu, w: 700 })}<rect x="168" y="20" width="40" height="30" rx="4" fill="${C.soft}"/>`, 'Someone acts on it')}<b class="jp">${h.ruby(it.a)}</b> <span class="small mute">does it to something</span>${line(h, it.s1)}</div>
        <div class="card" style="margin:0">${svg(240, 70, `<rect x="100" y="20" width="40" height="30" rx="4" fill="${C.soft}"/>${txt(160, 40, '✦', { fs: 16, c: C.shu })}${txt(120, 64, 'just happens', { fs: 11, c: C.soft })}`, 'It happens by itself')}<b class="jp">${h.ruby(it.b)}</b> <span class="small mute">happens (が)</span>${line(h, it.s2)}</div></div>`;
    });
    box.appendChild(out);
  };

  // ---------- giving and receiving ----------
  D['giving-receiving'] = (box, h) => {
    intro(box, h, 'Pick who gives and who receives. The verb depends on direction: toward me (or my side) is くれる; away from me is あげる; もらう is the receiver\'s view.');
    const P = { me: ['{私|わたし}', 'me'], fr: ['{友達|ともだち}', 'a friend'], te: ['{先生|せんせい}', 'the teacher'] };
    let giver = 'fr', recv = 'me';
    const out = area(box);
    const draw = () => {
      if (giver === recv) { out.innerHTML = '<p class="small mute">Pick two different people.</p>'; return; }
      const up = x => x === 'te';
      let v, jp, alt = '';
      if (recv === 'me') { v = up(giver) ? 'くださる' : 'くれる'; jp = `${P[giver][0]}が{本|ほん}を${up(giver) ? 'くださった' : 'くれた'}。`; alt = `{私|わたし}は${P[giver][0]}に{本|ほん}を${up(giver) ? 'いただいた' : 'もらった'}。`; }
      else if (giver === 'me') { v = up(recv) ? 'さしあげる' : 'あげる'; jp = `{私|わたし}は${P[recv][0]}に{本|ほん}を${up(recv) ? 'さしあげた' : 'あげた'}。`; }
      else { v = 'あげる'; jp = `${P[giver][0]}が${P[recv][0]}に{本|ほん}をあげた。`; alt = `${P[recv][0]}は${P[giver][0]}に{本|ほん}をもらった。`; }
      out.innerHTML = svg(560, 100, `${arrowDef('ar3')}<circle cx="90" cy="45" r="20" fill="${giver === 'me' ? C.shu : C.ai}"/>${txt(90, 90, P[giver][1], { fs: 12, c: C.soft })}
        <circle cx="470" cy="45" r="20" fill="${recv === 'me' ? C.shu : C.ai}"/>${txt(470, 90, P[recv][1], { fs: 12, c: C.soft })}
        <line x1="118" y1="45" x2="440" y2="45" stroke="${C.ink}" stroke-width="2.5" marker-end="url(#ar3)"/><rect x="265" y="33" width="30" height="24" rx="3" fill="${C.soft}"/>${txt(280, 22, h.esc(v), { fs: 15, w: 700, c: C.shu })}`, 'Direction of giving') +
        line(h, jp) + (alt ? `<p class="small mute dg-note">From the receiver's side:</p>${line(h, alt)}` : '') + (up(giver) || up(recv) ? '<p class="small mute dg-note">With someone above you (a teacher), the humble or respectful verb is used.</p>' : '');
    };
    const row = (label, get, set) => { const r = document.createElement('div'); r.className = 'dg-ctl'; r.innerHTML = `<span class="small mute" style="align-self:center;width:70px">${label}</span>` + Object.keys(P).map(k => `<button class="btn" data-k="${k}">${h.ruby(P[k][0])}</button>`).join(''); box.appendChild(r); const sync = () => r.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === get())); r.querySelectorAll('button').forEach(b => b.onclick = () => { set(b.dataset.k); sync(); draw(); }); sync(); };
    row('Giver', () => giver, k => giver = k); row('Receiver', () => recv, k => recv = k);
    box.appendChild(out); draw();
  };

  // ---------- conditionals ----------
  D['conditionals'] = (box, h) => {
    intro(box, h, 'Four ways to say "if". Tap each to see when it fits best.');
    const out = area(box);
    picker(box, [
      { label: 'と', use: 'Always, automatically: B happens every time A does (nature, machines, directions).', jp: 'このボタンを{押|お}すと、{電気|でんき}がつく。', en: 'When you press this button, the light comes on.' },
      { label: 'ば', use: 'The condition itself matters: if (and only if) A, then B. Good for general rules and advice.', jp: '{安|やす}ければ、{買|か}う。', en: 'If it\'s cheap, I\'ll buy it.' },
      { label: 'たら', use: 'The everyday all-rounder: once A has happened, B. Also for "when" about one event.', jp: '{家|いえ}に{帰|かえ}ったら、{電話|でんわ}する。', en: 'When I get home, I\'ll call.' },
      { label: 'なら', use: 'Picking up a topic: if that\'s the case (as you say), then… The order of events can even be reversed.', jp: '{日本|にほん}に{行|い}くなら、{京都|きょうと}がいい。', en: 'If you\'re going to Japan, Kyoto is good.' }
    ], 'Conditional', it => {
      out.innerHTML = svg(560, 70, `${arrowDef('ar4')}<rect x="20" y="15" width="200" height="40" rx="8" fill="${C.sunk}" stroke="${C.line}"/>${txt(120, 40, 'A (the condition)', { fs: 13 })}
        <line x1="228" y1="35" x2="330" y2="35" stroke="${C.shu}" stroke-width="2.5" marker-end="url(#ar4)"/>${txt(279, 26, h.esc(it.label), { fs: 18, w: 700, c: C.shu })}
        <rect x="340" y="15" width="200" height="40" rx="8" fill="${C.sunk}" stroke="${C.line}"/>${txt(440, 40, 'B (the result)', { fs: 13 })}`, 'A then B') +
        `<p class="dg-note">${h.esc(it.use)}</p>${line(h, it.jp, it.en)}`;
    });
    box.appendChild(out);
  };

  // ---------- counters ----------
  D['numbers-counters'] = (box, h) => {
    intro(box, h, 'Pick a counter and a number. Watch the sounds change (いっ, ぽん, ぼん…).');
    const K = {
      'つ (things)': ['ひとつ', 'ふたつ', 'みっつ', 'よっつ', 'いつつ', 'むっつ', 'ななつ', 'やっつ', 'ここのつ', 'とお'],
      '人 (people)': ['ひとり', 'ふたり', 'さんにん', 'よにん', 'ごにん', 'ろくにん', 'ななにん', 'はちにん', 'きゅうにん', 'じゅうにん'],
      '本 (long things)': ['いっぽん', 'にほん', 'さんぼん', 'よんほん', 'ごほん', 'ろっぽん', 'ななほん', 'はっぽん', 'きゅうほん', 'じゅっぽん'],
      '枚 (flat things)': ['いちまい', 'にまい', 'さんまい', 'よんまい', 'ごまい', 'ろくまい', 'ななまい', 'はちまい', 'きゅうまい', 'じゅうまい'],
      '匹 (small animals)': ['いっぴき', 'にひき', 'さんびき', 'よんひき', 'ごひき', 'ろっぴき', 'ななひき', 'はっぴき', 'きゅうひき', 'じゅっぴき'],
      '個 (small items)': ['いっこ', 'にこ', 'さんこ', 'よんこ', 'ごこ', 'ろっこ', 'ななこ', 'はっこ', 'きゅうこ', 'じゅっこ']
    };
    const kanji = { 'つ (things)': n => ['一つ', '二つ', '三つ', '四つ', '五つ', '六つ', '七つ', '八つ', '九つ', '十'][n], '人 (people)': n => ['一人', '二人', '三人', '四人', '五人', '六人', '七人', '八人', '九人', '十人'][n] };
    let k = Object.keys(K)[0], n = 0;
    const out = area(box);
    const draw = () => { const r = K[k][n], ic = k.split(' ')[0]; const shape = { つ: 'circle', 人: 'person', 本: 'bar', 枚: 'sheet', 匹: 'animal', 個: 'circle' }[ic];
      const one = i => { const x = 20 + i * 52; return shape === 'person' ? `<circle cx="${x + 18}" cy="22" r="9" fill="${C.ai}"/><rect x="${x + 8}" y="34" width="20" height="26" rx="8" fill="${C.ai}"/>` : shape === 'bar' ? `<rect x="${x + 14}" y="8" width="8" height="54" rx="4" fill="${C.ai}"/>` : shape === 'sheet' ? `<rect x="${x + 4}" y="22" width="32" height="24" rx="2" fill="none" stroke="${C.ai}" stroke-width="2"/>` : shape === 'animal' ? `<ellipse cx="${x + 18}" cy="44" rx="16" ry="10" fill="${C.ai}"/><circle cx="${x + 32}" cy="34" r="7" fill="${C.ai}"/>` : `<circle cx="${x + 18}" cy="36" r="13" fill="${C.ai}"/>`; };
      out.innerHTML = svg(540, 70, Array.from({ length: n + 1 }, (_, i) => one(i)).join(''), (n + 1) + ' items') + `<div class="row" style="align-items:center"><div class="jp sp dg-out" lang="ja">${kanji[k] ? h.esc(kanji[k](n)) + ' · ' : ''}<b style="color:var(--shu)">${r}</b></div>${h.sayBtn(r)}</div>`; };
    picker(box, Object.keys(K).map(x => ({ label: h.esc(x), x })), 'Counter', it => { k = it.x; draw(); });
    const sl = document.createElement('div'); sl.className = 'row'; sl.innerHTML = `<input type="range" min="1" max="10" value="1" class="sp" aria-label="Number"><b id="dgn">1</b>`; box.appendChild(sl);
    sl.querySelector('input').oninput = e => { n = +e.target.value - 1; sl.querySelector('#dgn').textContent = n + 1; draw(); };
    box.appendChild(out); draw();
  };

  // ---------- passive and causative ----------
  const scene = withCaus => (box, h) => {
    intro(box, h, 'One event, told from different sides. Watch who is the subject (が/は) and who gets に.');
    const out = area(box);
    picker(box, [
      { label: 'Active', jp: '{先生|せんせい}が{学生|がくせい}を{褒|ほ}めた。', en: 'The teacher praised the student.', a: 'teacher', b: 'student', subj: 'a', note: 'The doer is the subject.' },
      { label: 'Passive', jp: '{学生|がくせい}が{先生|せんせい}に{褒|ほ}められた。', en: 'The student was praised by the teacher.', a: 'teacher', b: 'student', subj: 'b', note: 'The one it happens to is the subject; the doer takes に.' },
      { label: 'Causative', jp: '{母|はは}が{子供|こども}に{野菜|やさい}を{食|た}べさせた。', en: 'Mom made the child eat vegetables.', a: 'mom', b: 'child', subj: 'a', note: 'The subject makes (or lets) someone else do it; the one who does it takes に.', caus: true },
      { label: 'Made to (causative-passive)', jp: '{子供|こども}は{母|はは}に{野菜|やさい}を{食|た}べさせられた。', en: 'The child was made to eat vegetables by Mom.', a: 'mom', b: 'child', subj: 'b', note: 'The one who was made to do it is the subject: something they didn\'t want.', caus: true }
    ].filter(x => withCaus || !x.caus), 'View', it => {
      const hl = w => it.subj === w ? C.shu : C.ai;
      out.innerHTML = svg(560, 100, `${arrowDef('ar5')}<circle cx="100" cy="45" r="20" fill="${hl('a')}"/>${txt(100, 90, it.a, { fs: 12, c: C.soft })}<circle cx="460" cy="45" r="20" fill="${hl('b')}"/>${txt(460, 90, it.b, { fs: 12, c: C.soft })}
        <line x1="128" y1="45" x2="430" y2="45" stroke="${C.ink}" stroke-width="2.5" marker-end="url(#ar5)"/>${txt(280, 32, it.caus ? 'makes … eat' : 'praises', { fs: 13, c: C.soft })}
        ${txt(it.subj === 'a' ? 100 : 460, 14, 'subject', { fs: 12, c: C.shu, w: 700 })}`, 'Who does what') + `<p class="small mute dg-note">${h.esc(it.note)}</p>` + line(h, it.jp, it.en);
    });
    box.appendChild(out);
  };
  D['receptive'] = scene(false);
  // the causative lesson gets both the scene and the conjugation machine
  const causConj = D['causative'];
  D['causative'] = (box, h) => { scene(true)(box, h); box.insertAdjacentHTML('beforeend', '<hr style="border:0;border-top:1px solid var(--line);margin:14px 0">'); causConj(box, h); };

  // ---------- keigo ----------
  D['keigo'] = (box, h) => {
    intro(box, h, 'Respectful language (尊敬語) lifts the other person\'s actions. Humble language (謙譲語) lowers your own. Polite (丁寧語) is just です/ます.');
    const V = [
      ['{行|い}く', '{行|い}きます', 'いらっしゃる', '{参|まい}る'], ['{来|く}る', '{来|き}ます', 'いらっしゃる', '{参|まい}る'], ['いる', 'います', 'いらっしゃる', 'おる'],
      ['{言|い}う', '{言|い}います', 'おっしゃる', '{申|もう}す'], ['する', 'します', 'なさる', 'いたす'], ['{食|た}べる', '{食|た}べます', '{召|め}し{上|あ}がる', 'いただく'], ['{見|み}る', '{見|み}ます', 'ご{覧|らん}になる', '{拝見|はいけん}する']
    ];
    const out = area(box);
    picker(box, V.map(v => ({ label: h.ruby(v[0]), v })), 'Verb', it => {
      const [plainV, pol, son, ken] = it.v;
      const row = (label, note, w, col) => `<div class="row" style="align-items:center;border:1px solid ${col};border-radius:10px;padding:6px 12px;margin:6px 0;background:color-mix(in srgb, ${col} 8%, transparent)"><span class="small mute" style="width:120px">${label}</span><b class="jp sp" lang="ja" style="font-size:1.2em">${h.ruby(w)}</b><span class="small faint">${note}</span>${h.sayBtn(w)}</div>`;
      out.innerHTML = `<div style="margin-top:6px">${row('尊敬語 respectful', 'their action, lifted up ↑', son, C.shu)}${row('丁寧語 polite', 'anyone, politely', pol, C.ok)}${row('plain', 'friends and family', plainV, C.line)}${row('謙譲語 humble', 'my action, lowered ↓', ken, C.ai)}</div>`;
    });
    box.appendChild(out);
  };

  // ---------- certainty ----------
  D['certainty'] = (box, h) => {
    intro(box, h, 'How sure is the speaker? Tap a step on the scale.');
    const S = [
      ['だ', 100, '{明日|あした}は{雨|あめ}だ。', 'It will rain tomorrow. (stated as fact)'],
      ['に{違|ちが}いない', 90, '{明日|あした}は{雨|あめ}に{違|ちが}いない。', 'It must be going to rain tomorrow (I\'m convinced).'],
      ['でしょう / だろう', 70, '{明日|あした}は{雨|あめ}でしょう。', 'It will probably rain tomorrow.'],
      ['と思う', 60, '{明日|あした}は{雨|あめ}だと{思|おも}う。', 'I think it will rain tomorrow.'],
      ['かもしれない', 40, '{明日|あした}は{雨|あめ}かもしれない。', 'It might rain tomorrow.']
    ];
    const out = area(box);
    picker(box, S.map(([w, p, jp, en]) => ({ label: h.esc(w), w, p, jp, en })), 'Certainty', it => {
      out.innerHTML = svg(560, 60, `<rect x="20" y="22" width="520" height="14" rx="7" fill="${C.sunk}"/><rect x="20" y="22" width="${5.2 * it.p}" height="14" rx="7" fill="${C.shu}"/>${txt(20, 14, 'unsure', { a: 'start', fs: 11, c: C.soft })}${txt(540, 14, 'certain', { a: 'end', fs: 11, c: C.soft })}${txt(20 + 5.2 * it.p, 54, '~' + it.p + '%', { fs: 12, c: C.shu, w: 700 })}`, 'Certainty scale') + line(h, it.jp, it.en);
    });
    box.appendChild(out);
  };

  // ---------- seems / hearsay ----------
  D['seems-hearsay'] = (box, h) => {
    intro(box, h, 'Each ending tells where your information comes from.');
    const icon = { eye: `<circle cx="30" cy="30" r="22" fill="none" stroke="${C.shu}" stroke-width="2.5"/><path d="M14 30q16-14 32 0q-16 14-32 0z" fill="none" stroke="${C.shu}" stroke-width="2"/><circle cx="30" cy="30" r="5" fill="${C.shu}"/>`, lens: `<circle cx="26" cy="26" r="13" fill="none" stroke="${C.shu}" stroke-width="3"/><line x1="36" y1="36" x2="48" y2="48" stroke="${C.shu}" stroke-width="4" stroke-linecap="round"/>`, ear: `<path d="M22 44c-6-4-8-12-6-20 3-12 22-14 26 0 2 8-4 10-6 14-2 5-2 10-8 10" fill="none" stroke="${C.shu}" stroke-width="3" stroke-linecap="round"/>`, talk: `<rect x="8" y="12" width="44" height="28" rx="10" fill="none" stroke="${C.shu}" stroke-width="2.5"/><path d="M18 40l-4 10 12-10" fill="none" stroke="${C.shu}" stroke-width="2.5"/>` };
    const out = area(box);
    picker(box, [
      { label: '〜そう (looks)', ic: 'eye', src: 'What you see right now: it looks like it.', jp: 'このケーキはおいしそうだ。', en: 'This cake looks delicious.' },
      { label: 'ようだ / みたい', ic: 'lens', src: 'Your own judgement from evidence: it seems that…', jp: '{誰|だれ}もいないようだ。', en: 'It seems no one is here.' },
      { label: 'らしい', ic: 'ear', src: 'Something you heard or read, with some distance: apparently…', jp: 'あの{店|みせ}は{有名|ゆうめい}らしい。', en: 'Apparently that shop is famous.' },
      { label: '〜そうだ (I hear)', ic: 'talk', src: 'Passing on what someone said: I hear that…', jp: '{明日|あした}は{雨|あめ}が{降|ふ}るそうだ。', en: 'I hear it will rain tomorrow.' }
    ].map(x => ({ ...x, label: h.ruby(x.label) })), 'Ending', it => {
      out.innerHTML = `<div class="row" style="align-items:center;gap:14px">${svg(60, 60, icon[it.ic], it.src)}<p class="sp" style="margin:0">${h.esc(it.src)}</p></div>${line(h, it.jp, it.en)}`;
    });
    box.appendChild(out);
  };

  // ---------- comparison ----------
  D['comparison'] = (box, h) => {
    intro(box, h, 'Compare two things, or pick the top one.');
    const out = area(box);
    picker(box, [
      { label: 'より / のほうが', jp: '{電車|でんしゃ}はバスより{速|はや}い。', en: 'The train is faster than the bus.', bars: [90, 55], top: 0 },
      { label: 'ほど〜ない', jp: 'バスは{電車|でんしゃ}ほど{速|はや}くない。', en: 'The bus isn\'t as fast as the train.', bars: [90, 55], top: 1 },
      { label: '{一番|いちばん}', jp: '{飛行機|ひこうき}が{一番|いちばん}{速|はや}い。', en: 'The plane is the fastest.', bars: [90, 55, 130], top: 2 }
    ].map(x => ({ ...x, label: h.ruby(x.label) })), 'Pattern', it => {
      const names = ['train', 'bus', 'plane'];
      out.innerHTML = svg(560, 40 + it.bars.length * 34, it.bars.map((w, i) => `${txt(60, 30 + i * 34, names[i], { a: 'end', fs: 12, c: C.soft })}<rect x="70" y="${16 + i * 34}" width="${w * 3}" height="20" rx="10" fill="${i === it.top ? C.shu : C.ai}" fill-opacity="${i === it.top ? 1 : .5}"/>`).join('') + txt(500, 20, 'speed →', { fs: 11, c: C.soft }), 'Comparison') + line(h, it.jp, it.en);
    });
    box.appendChild(out);
  };

  // ---------- relative clauses ----------
  D['relative-clauses'] = (box, h) => {
    intro(box, h, 'In Japanese, a whole sentence can sit in front of a noun to describe it. Tap to add pieces.');
    const steps = [['{本|ほん}', 'a book'], ['{買|か}った{本|ほん}', 'the book (I) bought'], ['{昨日|きのう}{買|か}った{本|ほん}', 'the book (I) bought yesterday'], ['{友達|ともだち}が{昨日|きのう}{買|か}った{本|ほん}', 'the book my friend bought yesterday']];
    let i = 0; const out = area(box);
    const draw = () => { const [jp, en] = steps[i], desc = jp.replace(/\{本\|ほん\}$/, '');
      out.innerHTML = `<div class="jp dg-out" lang="ja">${desc ? `<span style="border:1.5px dashed var(--ai);border-radius:8px;padding:2px 6px">${h.ruby(desc)}</span> → ` : ''}<b style="color:var(--shu)">${h.ruby('{本|ほん}')}</b></div><p class="small mute dg-note">${h.esc(en)}. The dashed part describes the noun at the end.</p>`; };
    const row = document.createElement('div'); row.className = 'dg-ctl'; row.innerHTML = '<button class="btn" id="dgadd">Add a piece</button><button class="btn quiet" id="dgrst">Start over</button>'; box.appendChild(row);
    row.querySelector('#dgadd').onclick = () => { i = Math.min(i + 1, steps.length - 1); draw(); };
    row.querySelector('#dgrst').onclick = () => { i = 0; draw(); };
    box.appendChild(out); draw();
  };

  // ---------- long sentences ----------
  D['long-sentences'] = (box, h) => {
    intro(box, h, 'Long sentences are short ones wrapped in describing layers. Build one up, layer by layer, and find the core at the end.');
    const steps = [['{本|ほん}だ。', 'It\'s a book.'], ['{面白|おもしろ}い{本|ほん}だ。', 'It\'s an interesting book.'], ['{先生|せんせい}がくれた{面白|おもしろ}い{本|ほん}だ。', 'It\'s an interesting book the teacher gave me.'], ['{去年|きょねん}の{夏|なつ}に{先生|せんせい}がくれた{面白|おもしろ}い{本|ほん}だ。', 'It\'s an interesting book the teacher gave me last summer.'], ['これは、{去年|きょねん}の{夏|なつ}に{先生|せんせい}がくれた{面白|おもしろ}い{本|ほん}だ。', 'This is an interesting book the teacher gave me last summer.']];
    let i = 0; const out = area(box);
    const draw = () => { out.innerHTML = line(h, steps[i][0], steps[i][1]) + `<p class="small mute dg-note">Layer ${i + 1} of ${steps.length}. The core, 「{本|ほん}だ」, never moves: everything new goes in front of it.</p>`.replace('{本|ほん}だ', h.ruby('{本|ほん}だ')); };
    const row = document.createElement('div'); row.className = 'dg-ctl'; row.innerHTML = '<button class="btn" id="dgadd">Add a layer</button><button class="btn quiet" id="dgrst">Start over</button>'; box.appendChild(row);
    row.querySelector('#dgadd').onclick = () => { i = Math.min(i + 1, steps.length - 1); draw(); };
    row.querySelector('#dgrst').onclick = () => { i = 0; draw(); };
    box.appendChild(out); draw();
  };

  // ---------- もう / まだ ----------
  D['mou-mada'] = (box, h) => {
    intro(box, h, 'もう and まだ change meaning with a positive or negative verb.');
    const out = area(box);
    picker(box, [
      { label: 'もう + positive', jp: 'もう{食|た}べた。', en: 'I already ate.', t: 'already' },
      { label: 'もう + negative', jp: 'もう{食|た}べない。', en: 'I won\'t eat any more.', t: 'not any more' },
      { label: 'まだ + positive', jp: 'まだ{食|た}べている。', en: 'I\'m still eating.', t: 'still' },
      { label: 'まだ + negative', jp: 'まだ{食|た}べていない。', en: 'I haven\'t eaten yet.', t: 'not yet' }
    ].map(x => ({ ...x, label: h.ruby(x.label) })), 'Combination', it => { out.innerHTML = `<p class="dg-note"><b style="color:var(--shu)">${h.esc(it.t)}</b></p>` + line(h, it.jp, it.en); });
    box.appendChild(out);
  };

  // ---------- ところ ----------
  D['koto-mono-tokoro'] = (box, h) => {
    intro(box, h, 'ところ pins a moment on an action\'s timeline.');
    const out = area(box);
    picker(box, [
      { label: '〜るところ', jp: '{今|いま}から{出|で}かけるところだ。', en: 'I\'m just about to go out.', x: 150, t: 'about to' },
      { label: '〜ているところ', jp: '{今|いま}、{料理|りょうり}をしているところだ。', en: 'I\'m in the middle of cooking.', x: 300, t: 'in the middle' },
      { label: '〜たところ', jp: '{今|いま}、{帰|かえ}ってきたところだ。', en: 'I just got home.', x: 450, t: 'just finished' }
    ].map(x => ({ ...x, label: h.ruby(x.label) })), 'Moment', it => {
      out.innerHTML = svg(560, 90, `${arrowDef('ar7')}<line x1="20" y1="50" x2="540" y2="50" stroke="${C.line}" stroke-width="2" marker-end="url(#ar7)"/><rect x="200" y="42" width="200" height="16" rx="8" fill="${C.ai}" fill-opacity=".35"/>${txt(300, 80, 'the action', { fs: 12, c: C.soft })}<circle cx="${it.x}" cy="50" r="9" fill="${C.shu}"/>${txt(it.x, 28, it.t, { fs: 13, c: C.shu, w: 700 })}`, 'Timeline') + line(h, it.jp, it.en);
    });
    box.appendChild(out);
  };

  // ---------- timing ----------
  D['timing'] = (box, h) => {
    intro(box, h, 'Where does the other action fall in time?');
    const out = area(box);
    picker(box, [
      { label: '{前|まえ}に', jp: '{寝|ね}る{前|まえ}に、{歯|は}を{磨|みが}く。', en: 'Before I sleep, I brush my teeth.', a: [130, 230], b: 330 },
      { label: '{後|あと}で', jp: 'ご{飯|はん}を{食|た}べた{後|あと}で、{散歩|さんぽ}する。', en: 'After eating, I take a walk.', a: [330, 430], b: 180 },
      { label: '{間|あいだ}', jp: '{夏休|なつやす}みの{間|あいだ}、ずっと{家|いえ}にいた。', en: 'I was home the whole summer break.', a: [150, 450], b: null },
      { label: 'うちに', jp: '{暗|くら}くならないうちに、{帰|かえ}ろう。', en: 'Let\'s go home while it\'s still light.', a: [130, 260], b: 360, note: 'Do it within that window, before it changes.' }
    ].map(x => ({ ...x, label: h.ruby(x.label) })), 'Pattern', it => {
      out.innerHTML = svg(560, 80, `${arrowDef('ar8')}<line x1="20" y1="45" x2="540" y2="45" stroke="${C.line}" stroke-width="2" marker-end="url(#ar8)"/><rect x="${it.a[0]}" y="36" width="${it.a[1] - it.a[0]}" height="18" rx="9" fill="${C.shu}" fill-opacity=".85"/>${it.b ? `<rect x="${it.b - 40}" y="36" width="80" height="18" rx="9" fill="${C.ai}" fill-opacity=".45"/>${txt(it.b, 74, 'the other action', { fs: 11, c: C.soft })}` : ''}${txt((it.a[0] + it.a[1]) / 2, 26, 'main action', { fs: 11, c: C.shu })}`, 'Timeline') + (it.note ? `<p class="small mute dg-note">${h.esc(it.note)}</p>` : '') + line(h, it.jp, it.en);
    });
    box.appendChild(out);
  };

  // ---------- requests ----------
  D['requests-commands'] = (box, h) => {
    intro(box, h, 'The same request, from blunt to very polite. Slide up the ladder.');
    const L = [['{待|ま}て。', 'Wait! (an order; rough)'], ['{待|ま}って。', 'Wait. (casual, friends)'], ['{待|ま}ってください。', 'Please wait.'], ['{待|ま}ってくださいませんか。', 'Would you please wait?'], ['{待|ま}っていただけませんか。', 'Could I possibly ask you to wait?']];
    const out = area(box);
    const sl = document.createElement('div'); sl.className = 'row'; sl.innerHTML = '<span class="small mute">blunt</span><input type="range" min="0" max="4" value="2" class="sp" aria-label="Politeness"><span class="small mute">very polite</span>'; box.appendChild(sl);
    const draw = n => { out.innerHTML = svg(560, 30, L.map((_, i) => `<rect x="${20 + i * 106}" y="${24 - (i + 1) * 4}" width="96" height="${(i + 1) * 4}" rx="2" fill="${i <= n ? C.shu : C.sunk}"/>`).join(''), 'Politeness') + line(h, L[n][0], L[n][1]); };
    sl.querySelector('input').oninput = e => draw(+e.target.value);
    box.appendChild(out); draw(2);
  };

  // ---------- easy / hard ----------
  D['easy-hard'] = (box, h) => {
    intro(box, h, 'Verb stem + やすい (easy to) or にくい (hard to). The result is an い-adjective.');
    const out = area(box);
    picker(box, [
      { label: '{読|よ}みやすい', jp: 'この{本|ほん}は{読|よ}みやすい。', en: 'This book is easy to read.', p: 85 },
      { label: '{分|わ}かりにくい', jp: '{説明|せつめい}が{分|わ}かりにくい。', en: 'The explanation is hard to understand.', p: 20 },
      { label: '{使|つか}いやすい', jp: '{使|つか}いやすいペンだ。', en: 'It\'s an easy-to-use pen.', p: 80 }
    ].map(x => ({ ...x, label: h.ruby(x.label) })), 'Example', it => { out.innerHTML = svg(560, 40, `<rect x="20" y="14" width="520" height="12" rx="6" fill="${C.sunk}"/><circle cx="${20 + 5.2 * it.p}" cy="20" r="10" fill="${C.shu}"/>${txt(20, 10, 'hard', { a: 'start', fs: 11, c: C.soft })}${txt(540, 10, 'easy', { a: 'end', fs: 11, c: C.soft })}`, 'Ease') + line(h, it.jp, it.en); });
    box.appendChild(out);
  };

  // ---------- compound verbs ----------
  D['compound-verbs'] = (box, h) => {
    intro(box, h, 'Snap a verb stem onto a second verb to add a meaning. Pick a base and an add-on.');
    const B = [['{食|た}べる', '{食|た}べ'], ['{書|か}く', '{書|か}き'], ['{読|よ}む', '{読|よ}み'], ['{歩|ある}く', '{歩|ある}き']];
    const A = [['{始|はじ}める', 'start to', '{始|はじ}める'], ['{終|お}わる', 'finish', '{終|お}わる'], ['{続|つづ}ける', 'keep on', '{続|つづ}ける'], ['{直|なお}す', 'do again (fix)', '{直|なお}す'], ['きる', 'do completely', 'きる']];
    let b = 0, a = 0; const out = area(box);
    const draw = () => { const w = B[b][1] + A[a][2]; out.innerHTML = `<div class="row" style="align-items:center"><div class="jp sp dg-out" lang="ja">${h.ruby(B[b][1])}<span class="faint"> + </span><b style="color:var(--shu)">${h.ruby(A[a][2])}</b> = <b>${h.ruby(w)}</b></div>${h.sayBtn(w)}</div><p class="small mute dg-note">${h.esc(A[a][1])}</p>`; };
    picker(box, B.map((x, i) => ({ label: h.ruby(x[0]), i })), 'Base verb', it => { b = it.i; draw(); });
    picker(box, A.map((x, i) => ({ label: h.ruby(x[0]), i })), 'Add-on', it => { a = it.i; draw(); });
    box.appendChild(out); draw();
  };

  window.DIAGRAMS = D;
})();
