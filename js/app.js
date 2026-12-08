// Japanese Study Hub: views, routing, grammar, reading, listening, WaniKani sessions.
{
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = WK.LS;
const main = $('main');
const L = window.LESSONS;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sample = (a, n) => shuffle(a).slice(0, n);
const icon = { say: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>' };

// ---------- settings & grammar progress ----------
const S = Object.assign({ furi: 'unknown', knownStage: 5, rate: 0.9, voice: '', batch: 5, hideEn: true, autoplay: true, order: 'random' }, LS.get('settings', {}));
const saveS = () => LS.set('settings', S);
let done = new Set(LS.get('g.done', []));
const saveDone = () => LS.set('g.done', [...done]);
const lessonIdx = id => L.findIndex(l => l.id === id);
const nextLesson = () => L.find(l => !done.has(l.id));
// Cumulative pool: everything from lessons finished so far (plus, optionally, the one open now).
const unlocked = (extra) => L.filter(l => done.has(l.id) || l.id === extra);

let toastT; function toast(msg) { let t = document.querySelector('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); } t.textContent = msg; clearTimeout(toastT); toastT = setTimeout(() => t.remove(), 3200); }

// ---------- furigana ----------
let knownKanji = new Set();
function refreshKnown() { knownKanji = WK.ready ? WK.known(+S.knownStage).kanji : new Set(); }
function ruby(src) {
  // {base|reading} -> <ruby>; mark as known if every kanji in base is known on WaniKani
  return esc(src).replace(/\{([^|}]+)\|([^}]+)\}/g, (_, b, r) => {
    const k = [...b].filter(ch => /[一-龯々]/.test(ch));
    const known = k.length && k.every(ch => knownKanji.has(ch));
    return `<ruby class="${known ? 'k' : ''}">${b}<rt>${r}</rt></ruby>`;
  });
}
const plain = src => src.replace(/\{([^|}]+)\|[^}]+\}/g, '$1');

// ---------- speech ----------
const TTS = {
  voices: [],
  load() { if (!('speechSynthesis' in window)) return; const f = () => { TTS.voices = speechSynthesis.getVoices().filter(v => /^ja/i.test(v.lang)); }; f(); speechSynthesis.onvoiceschanged = f; },
  ok: () => 'speechSynthesis' in window,
  speak(text, btn, rate) {
    if (!TTS.ok()) { toast('Speech is not available in this browser.'); return Promise.resolve(); }
    speechSynthesis.cancel();
    return new Promise(res => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'ja-JP'; u.rate = rate || +S.rate;
      const v = TTS.voices.find(v => v.name === S.voice) || TTS.voices[0]; if (v) u.voice = v;
      if (btn) btn.classList.add('on');
      u.onend = u.onerror = () => { btn && btn.classList.remove('on'); res(); };
      speechSynthesis.speak(u);
      if (!TTS.voices.length) setTimeout(() => { if (!TTS.voices.length) toast('No Japanese voice found. Add one in your device\'s speech settings.'); }, 600);
    });
  }
};
TTS.load();
document.addEventListener('click', e => {
  const b = e.target.closest('[data-say]'); if (b) { TTS.speak(b.dataset.say, b); return; }
  const en = e.target.closest('.hide-en .en'); if (en) en.classList.toggle('show');
  const jp = e.target.closest('.jp'); if (jp) jp.classList.toggle('reveal');
});
const sayBtn = jp => `<button class="say" data-say="${esc(plain(jp))}" aria-label="Listen">${icon.say}</button>`;
const exList = list => `<ul class="ex ${S.hideEn ? 'hide-en' : ''}">${list.map(([jp, en]) => `<li>${sayBtn(jp)}<div><div class="jp">${ruby(jp)}</div><div class="en">${esc(en)}</div></div></li>`).join('')}</ul>`;

// ---------- router ----------
const routes = {};
let cleanup = null;
function go() {
  if (cleanup) { cleanup(); cleanup = null; }
  if (TTS.ok()) speechSynthesis.cancel();
  const h = (location.hash || '#home').slice(1);
  const [name, ...rest] = h.split('-');
  let view = routes[h] ? h : routes[name] ? name : 'home';
  const arg = routes[h] ? '' : rest.join('-');
  document.querySelectorAll('nav.tabs a').forEach(a => a.classList.toggle('on', a.dataset.tab === ({ lesson: 'grammar', practice: 'grammar', read: 'reading', review: 'home', lessons: 'home', extra: 'home' }[view] || view)));
  main.className = 'furi-' + S.furi;
  routes[view](arg);
  window.scrollTo(0, 0);
}
addEventListener('hashchange', go);

// ---------- home ----------
routes.home = () => {
  const nl = nextLesson();
  const wk = WK.hasToken();
  let wkHtml;
  if (!wk) wkHtml = `<div class="card"><h3>Connect WaniKani</h3><p class="mute">Add your personal API token to do your WaniKani lessons and reviews here, and to hide furigana on kanji you already know.</p><a class="btn pri" href="#settings">Add token</a></div>`;
  else if (!WK.ready) wkHtml = `<div class="card"><h3>Loading WaniKani…</h3><p class="mute" id="syncmsg">First sync downloads every subject once. Later syncs are quick.</p></div>`;
  else {
    const les = WK.lessonQueue().length, rev = WK.reviewQueue().length;
    const fc = WK.forecast(24), max = Math.max(1, ...fc), next = fc.findIndex(n => n > 0);
    const st = WK.stageCounts(), lp = WK.levelProgress();
    wkHtml = `<div class="hero">
      <a class="big les" href="#lessons" data-k="学" aria-disabled="${!les}"><span>Lessons</span><b>${les}</b><small>${les ? 'Start a batch of ' + Math.min(les, +S.batch) : 'All caught up'}</small></a>
      <a class="big rev" href="#review" data-k="復" aria-disabled="${!rev}"><span>Reviews</span><b>${rev}</b><small>${rev ? 'Start reviewing' : next >= 0 ? 'Next in ' + (next ? next + ' h' : 'under an hour') : 'None in the next day'}</small></a>
    </div>
    <div class="grid">
      <div class="card"><h3>Next 24 hours</h3><div class="bars">${fc.map((n, i) => `<div class="${n ? '' : 'z'}" style="height:${n / max * 100}%" title="${i}h: ${n}"></div>`).join('')}</div><div class="row small mute"><span>now</span><span class="sp"></span><span>${fc.reduce((a, b) => a + b, 0)} coming up</span><span class="sp"></span><span>+24h</span></div></div>
      <div class="card"><h3>Level ${lp ? lp.level : '?'}</h3>${lp ? `<div class="meter"><i style="width:${lp.total ? lp.passed / lp.total * 100 : 0}%"></i></div><p class="small mute">${lp.passed} of ${lp.total} kanji passed. ${Math.max(0, lp.need - lp.passed)} more to level up.</p>` : ''}
        <div class="stages">${[['apprentice', 'Appr.'], ['guru', 'Guru'], ['master', 'Master'], ['enlightened', 'Enl.'], ['burned', 'Burned']].map(([k, n]) => `<div><b>${st[k]}</b><span>${n}</span></div>`).join('')}</div></div>
    </div>
    <div class="row" style="margin-top:10px"><a class="btn" href="#extra">Extra study: recent items</a><span class="sp"></span><button class="btn" id="resync">Sync now</button><span class="small mute">${WK.lastSync ? 'Synced ' + new Date(WK.lastSync).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : ''}</span></div>`;
  }
  const pct = Math.round(done.size / L.length * 100);
  main.innerHTML = `<h1>${WK.user ? 'おかえり, ' + esc(WK.user.username) : 'Japanese study hub'}</h1>
    <p class="mute">Grammar, reading, listening, and your WaniKani in one place.</p>
    ${wkHtml}
    <h2>Grammar</h2>
    <div class="card"><div class="row"><div class="sp"><b>${done.size} of ${L.length} lessons done</b><div class="meter" style="margin-top:6px"><i style="width:${pct}%"></i></div></div></div>
      <p>${nl ? `Up next: <b>${esc(nl.title)}</b>` : 'You have finished every lesson in this unit.'}</p>
      <div class="row">${nl ? `<a class="btn pri" href="#lesson-${nl.id}">${done.size ? 'Continue' : 'Start lesson 1'}</a>` : ''}<a class="btn" href="#practice" ${done.size ? '' : 'aria-disabled="true"'}>Mixed practice</a></div></div>
    <h2>Practice</h2>
    <div class="grid">
      <a class="card" href="#reading" style="text-decoration:none;color:inherit"><h3>Reading</h3><p class="mute small">${unlocked().length} passages unlocked from your lessons${WK.ready ? ', plus sentences built from your WaniKani vocabulary' : ''}.</p></a>
      <a class="card" href="#listen" style="text-decoration:none;color:inherit"><h3>Listening</h3><p class="mute small">Hear a sentence, pick what it means. Only uses grammar you've finished.</p></a>
    </div>`;
  const rs = $('#resync'); if (rs) rs.onclick = () => doSync(true);
};

async function doSync(force) {
  if (!WK.hasToken()) return;
  if (!force && WK.lastSync && Date.now() - WK.lastSync < 5 * 60000) return;
  try {
    await WK.sync(m => { const el = $('#syncmsg'); if (el) el.textContent = m; });
    refreshKnown();
    if (/^#?(home)?$/.test(location.hash)) go();
  } catch (e) { toast(e.message); }
}

// ---------- grammar ----------
const UNITS = { 1: ['Unit 1: Foundations', 'Sentence core, particles, adjectives, verbs, tense, clauses'], 2: ['Unit 2: Essential grammar', 'Polite speech, questions, the て-form, potential, conditionals, giving and receiving'], 3: ['Unit 3: Special expressions', 'Causative and receptive, keigo, こと/もの/わけ, hearsay and comparisons'], 4: ['Unit 4: Advanced', 'Deeper particles, nuance, and reading native text'] };
routes.grammar = () => {
  const nl = nextLesson();
  const units = [...new Set(L.map(l => l.unit || 1))];
  main.innerHTML = `<h1>Grammar</h1>
    <p class="mute">Covers Tae Kim's Guide to Learning Japanese in order, with the core ideas Cure Dolly teaches built into every lesson. Examples, readings and practice only use grammar from lessons you've already covered, so each lesson builds on the last.</p>
    ${units.map(u => { const ls = L.filter(l => (l.unit || 1) === u); const d = ls.filter(l => done.has(l.id)).length; return `<h2>${esc((UNITS[u] || ['Unit ' + u])[0])}</h2><p class="small mute">${esc((UNITS[u] || ['', ''])[1])} · ${d} of ${ls.length} done</p>
    <ol class="lessons">${ls.map(l => { const i = L.indexOf(l); return `<li class="${done.has(l.id) ? 'done' : nl && nl.id === l.id ? 'next' : ''}"><a href="#lesson-${l.id}"><span class="num">${done.has(l.id) ? '済' : i + 1}</span><span><b>${ruby(l.title)}</b><br><span class="small mute">${esc(l.short)}</span></span><span class="small mute">${l.ex.length} ex.</span></a></li>`; }).join('')}</ol>`; }).join('')}
    <div class="row" style="margin-top:16px"><a class="btn pri" href="#practice">Mixed practice (${unlocked().length} lessons)</a></div>`;
};

routes.lesson = id => {
  const i = lessonIdx(id); if (i < 0) return routes.grammar();
  const l = L[i];
  const tk = 'https://guidetojapanese.org/learn/grammar/' + l.tk;
  const yt = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(l.dolly);
  const prevDone = L.slice(0, i).every(x => done.has(x.id));
  main.innerHTML = `<p class="small"><a href="#grammar">Grammar</a> · Lesson ${i + 1} of ${L.length}</p>
    <h1>${ruby(l.title)}</h1>
    ${prevDone ? '' : `<p class="card small">Earlier lessons aren't marked done yet. You can still study this one; its examples use their grammar.</p>`}
    ${l.core ? `<div class="card core"><h3>Core idea</h3><p>${ruby(l.core)}</p></div>` : ''}
    <div class="row" style="margin-top:12px">${l.tk ? `<a class="btn" href="${tk}" target="_blank" rel="noopener">Tae Kim's chapter</a>` : ''}${l.dolly ? `<a class="btn" href="${yt}" target="_blank" rel="noopener">Related Cure Dolly videos</a>` : ''}</div>
    <h2>Key points</h2><ul class="pts">${l.points.map(p => `<li>${ruby(p)}</li>`).join('')}</ul>
    ${l.table ? `<div class="scroll"><table class="t">${l.table.map((r, ri) => `<tr>${r.map(c => ri ? `<td class="jp" style="font-size:17px;line-height:1.9">${ruby(c)}</td>` : `<th>${esc(c)}</th>`).join('')}</tr>`).join('')}</table></div>` : ''}
    <h2>Examples</h2><p class="small mute">Tap a sentence to show its furigana, tap the English to reveal it, and press the speaker to hear it.</p>
    ${exList(l.ex)}
    <h2>Reading: ${esc(l.read.title)}</h2>${l.read.note ? `<p class="small mute">${esc(l.read.note)}</p>` : ''}
    <div class="row" style="margin-bottom:8px"><button class="btn" id="playall">${icon.say} Play the whole passage</button></div>
    ${exList(l.read.lines)}
    <h2>Check yourself</h2><div id="quiz"></div>`;
  $('#playall').onclick = async e => { for (const [jp] of l.read.lines) { if (!document.body.contains(e.target)) break; await TTS.speak(plain(jp), e.currentTarget); } };
  // lesson quiz: hand-written questions + meaning questions from this lesson's examples
  const qs = shuffle(l.quiz).concat(sample(l.ex, 4).map(ex => meaningQ(ex, l.ex)));
  runQuiz($('#quiz'), qs, score => {
    const pass = score / qs.length >= 0.75;
    return `<p><b>${score} / ${qs.length}</b> ${pass ? 'Passed. This lesson is now part of your practice pool.' : 'Aim for 75% to finish the lesson.'}</p>
      <div class="row">${pass || done.has(l.id) ? '' : '<button class="btn" data-act="retry">Try again</button>'}<button class="btn ${pass ? 'shu' : ''}" data-act="done">${done.has(l.id) ? 'Done ✓' : pass ? 'Mark lesson done' : 'Mark done anyway'}</button>${L[i + 1] ? `<a class="btn pri" href="#lesson-${L[i + 1].id}">Next lesson</a>` : ''}</div>`;
  }, act => { if (act === 'done') { done.add(l.id); saveDone(); toast('Lesson done. Its sentences now show up in practice, reading and listening.'); go(); } if (act === 'retry') go(); });
};

function meaningQ([jp, en], pool) {
  const wrong = sample(pool.filter(p => p[1] !== en).map(p => p[1]), 3);
  const o = shuffle([en, ...wrong]);
  return { q: 'What does this mean?', jp, o, a: o.indexOf(en), plainOpts: true };
}

// Generic multiple-choice runner. q.o are ruby strings unless plainOpts.
function runQuiz(box, qs, endHtml, onAct, opts = {}) {
  let i = 0, score = 0;
  const show = () => {
    if (i >= qs.length) { box.innerHTML = `<div class="card">${endHtml(score)}</div>`; box.querySelectorAll('[data-act]').forEach(b => b.onclick = () => onAct(b.dataset.act)); return; }
    const q = qs[i];
    box.innerHTML = `<div class="card"><div class="row small mute"><span>Question ${i + 1} of ${qs.length}</span><span class="sp"></span><span>${score} correct</span></div>
      ${q.audioOnly ? `<div class="row" style="margin:12px 0"><button class="btn pri" id="hear">${icon.say} Play</button><button class="btn" id="slow">Slower</button></div>` : ''}
      <div class="q">${q.audioOnly ? 'What did you hear?' : ruby(q.q)}</div>
      ${q.jp && !q.audioOnly ? `<div class="row"><div class="jp sp">${ruby(q.jp)}</div>${sayBtn(q.jp)}</div>` : ''}
      <div class="opts">${q.o.map((o, k) => `<button class="opt" data-k="${k}">${q.plainOpts ? esc(o) : `<span class="jp" style="font-size:19px;line-height:1.8">${ruby(o)}</span>`}</button>`).join('')}</div><div class="why" id="why"></div></div>`;
    if (q.audioOnly) { const play = r => TTS.speak(plain(q.jp), $('#hear'), r); $('#hear').onclick = () => play(); $('#slow').onclick = () => play(0.65); play(); }
    box.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      if (box.dataset.locked) return; box.dataset.locked = 1;
      const k = +b.dataset.k, right = k === q.a;
      if (right) score++;
      opts.onAnswer && opts.onAnswer(q, right);
      box.querySelectorAll('.opt').forEach((x, j) => { if (j === q.a) x.classList.add('right'); else if (j === k) x.classList.add('wrong'); });
      $('#why', box).innerHTML = `${q.audioOnly ? `<div class="jp">${ruby(q.jp)}</div>` : ''}${q.why ? `<p>${right ? '' : '<b>Not quite.</b> '}${ruby(q.why)}</p>` : `<p>${right ? 'Correct.' : '<b>Not quite.</b>'}</p>`}<button class="btn pri" id="nx">Next</button>`;
      $('#nx').onclick = () => { delete box.dataset.locked; i++; show(); }; $('#nx').focus();
    });
  };
  show();
}

// ---------- mixed practice (cumulative) ----------
routes.practice = () => {
  const pool = unlocked();
  if (!pool.length) { main.innerHTML = `<h1>Mixed practice</h1><div class="card empty"><p>Finish your first grammar lesson to unlock practice.</p><a class="btn pri" href="#lesson-${L[0].id}">Start lesson 1</a></div>`; return; }
  const stats = LS.get('g.stats', {});
  // weight questions you've missed more often
  const allQ = pool.flatMap(l => l.quiz.map((q, k) => ({ ...q, key: l.id + ':' + k })).concat(l.ex.map((ex, k) => ({ ...meaningQ(ex, pool.flatMap(p => p.ex)), key: l.id + ':e' + k }))));
  const weighted = allQ.map(q => ({ q, w: Math.random() * (1 + ((stats[q.key] || {}).miss || 0) * 1.5) / (1 + ((stats[q.key] || {}).hit || 0) * 0.3) })).sort((a, b) => b.w - a.w).slice(0, 15).map(x => x.q);
  main.innerHTML = `<h1>Mixed practice</h1><p class="mute">15 questions drawn from all ${pool.length} lessons you've finished. Ones you miss come back more often.</p><div id="quiz"></div>`;
  runQuiz($('#quiz'), weighted, s => `<p><b>${s} / ${weighted.length}</b></p><div class="row"><button class="btn pri" data-act="again">Another round</button><a class="btn" href="#grammar">Back to lessons</a></div>`, () => go(),
    { onAnswer: (q, right) => { const st = stats[q.key] || (stats[q.key] = { hit: 0, miss: 0 }); right ? st.hit++ : st.miss++; LS.set('g.stats', stats); } });
};

// ---------- reading ----------
function wkSentences() {
  if (!WK.ready) return [];
  const ctx = WK.contextSentences(+S.knownStage);
  return ctx;
}
routes.reading = () => {
  const pool = unlocked();
  const wkN = wkSentences().length;
  main.innerHTML = `<h1>Reading</h1><p class="mute">Passages unlock as you finish lessons. Each one only uses grammar you've already covered.</p>
    ${pool.length ? `<ol class="lessons">${pool.map(l => `<li class="done"><a href="#read-${l.id}"><span class="num">読</span><span><b>${esc(l.read.title)}</b><br><span class="small mute">After: ${esc(l.title)}</span></span><span class="small mute">${l.read.lines.length} lines</span></a></li>`).join('')}</ol>` : `<div class="card">Finish lesson 1 to unlock your first passage.</div>`}
    <h2>From your WaniKani vocabulary</h2>
    ${WK.ready ? `<div class="card"><p>${wkN} example sentences from words you've reached ${['', '', '', '', '', 'Guru', 'Master', 'Master', 'Enlightened', 'Burned'][S.knownStage] || 'Guru'} on. They can include grammar beyond your lessons.</p><a class="btn pri" href="#read-wk" ${wkN ? '' : 'aria-disabled="true"'}>Read 10 sentences</a></div>` : `<div class="card"><p class="mute">Connect WaniKani in Settings to read sentences built around the vocabulary you've learned.</p></div>`}`;
};
routes.read = id => {
  if (id === 'wk') {
    const list = sample(wkSentences(), 10);
    main.innerHTML = `<p class="small"><a href="#reading">Reading</a></p><h1>WaniKani sentences</h1><p class="mute">Each sentence comes from a vocabulary word you know. The word is shown on the right.</p>
      <ul class="ex ${S.hideEn ? 'hide-en' : ''}">${list.map(s => `<li><button class="say" data-say="${esc(s.jp)}" aria-label="Listen">${icon.say}</button><div><div class="row"><div class="jp sp">${esc(s.jp)}</div><span class="pill">${esc(s.word)}</span></div><div class="en">${esc(s.en)}</div></div></li>`).join('')}</ul>
      <div class="row" style="margin-top:14px"><button class="btn pri" id="more10">10 more</button></div>`;
    $('#more10').onclick = () => go();
    return;
  }
  const l = L.find(x => x.id === id); if (!l) return routes.reading();
  main.innerHTML = `<p class="small"><a href="#reading">Reading</a></p><h1>${esc(l.read.title)}</h1>${l.read.note ? `<p class="small mute">${esc(l.read.note)}</p>` : ''}
    <div class="row" style="margin-bottom:10px"><button class="btn pri" id="playall">${icon.say} Play all</button><span class="small mute">Tap a line for furigana, tap the English to reveal it.</span></div>${exList(l.read.lines)}`;
  $('#playall').onclick = async e => { const b = e.currentTarget; for (const [jp] of l.read.lines) { if (!document.body.contains(b)) break; await TTS.speak(plain(jp), b); } };
};

// ---------- listening ----------
routes.listen = () => {
  const pool = unlocked();
  const useWk = LS.get('listen.wk', false) && WK.ready;
  let sents = pool.flatMap(l => l.ex.concat(l.read.lines));
  if (useWk) sents = sents.concat(sample(wkSentences(), 40).map(s => [s.jp, s.en]));
  main.innerHTML = `<h1>Listening</h1><p class="mute">Press play, listen, then pick what it means. The Japanese appears after you answer.${TTS.ok() ? '' : ' <b>This browser has no speech support.</b>'}</p>
    ${WK.ready ? `<label class="row small" style="margin-bottom:10px"><input type="checkbox" id="wkmix" ${useWk ? 'checked' : ''} style="width:22px;height:22px"> Mix in sentences from my WaniKani vocabulary</label>` : ''}
    <div id="quiz"></div>`;
  const cb = $('#wkmix'); if (cb) cb.onchange = () => { LS.set('listen.wk', cb.checked); go(); };
  if (sents.length < 4) { $('#quiz').innerHTML = `<div class="card empty">Finish lesson 1 to unlock listening practice.</div>`; return; }
  const qs = sample(sents, 10).map(ex => ({ ...meaningQ(ex, sents), audioOnly: true }));
  runQuiz($('#quiz'), qs, s => `<p><b>${s} / ${qs.length}</b> understood by ear.</p><button class="btn pri" data-act="again">Another round</button>`, () => go());
};

// ---------- WaniKani sessions ----------
function charsHtml(s) {
  if (s.data.characters) return `<div class="ch" lang="ja">${esc(s.data.characters)}</div>`;
  const img = (s.data.character_images || []).find(i => i.content_type === 'image/svg+xml') || (s.data.character_images || [])[0];
  return img && /^https:\/\//.test(img.url) ? `<div class="ch"><img src="${esc(img.url)}" alt="${esc(s.data.meanings[0].meaning)}"></div>` : `<div class="ch">?</div>`;
}
const mnemonic = t => esc(t || '').replace(/&lt;(\/?)(radical|kanji|vocabulary|reading|meaning|ja)&gt;/g, (_, sl, tag) => sl ? '</span>' : `<span class="${tag}">`);
const typeName = o => ({ radical: 'Radical', kanji: 'Kanji', vocabulary: 'Vocabulary', kana_vocabulary: 'Vocabulary' }[o]);
const hasReading = s => s.object === 'kanji' || s.object === 'vocabulary';
function itemInfo(s) {
  const d = s.data;
  const comps = (d.component_subject_ids || []).map(id => WK.subjects.get(id)).filter(Boolean);
  const audio = (d.pronunciation_audios || []).find(a => a.content_type === 'audio/mpeg');
  return `<div class="info card">
    <h3>Meaning</h3><p>${esc(d.meanings.map(m => m.meaning).join(', '))}</p>
    ${d.readings ? `<h3>Reading</h3><p class="jp" style="font-size:19px">${d.readings.map(r => `<span${r.primary ? ' style="font-weight:700"' : ''}>${esc(r.reading)}</span>${r.type ? ` <span class="small mute">${esc(r.type)}</span>` : ''}`).join('、 ')}${audio && /^https:\/\//.test(audio.url) ? ` <button class="say" data-audio="${esc(audio.url)}" aria-label="Play recording">${icon.say}</button>` : ''}</p>` : ''}
    ${comps.length ? `<h3>Made of</h3><p>${comps.map(c => `<span class="pill">${esc(c.data.characters || '')} ${esc(c.data.meanings[0].meaning)}</span>`).join(' ')}</p>` : ''}
    <h3>Meaning mnemonic</h3><p class="mn">${mnemonic(d.meaning_mnemonic)}</p>${d.meaning_hint ? `<p class="mn small mute">${mnemonic(d.meaning_hint)}</p>` : ''}
    ${d.reading_mnemonic ? `<h3>Reading mnemonic</h3><p class="mn">${mnemonic(d.reading_mnemonic)}</p>${d.reading_hint ? `<p class="mn small mute">${mnemonic(d.reading_hint)}</p>` : ''}` : ''}
    ${(d.context_sentences || []).length ? `<h3>Example sentences</h3><ul class="ex">${d.context_sentences.slice(0, 3).map(c => `<li><button class="say" data-say="${esc(c.ja)}" aria-label="Listen">${icon.say}</button><div><div class="jp" style="font-size:18px;line-height:1.7">${esc(c.ja)}</div><div class="en">${esc(c.en)}</div></div></li>`).join('')}</ul>` : ''}
  </div>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-audio]'); if (b) { try { new Audio(b.dataset.audio).play(); } catch {} } });
function playAudio(s) { const a = (s.data.pronunciation_audios || []).find(a => a.content_type === 'audio/mpeg'); if (a && /^https:\/\//.test(a.url)) new Audio(a.url).play().catch(() => {}); }

// Shared quiz engine for reviews, lesson quizzes and extra study.
function srsSession({ title, items, onItemDone, endText }) {
  const qItems = items.map(({ a, s }) => ({ a, s, needM: true, needR: hasReading(s), wm: 0, wr: 0 }));
  const total = qItems.length;
  let finished = 0, correctQ = 0, askedQ = 0, active = [], waiting = S.order === 'level' ? qItems.slice().sort((x, y) => x.s.data.level - y.s.data.level) : shuffle(qItems);
  let cur = null, state = 'ask', last = null, wrapUp = false;
  const fill = () => { while (active.length < 10 && waiting.length && !wrapUp) active.push(waiting.shift()); };
  const pick = () => {
    fill();
    if (!active.length) return null;
    const it = active[Math.floor(Math.random() * active.length)];
    const kinds = [it.needM && 'meaning', it.needR && 'reading'].filter(Boolean);
    return { it, kind: kinds[Math.floor(Math.random() * kinds.length)] };
  };
  const render = () => {
    cur = pick();
    if (!cur) {
      main.innerHTML = `<div class="sess empty"><div class="stamp">済</div><h1>${esc(endText)}</h1><p>${finished} items, ${askedQ ? Math.round(correctQ / askedQ * 100) : 100}% of answers correct.</p><a class="btn pri" href="#home">Back to dashboard</a></div>`;
      return;
    }
    const { it, kind } = cur, s = it.s;
    state = 'ask';
    main.innerHTML = `<div class="sess">
      <div class="row small"><a href="#home">Quit</a><span class="sp"></span><span>${finished} / ${total} done · ${askedQ ? Math.round(correctQ / askedQ * 100) : 100}%</span><span class="sp"></span><button class="btn" id="wrap" style="min-height:34px">${wrapUp ? 'Wrapping up' : 'Wrap up'}</button></div>
      <div class="prog" style="margin-top:8px"><i style="width:${finished / total * 100}%"></i></div>
      <div class="item ${s.object}">${charsHtml(s)}</div>
      <div class="ask ${kind}">${typeName(s.object)} ${kind === 'meaning' ? 'meaning' : 'reading'}</div>
      <form id="f" autocomplete="off"><input class="ans" id="ans" ${kind === 'reading' ? 'lang="ja" placeholder="答え"' : 'placeholder="Your answer"'} autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Answer"></form>
      <div class="row" style="margin-top:10px" id="after"></div><div id="more"></div></div>`;
    const inp = $('#ans');
    if (kind === 'reading') inp.oninput = () => { const v = Kana.toKana(inp.value, false); if (v !== inp.value) inp.value = v; };
    $('#wrap').onclick = () => { wrapUp = true; waiting = []; $('#wrap').textContent = 'Wrapping up'; };
    $('#f').onsubmit = e => { e.preventDefault(); state === 'ask' ? submit() : render(); };
    inp.focus();
  };
  const submit = () => {
    const inp = $('#ans'), { it, kind } = cur;
    if (kind === 'reading') inp.value = Kana.toKana(inp.value, true);
    const r = WK.check(it.s, kind, inp.value);
    if (r.empty || r.invalid || r.other) { inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake'); if (r.other) toast(`That's a valid reading, but we want the other one.`); if (r.invalid) toast('Use kana for readings.'); return; }
    state = 'shown'; inp.readOnly = true; askedQ++;
    last = { it, kind, ok: r.ok };
    if (r.ok) {
      correctQ++; inp.classList.add('ok');
      if (kind === 'meaning') it.needM = false; else { it.needR = false; if (S.autoplay && it.s.object === 'vocabulary') playAudio(it.s); }
      if (r.close) toast('Close enough. Check the spelling.');
    } else { inp.classList.add('bad'); if (kind === 'meaning') it.wm++; else it.wr++; }
    $('#after').innerHTML = `${r.ok ? '' : '<button class="btn" id="undo" type="button">Undo (typo)</button>'}<button class="btn" id="info" type="button">Item info</button><span class="sp"></span><button class="btn pri" id="next" type="button">Next</button>`;
    $('#next').onclick = () => render();
    $('#info').onclick = () => { $('#more').innerHTML = itemInfo(it.s); };
    if (!r.ok) { $('#more').innerHTML = itemInfo(it.s); $('#undo').onclick = () => { if (kind === 'meaning') it.wm--; else it.wr--; askedQ--; state = 'ask'; inp.readOnly = false; inp.classList.remove('bad'); inp.value = ''; $('#after').innerHTML = ''; $('#more').innerHTML = ''; inp.focus(); }; }
    // item complete?
    if (!it.needM && !it.needR) {
      active = active.filter(x => x !== it); finished++;
      Promise.resolve(onItemDone(it)).catch(e => toast(e.message));
    }
  };
  render();
}

routes.review = () => {
  if (!WK.ready) { main.innerHTML = `<div class="card empty">Connect WaniKani in <a href="#settings">Settings</a> first.</div>`; return; }
  const items = WK.reviewQueue();
  if (!items.length) { main.innerHTML = `<div class="empty"><div class="stamp">済</div><h1>No reviews right now</h1><a class="btn pri" href="#home">Dashboard</a></div>`; return; }
  srsSession({ title: 'Reviews', items, endText: 'Reviews done', onItemDone: it => WK.submitReview(it.a.id, it.wm, it.wr) });
};

routes.extra = () => {
  if (!WK.ready) { main.innerHTML = `<div class="card empty">Connect WaniKani in <a href="#settings">Settings</a> first.</div>`; return; }
  const recent = [...WK.assignments.values()].filter(a => a.data.srs_stage >= 1 && a.data.srs_stage <= 4 && WK.visible(a)).map(a => ({ a, s: WK.subjects.get(a.data.subject_id) }));
  if (!recent.length) { main.innerHTML = `<div class="card empty">No apprentice items to practice yet.</div>`; return; }
  main.innerHTML = `<div class="sess"><h1>Extra study</h1><p class="mute">Practice up to 20 of your Apprentice items. Nothing is sent to WaniKani, so your SRS schedule is untouched.</p><button class="btn pri" id="go">Start</button></div>`;
  $('#go').onclick = () => srsSession({ title: 'Extra study', items: sample(recent, 20), endText: 'Extra study done', onItemDone: () => {} });
};

routes.lessons = () => {
  if (!WK.ready) { main.innerHTML = `<div class="card empty">Connect WaniKani in <a href="#settings">Settings</a> first.</div>`; return; }
  const batch = WK.lessonQueue().slice(0, +S.batch);
  if (!batch.length) { main.innerHTML = `<div class="empty"><div class="stamp">済</div><h1>No lessons available</h1><a class="btn pri" href="#home">Dashboard</a></div>`; return; }
  let i = 0;
  const show = () => {
    const { s } = batch[i];
    main.innerHTML = `<div class="sess"><div class="row small"><a href="#home">Quit</a><span class="sp"></span><span>${i + 1} / ${batch.length}</span></div>
      <div class="item ${s.object}">${charsHtml(s)}<div style="font-size:20px">${esc(s.data.meanings[0].meaning)}</div></div>
      ${itemInfo(s)}
      <div class="row" style="margin-top:14px"><button class="btn" id="prev" ${i ? '' : 'disabled'}>Back</button><span class="sp"></span><button class="btn pri" id="nxt">${i < batch.length - 1 ? 'Next' : 'Start quiz'}</button></div></div>`;
    if (S.autoplay && s.object === 'vocabulary') playAudio(s);
    $('#prev').onclick = () => { i--; show(); };
    $('#nxt').onclick = () => { if (i < batch.length - 1) { i++; show(); } else quiz(); };
  };
  const quiz = () => srsSession({ title: 'Lesson quiz', items: batch, endText: 'Lessons learned', onItemDone: it => WK.startAssignment(it.a.id) });
  show();
};

// ---------- settings ----------
routes.settings = () => {
  const voices = TTS.voices;
  main.innerHTML = `<h1>Settings</h1>
    <div class="card"><h3>WaniKani</h3>
      <p class="small mute">Create a token at <a href="https://www.wanikani.com/settings/personal_access_tokens" target="_blank" rel="noopener">WaniKani › Settings › API tokens</a>. Tick "assignments:start" and "reviews:create" so lessons and reviews can be submitted. The token is stored only in this browser and only sent to WaniKani.</p>
      ${WK.hasToken() ? `<p>Connected${WK.user ? ' as <b>' + esc(WK.user.username) + '</b>, level ' + WK.user.level : ''}.</p><div class="row"><button class="btn" id="sync">Sync now</button><button class="btn" id="disc">Disconnect</button></div>`
      : `<form id="tok" class="row"><input id="tokv" class="sp" style="min-height:44px;padding:8px 12px;border-radius:10px;border:1px solid var(--line);background:var(--bg);font-size:16px" placeholder="Paste your API token" autocomplete="off" spellcheck="false" aria-label="API token"><button class="btn pri">Connect</button></form>`}
      <p class="small mute" id="syncmsg"></p></div>
    <div class="card" style="margin-top:12px"><h3>Furigana</h3>
      <div class="field"><label for="furi">Show furigana</label><select id="furi"><option value="unknown">Only on kanji I haven't learned on WaniKani</option><option value="all">Always</option><option value="none">Never (tap a sentence to show)</option></select></div>
      <div class="field"><label for="ks">Count a kanji as learned from</label><select id="ks"><option value="1">Apprentice 1</option><option value="5">Guru</option><option value="7">Master</option><option value="8">Enlightened</option></select></div>
      <label class="row"><input type="checkbox" id="he" style="width:22px;height:22px"> Blur English until tapped</label></div>
    <div class="card" style="margin-top:12px"><h3>Listening</h3>
      <div class="field"><label for="vc">Japanese voice</label><select id="vc"><option value="">Device default</option>${voices.map(v => `<option>${esc(v.name)}</option>`).join('')}</select>${voices.length ? '' : '<span class="small mute">No Japanese voices found on this device. Install one in your system speech settings.</span>'}</div>
      <div class="field"><label for="rt">Speed: <span id="rtv"></span></label><input type="range" id="rt" min="0.6" max="1.3" step="0.05"></div>
      <button class="btn" id="test">${icon.say} Test: 今日はいい天気ですね。</button></div>
    <div class="card" style="margin-top:12px"><h3>Lessons and reviews</h3>
      <div class="field"><label for="bt">Lesson batch size</label><select id="bt">${[3, 5, 7, 10, 15].map(n => `<option>${n}</option>`).join('')}</select></div>
      <div class="field"><label for="or">Review order</label><select id="or"><option value="random">Random</option><option value="level">Lower levels first</option></select></div>
      <label class="row"><input type="checkbox" id="ap" style="width:22px;height:22px"> Play vocabulary audio after the reading</label></div>
    <div class="card" style="margin-top:12px"><h3>Grammar progress</h3><p class="small mute">${done.size} lessons marked done.</p><button class="btn" id="reset">Reset grammar progress</button></div>
    <div class="card" style="margin-top:12px"><h3>Credits</h3><p class="small">Grammar order and scope follow <a href="https://guidetojapanese.org/learn/" target="_blank" rel="noopener">Tae Kim's Guide to Learning Japanese</a> (CC BY-NC-SA 3.0). Lesson text, examples and exercises in this app are adapted for personal, non-commercial study. Video links go to <a href="https://www.youtube.com/@organicjapanesewithcuredolly" target="_blank" rel="noopener">Organic Japanese with Cure Dolly</a>. WaniKani data comes from your own account through the WaniKani API. This app is not affiliated with any of them.</p></div>`;
  const bind = (id, key, conv = v => v, prop = 'value') => { const el = $('#' + id); el[prop] = S[key]; el.onchange = () => { S[key] = conv(el[prop]); saveS(); if (key === 'knownStage') refreshKnown(); }; };
  bind('furi', 'furi'); bind('ks', 'knownStage', Number); bind('he', 'hideEn', Boolean, 'checked'); bind('vc', 'voice'); bind('bt', 'batch', Number); bind('or', 'order'); bind('ap', 'autoplay', Boolean, 'checked');
  const rt = $('#rt'); rt.value = S.rate; $('#rtv').textContent = S.rate + '×'; rt.oninput = () => { S.rate = +rt.value; $('#rtv').textContent = S.rate + '×'; saveS(); };
  $('#test').onclick = e => TTS.speak('今日はいい天気ですね。', e.currentTarget);
  $('#reset').onclick = e => { if (e.currentTarget.dataset.sure) { done = new Set(); saveDone(); LS.del('g.stats'); go(); } else { e.currentTarget.dataset.sure = 1; e.currentTarget.textContent = 'Tap again to confirm'; } };
  const tok = $('#tok');
  if (tok) tok.onsubmit = async e => { e.preventDefault(); const v = $('#tokv').value.trim(); if (!v) return; WK.setToken(v); try { await WK.sync(m => $('#syncmsg').textContent = m); refreshKnown(); toast('WaniKani connected.'); location.hash = 'home'; } catch (err) { $('#syncmsg').textContent = err.message; } };
  const sy = $('#sync'); if (sy) sy.onclick = async () => { try { await WK.sync(m => $('#syncmsg').textContent = m); refreshKnown(); $('#syncmsg').textContent = 'Up to date.'; } catch (err) { $('#syncmsg').textContent = err.message; } };
  const dc = $('#disc'); if (dc) dc.onclick = async () => { await WK.disconnect(); refreshKnown(); go(); };
};

// ---------- boot ----------
(async () => {
  go();
  await WK.loadCache(); refreshKnown();
  go();
  doSync(false);
  setInterval(() => { if (location.hash === '' || location.hash === '#home') doSync(false); }, 10 * 60000);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
}
