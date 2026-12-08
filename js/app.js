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
// studyKanji: every kanji started on WaniKani (learning or learned). Lessons lean on these and pre-teach the rest.
let studyKanji = new Set(), studyVocab = new Set(), charIndex = null;
function refreshKnown() { knownKanji = WK.ready ? WK.known(+S.knownStage).kanji : new Set(); const kn = WK.ready ? WK.known(1) : { kanji: new Set(), vocab: new Set() }; studyKanji = kn.kanji; studyVocab = kn.vocab; charIndex = null; }
const wkOn = () => WK.ready && studyKanji.size > 0;
function subjectByChars(ch) {
  if (!charIndex) { charIndex = new Map(); for (const x of WK.subjects.values()) { const c = x.data.characters; if (!c || x.data.hidden_at || x.object === 'radical') continue; const prev = charIndex.get(c); if (!prev || (prev.object === 'kanji' && x.object !== 'kanji')) charIndex.set(c, x); } }
  return charIndex.get(ch);
}
const isKanji = c => /[一-龯]/.test(c);
// a word is new if it isn't a WaniKani vocab you've started and it has a kanji you haven't started
// Words this app has taught you (new-word box of a finished lesson, or answered right in a quick drill) count as known too.
let taught = new Set(LS.get('taught', []));
const teach = words => { words.forEach(w => taught.add(w)); LS.set('taught', [...taught]); };
const taughtKanji = () => new Set([...taught].join(''));
const isNewWord = b => wkOn() && !studyVocab.has(b) && !taught.has(b) && [...b].some(c => isKanji(c) && !studyKanji.has(c));
const unknownIn = jp => { if (!wkOn()) return []; const out = new Set();
  // sentences without ruby (from WaniKani): every kanji must be one you've started
  if (!jp.includes('{')) { const tk = taughtKanji(); for (const c of jp) if (isKanji(c) && !studyKanji.has(c) && !tk.has(c)) out.add(c); return [...out]; }
  jp.replace(/\{([^|}]+)\|[^}]+\}/g, (_, b) => { if (isNewWord(b)) out.add(b); return ''; }); return [...out]; };
// Sentences built from kanji you know come first; with WaniKani connected, practice prefers ones with at most one new kanji.
const byKnown = list => wkOn() ? list.map((x, i) => [x, unknownIn(x[0]).length, i]).sort((p, q) => p[1] - q[1] || p[2] - q[2]).map(x => x[0]) : list;
// With WaniKani connected, practice uses only sentences whose words you've all started; if there are too few, the ones with the fewest new words.
const preferKnown = (list, min = 4) => { if (!wkOn()) return list; const ok = list.filter(x => !unknownIn(x[0]).length); return ok.length >= min ? ok : byKnown(list).slice(0, min); };
function wordMeaning(b) {
  const v = subjectByChars(b);
  if (v && v.object !== 'kanji') return { m: v.data.meanings[0].meaning, id: v.id };
  const parts = [...b].filter(isKanji).map(c => { const k = subjectByChars(c); return k ? c + ' ' + k.data.meanings[0].meaning.toLowerCase() : null; }).filter(Boolean);
  const k = [...b].filter(isKanji).map(subjectByChars).find(Boolean);
  return { m: v ? v.data.meanings[0].meaning : parts.join(' + '), id: k ? k.id : null };
}
// Words in a lesson that use kanji not started on WaniKani yet
function newWords(l) {
  if (!wkOn()) return [];
  const seen = new Map();
  for (const [jp] of l.ex.concat(l.read.lines)) jp.replace(/\{([^|}]+)\|([^}]+)\}/g, (_, b, r) => { if (!seen.has(b) && isNewWord(b)) seen.set(b, { b, r, ...wordMeaning(b) }); return ''; });
  return [...seen.values()];
}
function ruby(src) {
  // {base|reading} -> <ruby>; mark as known if every kanji in base is known on WaniKani
  return esc(src).replace(/\{([^|}]+)\|([^}]+)\}/g, (_, b, r) => {
    const k = [...b].filter(ch => /[一-龯々]/.test(ch));
    const known = k.length && k.every(ch => knownKanji.has(ch));
    const fresh = isNewWord(b);
    return `<ruby class="${known ? 'k' : ''}${fresh ? ' nk' : ''}"${fresh ? ` data-w="${b}" data-r="${r}"` : ''}>${b}<rt>${r}</rt></ruby>`;
  });
}
const plain = src => src.replace(/\{([^|}]+)\|[^}]+\}/g, '$1');

// ---------- speech ----------
const TTS = {
  voices: [],
  load() { if (!('speechSynthesis' in window)) return; const f = () => { TTS.voices = speechSynthesis.getVoices().filter(v => /^ja/i.test(v.lang)); }; f(); speechSynthesis.onvoiceschanged = f; },
  ok: () => 'speechSynthesis' in window,
  // Phones only allow speech after the first tap, and Safari drops a sentence started right after cancel(),
  // so: unlock on the first touch, and wait a moment after cancelling before speaking again.
  unlock() { if (TTS.unlocked || !TTS.ok() || TTS.cloudKey() || TTS.online()) return; TTS.unlocked = true; try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = 'ja-JP'; speechSynthesis.speak(u); } catch {} },
  // iPhones mute the built-in voice when the ringer is off, but not normal audio playback. So on iPhone/iPad
  // (or when chosen in Settings) sentences play as audio from an online voice, falling back to the device voice offline.
  ios: /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
  online() { return S.speech === 'online' || (S.speech !== 'device' && TTS.ios); },
  // One audio element, unlocked by the first tap, is reused for everything: iPhones then let it play later
  // (after a download, or when a quiz question opens) without another tap.
  el: null,
  silent: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=',
  element() { if (!TTS.el) { TTS.el = new Audio(); TTS.el.setAttribute('playsinline', ''); TTS.el.preload = 'auto'; } return TTS.el; },
  unlockAudio() { if (TTS.audioUnlocked) return; TTS.audioUnlocked = true; const a = TTS.element(); a.src = TTS.silent; a.play().catch(() => { TTS.audioUnlocked = false; }); },
  stop() { const a = TTS.el; if (a) { a.pause(); a.onended = a.onerror = null; } if (TTS.ok()) speechSynthesis.cancel(); document.querySelectorAll('.say.on,.btn.on').forEach(b => b.classList.remove('on')); },
  playUrl(url, btn, rate) {
    return new Promise((res, rej) => {
      const a = TTS.element(); a.pause();
      a.onended = a.onerror = null;
      a.src = url; a.preservesPitch = true; a.playbackRate = Math.min(1.3, Math.max(0.6, rate || +S.rate));
      if (btn) btn.classList.add('on');
      a.onended = () => { btn && btn.classList.remove('on'); res(); };
      a.onerror = () => { btn && btn.classList.remove('on'); rej(new Error('audio')); };
      a.play().catch(err => { btn && btn.classList.remove('on'); rej(err); });
    });
  },
  // Natural voice: Google Cloud Text-to-Speech with the learner's own key. Each sentence is recorded once and kept on the device.
  cloudKey: () => LS.get('gcloud.key', ''),
  cloudVoice: () => S.cloudVoice || 'ja-JP-Neural2-B',
  async cloudUrl(text) {
    const id = 'https://tts.local/' + encodeURIComponent(TTS.cloudVoice() + '|' + text);
    const cache = 'caches' in window ? await caches.open('jhub-tts') : null;
    let hit = cache && await cache.match(id);
    if (!hit) {
      const r = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize?key=' + encodeURIComponent(TTS.cloudKey()), { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: { text }, voice: { languageCode: 'ja-JP', name: TTS.cloudVoice() }, audioConfig: { audioEncoding: 'MP3' } }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.audioContent) throw new Error((j.error && j.error.message) || 'Google voice error ' + r.status);
      const bytes = Uint8Array.from(atob(j.audioContent), c => c.charCodeAt(0));
      hit = new Response(new Blob([bytes], { type: 'audio/mpeg' }), { headers: { 'Content-Type': 'audio/mpeg' } });
      if (cache) await cache.put(id, hit.clone());
    }
    return URL.createObjectURL(await hit.blob());
  },
  async speakCloud(text, btn, rate) { if (btn) btn.classList.add('on'); const url = await TTS.cloudUrl(text).catch(e => { btn && btn.classList.remove('on'); throw e; }); try { await TTS.playUrl(url, btn, rate); } finally { URL.revokeObjectURL(url); } },
  // Record a lesson's sentences ahead of time so they play instantly (and offline)
  prefetch(list) { if (!TTS.cloudKey()) return; (async () => { for (const t of list) { try { const u = await TTS.cloudUrl(t); URL.revokeObjectURL(u); } catch { return; } } })(); },
  speakOnline(text, btn, rate) { return TTS.playUrl('https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ja&q=' + encodeURIComponent(text.slice(0, 190)), btn, rate); },
  // Recorded audio (audio/*.mp3, made with tools/record_audio.py): the natural voice for every lesson sentence
  rec: null,
  loadRec() { if (!TTS.rec) TTS.rec = fetch('audio/index.json').then(r => r.ok ? r.json() : { files: {} }).catch(() => ({ files: {} })); return TTS.rec; },
  fnv(t) { let h = 0x811c9dc5; for (const b of new TextEncoder().encode(t)) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); },
  async speakRec(text, btn, rate) { const idx = await TTS.loadRec(); const h = TTS.fnv(text); if (!idx.files || !idx.files[h]) return false; await TTS.playUrl('audio/' + h + '.mp3', btn, rate); return true; },
  speak(text, btn, rate) {
    if (S.speech === 'device') return TTS.speakOther(text, btn, rate);
    return TTS.speakRec(text, btn, rate).then(ok => ok || TTS.speakOther(text, btn, rate), () => TTS.speakOther(text, btn, rate));
  },
  speakOther(text, btn, rate) {
    const warn = err => { if (!TTS.onlineWarned) { TTS.onlineWarned = true; toast(err && err.name === 'NotAllowedError' ? 'Tap the speaker or Play to hear it.' : err && err.message && err.message !== 'audio' ? 'Natural voice: ' + err.message : 'The online voice didn\'t load, so the phone\'s own voice is used (it\'s muted when the ringer is off).'); } };
    if (TTS.cloudKey() && S.speech !== 'device') return TTS.speakCloud(text, btn, rate).catch(err => { warn(err); return TTS.online() ? TTS.speakOnline(text, btn, rate).catch(() => TTS.speakDevice(text, btn, rate)) : TTS.speakDevice(text, btn, rate); });
    if (TTS.online()) return TTS.speakOnline(text, btn, rate).catch(err => { warn(err); return TTS.speakDevice(text, btn, rate); });
    return TTS.speakDevice(text, btn, rate);
  },
  speakDevice(text, btn, rate) {
    if (!TTS.ok()) { toast('Speech is not available in this browser.'); return Promise.resolve(); }
    const busy = speechSynthesis.speaking || speechSynthesis.pending;
    if (busy) speechSynthesis.cancel();
    return new Promise(res => {
      const go = () => {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'ja-JP'; u.rate = rate || +S.rate;
        const v = TTS.voices.find(v => v.name === S.voice) || TTS.voices.find(v => /ja[-_]JP/i.test(v.lang)) || TTS.voices[0]; if (v) u.voice = v;
        let started = false, t = 0;
        if (btn) btn.classList.add('on');
        const end = () => { clearTimeout(t); btn && btn.classList.remove('on'); res(); };
        u.onstart = () => { started = true; };
        u.onend = u.onerror = end;
        try { speechSynthesis.resume(); } catch {}
        speechSynthesis.speak(u);
        // nothing started: tell the learner once why (no Japanese voice, or the phone is on silent)
        t = setTimeout(() => { if (!started) { end(); if (!TTS.warned) { TTS.warned = true; toast(TTS.voices.length ? 'No sound? Try Settings › Listening › Voice source › Online voice, which plays even with the ringer off.' : 'No Japanese voice found. Add one in your device\'s speech settings (on iPhone: Settings › Accessibility › Spoken Content › Voices › Japanese).'); } } }, 2500);
      };
      busy ? setTimeout(go, 120) : go();
    });
  }
};
TTS.load(); TTS.loadRec();
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
['pointerdown', 'touchend', 'keydown'].forEach(ev => document.addEventListener(ev, () => { TTS.unlock(); TTS.unlockAudio(); }, { capture: true }));
document.addEventListener('click', e => {
  const b = e.target.closest('[data-say]'); if (b) { TTS.speak(b.dataset.say, b); return; }
  const nk = e.target.closest('ruby.nk'); if (nk) { const w = wordMeaning(nk.dataset.w); toast(`${nk.dataset.w}（${nk.dataset.r}）${w.m ? ': ' + w.m : ''}`); }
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
  TTS.stop();
  const h = (location.hash || '#home').slice(1);
  const [name, ...rest] = h.split('-');
  let view = routes[h] ? h : routes[name] ? name : 'home';
  const arg = routes[h] ? '' : rest.join('-');
  document.querySelectorAll('nav.tabs a').forEach(a => a.classList.toggle('on', a.dataset.tab === ({ lesson: 'grammar', practice: 'grammar', read: 'reading', review: 'home', lessons: 'home', extra: 'home', item: 'search' }[view] || view)));
  main.className = 'furi-' + S.furi;
  routes[view](arg);
  window.scrollTo(0, 0);
}
addEventListener('hashchange', go);

// ---------- study streak ----------
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
function markStudied() { const days = LS.get('days', []); const t = today(); if (days[days.length - 1] !== t) { days.push(t); LS.set('days', days.slice(-400)); } }
function streak() {
  const days = new Set(LS.get('days', [])); let n = 0; const d = new Date();
  if (!days.has(today())) d.setDate(d.getDate() - 1);
  while (days.has(d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate())) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
const searchIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';

// ---------- home: dashboard ----------
routes.home = () => {
  const nl = nextLesson();
  const hr = new Date().getHours();
  const hello = hr < 11 ? 'おはよう' : hr < 18 ? 'こんにちは' : 'こんばんは';
  const st = streak();
  const pct = Math.round(done.size / L.length * 100);
  const nlUnit = nl ? (UNITS[nl.unit || 1] || ['Unit ' + nl.unit])[0] : '';
  let wkHtml = '';
  if (!WK.hasToken()) wkHtml = `<div class="notice"><span class="sp">WaniKani isn't connected, so lessons, reviews and kanji search are off.</span><a class="btn" href="#settings">Connect in Settings</a></div>`;
  else if (!WK.ready) wkHtml = `<div class="notice"><span class="sp" id="syncmsg">Downloading your WaniKani data for the first time…</span></div>`;
  else {
    const les = WK.lessonQueue().length, rev = WK.reviewQueue().length;
    const fc = WK.forecast(24), max = Math.max(1, ...fc), next = fc.findIndex(n => n > 0);
    const s = WK.stageCounts(), lp = WK.levelProgress();
    wkHtml = `<div class="tiles">
        <a class="tile les" href="#lessons" aria-disabled="${!les}"><span class="k">Lessons</span><b>${les}</b><small>${les ? 'Next batch: ' + Math.min(les, +S.batch) : 'All caught up'}</small></a>
        <a class="tile rev" href="#review" aria-disabled="${!rev}"><span class="k">Reviews</span><b>${rev}</b><small>${rev ? 'Ready now' : next >= 0 ? 'Next in ' + (next ? next + ' h' : 'under an hour') : 'None in the next day'}</small></a>
      </div>
      <div class="g2">
        <div class="card"><div class="row"><h3 class="sp">Coming up</h3><span class="small mute">${fc.reduce((a, b) => a + b, 0)} in 24 h</span></div>
          <div class="bars" aria-label="Reviews per hour for the next 24 hours">${fc.map((n, i) => `<div class="${n ? '' : 'z'}" style="height:${n / max * 100}%" title="+${i + 1}h: ${n}"></div>`).join('')}</div>
          <div class="row small faint" style="margin-top:4px"><span>now</span><span class="sp"></span><span>+12h</span><span class="sp"></span><span>+24h</span></div></div>
        <div class="card"><div class="row"><h3 class="sp">Level ${lp ? lp.level : '?'}</h3>${lp ? `<span class="small mute">${lp.passed} / ${lp.total} kanji</span>` : ''}</div>
          ${lp ? `<div class="meter ai"><i style="width:${lp.total ? lp.passed / lp.total * 100 : 0}%"></i></div><p class="small mute" style="margin:0">${Math.max(0, lp.need - lp.passed) ? Math.max(0, lp.need - lp.passed) + ' more kanji to level up' : 'Ready to level up'}</p>` : ''}
          <div class="stages">${[['apprentice', 'Appr.'], ['guru', 'Guru'], ['master', 'Master'], ['enlightened', 'Enl.'], ['burned', 'Burned']].map(([k, n]) => `<div><b>${s[k]}</b><span>${n}</span></div>`).join('')}</div></div>
      </div>`;
  }
  main.innerHTML = `<div class="dash-head"><div class="sp"><h1>${hello}${WK.user ? '、' + esc(WK.user.username) : ''}</h1>
      <div class="row small">${WK.user ? `<span class="pill lv">WaniKani level ${esc(WK.user.level)}</span>` : ''}<span class="pill">${st ? st + '-day streak' : 'Start a streak today'}</span><span class="pill">${done.size} / ${L.length} grammar lessons</span></div></div></div>
    <a class="searchbar" href="#search">${searchIcon}<span>Search kanji, vocabulary, radicals and grammar</span></a>
    ${wkHtml}
    <h2>Grammar</h2>
    <div class="card"><div class="row"><div class="sp"><span class="small mute">${esc(nlUnit) || 'All units'}</span><h3 style="margin:2px 0 0">${nl ? ruby(nl.title) : 'Every lesson finished'}</h3>${nl ? `<span class="small mute">${esc(nl.short)}</span>` : ''}</div>
      ${nl ? `<a class="btn pri" href="#lesson-${nl.id}">${done.size ? 'Continue' : 'Start lesson 1'}</a>` : ''}</div>
      <div class="meter"><i style="width:${pct}%"></i></div><p class="small mute" style="margin:0">${pct}% of the course finished</p></div>
    <h2>Practice</h2>
    <div class="acts">
      <a class="act" href="#practice"><span class="ic">練</span><span><b>Mixed practice</b><span>${done.size ? '15 questions from ' + done.size + ' lessons' : 'Unlocks after lesson 1'}</span></span></a>
      <a class="act" href="#reading"><span class="ic">読</span><span><b>Reading</b><span>${unlocked().length} passages${WK.ready ? ' + WaniKani sentences' : ''}</span></span></a>
      <a class="act" href="#listen"><span class="ic">聴</span><span><b>Listening</b><span>Hear it, pick the meaning</span></span></a>
      ${WK.ready ? `<a class="act" href="#extra"><span class="ic">復</span><span><b>Extra study</b><span>Drill Apprentice items, no SRS change</span></span></a>` : ''}
    </div>
    ${WK.ready ? `<div class="row small faint" style="margin-top:18px"><span>${WK.lastSync ? 'WaniKani synced at ' + new Date(WK.lastSync).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : ''}</span><button class="btn quiet" id="resync" style="min-height:36px">Sync now</button></div>` : ''}`;
  const rs = $('#resync'); if (rs) rs.onclick = () => doSync(true);
};

// ---------- search ----------
let searchState = { q: '', type: 'all' };
routes.search = () => {
  main.innerHTML = `<h1>Search</h1>
    <div class="sbox">${searchIcon}<input id="sq" type="search" placeholder="漢字, かな, romaji or English" value="${esc(searchState.q)}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Search"></div>
    <div class="chips" role="group" aria-label="Filter">${[['all', 'All'], ['radical', 'Radicals'], ['kanji', 'Kanji'], ['vocabulary', 'Vocabulary'], ['grammar', 'Grammar']].map(([k, n]) => `<button class="chip" data-t="${k}" aria-pressed="${searchState.type === k}">${n}</button>`).join('')}</div>
    ${WK.ready ? '' : `<div class="notice"><span class="sp">Connect WaniKani in Settings to search radicals, kanji and vocabulary. Grammar search works now.</span><a class="btn" href="#settings">Settings</a></div>`}
    <div id="sr"></div>`;
  const inp = $('#sq'), out = $('#sr');
  const run = () => {
    searchState.q = inp.value;
    const raw = inp.value.trim(); if (!raw) { out.innerHTML = `<p class="mute small">Try 人, ひと, hito, person or "te-form".</p>`; return; }
    const ql = raw.toLowerCase(), kana = Kana.kataToHira(Kana.toKana(ql, true)), isJp = /[぀-ヿ一-龯]/.test(raw);
    const res = [];
    if (WK.ready && searchState.type !== 'grammar') {
      const asg = new Map([...WK.assignments.values()].map(a => [a.data.subject_id, a]));
      for (const s of WK.subjects.values()) {
        if (s.data.hidden_at) continue;
        const t = s.object === 'kana_vocabulary' ? 'vocabulary' : s.object;
        if (searchState.type !== 'all' && searchState.type !== t) continue;
        const d = s.data; let score = 0;
        const ch = d.characters || '';
        if (ch && ch === raw) score = 100; else if (ch && isJp && ch.includes(raw)) score = 60 - ch.length;
        if (!score && d.readings && /^[a-zぁ-ゖ]+$/.test(kana) && !/[a-z]/.test(kana)) { for (const r of d.readings) { const rr = Kana.kataToHira(r.reading); if (rr === kana) score = Math.max(score, 90); else if (rr.startsWith(kana)) score = Math.max(score, 40); } }
        if (!score && !isJp) for (const m of d.meanings.concat((d.auxiliary_meanings || []).filter(x => x.type === 'whitelist'))) { const mm = m.meaning.toLowerCase(); if (mm === ql) score = Math.max(score, 95); else if (mm.startsWith(ql)) score = Math.max(score, 50); else if (ql.length > 2 && mm.includes(ql)) score = Math.max(score, 30); }
        if (score) res.push({ s, score: score - d.level / 100, a: asg.get(s.id) });
      }
    }
    const gram = [];
    if (searchState.type === 'all' || searchState.type === 'grammar') for (const l of L) { const hay = (plain(l.title) + ' ' + l.short + ' ' + l.points.map(plain).join(' ')).toLowerCase(); if (hay.includes(ql) || (isJp && hay.includes(raw))) gram.push(l); }
    res.sort((x, y) => y.score - x.score);
    const stageName = a => !a || !a.data.unlocked_at ? 'Locked' : !a.data.started_at ? 'In lessons' : ['', 'Apprentice', 'Apprentice', 'Apprentice', 'Apprentice', 'Guru', 'Guru', 'Master', 'Enlightened', 'Burned'][a.data.srs_stage] || '';
    const glyph = s => { if (s.data.characters) return `<span class="g ${s.data.characters.length > 2 ? 'long' : ''}" lang="ja">${esc(s.data.characters)}</span>`; const img = (s.data.character_images || []).find(i => i.content_type === 'image/svg+xml'); return `<span class="g">${img && /^https:\/\//.test(img.url) ? `<img src="${esc(img.url)}" alt="">` : '?'}</span>`; };
    out.innerHTML = (gram.length ? `<h2 style="margin-top:8px">Grammar</h2><div class="results">${gram.slice(0, 12).map(l => `<a class="res grammar" href="#lesson-${l.id}"><span class="g">文</span><span><b>${ruby(l.title)}</b><span>${esc(l.short)}</span></span><span class="small faint">L${L.indexOf(l) + 1}</span></a>`).join('')}</div>` : '')
      + (res.length ? `<h2 style="margin-top:${gram.length ? 24 : 8}px">WaniKani (${res.length > 60 ? '60 of ' + res.length : res.length})</h2><div class="results">${res.slice(0, 60).map(({ s, a }) => `<a class="res ${s.object}" href="#item-${s.id}">${glyph(s)}<span><b>${esc(s.data.meanings[0].meaning)}</b><span lang="ja">${esc((s.data.readings || []).filter(r => r.primary).map(r => r.reading).join('、'))}</span></span><span class="small faint">L${s.data.level}<br>${stageName(a)}</span></a>`).join('')}</div>` : '')
      || `<p class="mute">Nothing found for “${esc(raw)}”.</p>`;
  };
  let t; inp.oninput = () => { clearTimeout(t); t = setTimeout(run, 120); };
  main.querySelectorAll('.chip').forEach(c => c.onclick = () => { searchState.type = c.dataset.t; main.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', x === c)); run(); });
  run(); if (matchMedia('(min-width:900px)').matches) inp.focus();
};

routes.item = id => {
  const s = WK.subjects.get(+id);
  if (!s) { main.innerHTML = `<p><a href="#search">Search</a></p><div class="card empty">This item isn't available. Connect WaniKani in Settings and sync.</div>`; return; }
  const a = [...WK.assignments.values()].find(x => x.data.subject_id === s.id);
  const stage = a && a.data.started_at ? ['', 'Apprentice 1', 'Apprentice 2', 'Apprentice 3', 'Apprentice 4', 'Guru 1', 'Guru 2', 'Master', 'Enlightened', 'Burned'][a.data.srs_stage] : a && a.data.unlocked_at ? 'Waiting in lessons' : 'Locked';
  const used = (s.data.amalgamation_subject_ids || []).map(i => WK.subjects.get(i)).filter(Boolean).slice(0, 24);
  main.innerHTML = `<div class="sess"><p class="small"><a href="#search">Search</a></p>
    <div class="item ${s.object}">${charsHtml(s)}<div style="font-size:18px">${esc(s.data.meanings[0].meaning)}</div></div>
    <div class="row small"><span class="pill">${typeName(s.object)}</span><span class="pill">Level ${s.data.level}</span><span class="pill lv">${stage}</span>${a && a.data.available_at && a.data.srs_stage < 9 && a.data.started_at ? `<span class="pill">Next review ${new Date(a.data.available_at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</span>` : ''}</div>
    ${itemInfo(s)}
    ${used.length ? `<h2>Used in</h2><div class="results">${used.map(u => `<a class="res ${u.object}" href="#item-${u.id}"><span class="g ${(u.data.characters || '').length > 2 ? 'long' : ''}" lang="ja">${esc(u.data.characters || '')}</span><span><b>${esc(u.data.meanings[0].meaning)}</b><span lang="ja">${esc((u.data.readings || []).filter(r => r.primary).map(r => r.reading).join('、'))}</span></span><span></span></a>`).join('')}</div>` : ''}</div>`;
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
const UNITS = { 1: ['Unit 1: Foundations', 'Sentence core, particles, adjectives, verbs, tense, clauses'], 2: ['Unit 2: Essential grammar', 'Polite speech, questions, the て-form, potential, conditionals, giving and receiving'], 3: ['Unit 3: Special expressions', 'Causative and receptive, keigo, こと/もの/わけ, hearsay and comparisons'], 4: ['Unit 4: Advanced and native reading', 'Formal style, advanced patterns, 気 expressions, deeper particles, and native text'] };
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
  const nw = newWords(l);
  main.innerHTML = `<p class="small"><a href="#grammar">Grammar</a> · Lesson ${i + 1} of ${L.length}</p>
    <h1>${ruby(l.title)}</h1>
    ${prevDone ? '' : `<p class="card small">Earlier lessons aren't marked done yet. You can still study this one; its examples use their grammar.</p>`}
    ${l.core ? `<div class="card core"><h3>Core idea</h3><p>${ruby(l.core)}</p></div>` : ''}
    <div class="row" style="margin-top:12px">${l.tk ? `<a class="btn" href="${tk}" target="_blank" rel="noopener">Tae Kim's chapter</a>` : ''}${l.dolly ? `<a class="btn" href="${yt}" target="_blank" rel="noopener">Related Cure Dolly videos</a>` : ''}</div>
    <h2>Key points</h2><ul class="pts">${l.points.map(p => `<li>${ruby(p)}</li>`).join('')}</ul>
    ${l.table ? `<div class="scroll"><table class="t">${l.table.map((r, ri) => `<tr>${r.map(c => ri ? `<td class="jp" style="font-size:17px;line-height:1.9">${ruby(c)}</td>` : `<th>${esc(c)}</th>`).join('')}</tr>`).join('')}</table></div>` : ''}
    ${nw.length ? `<h2>New words</h2><div class="card newwords"><p class="small mute" style="margin:0 0 10px">These use kanji you haven't started on WaniKani yet. Have a quick look before the examples. In sentences they're underlined; tap one to see its meaning. Once you finish this lesson (or get one right in the drill), it counts as known everywhere in the app.</p>
      <div class="nw">${nw.map(w => `<${w.id ? `a href="#item-${w.id}"` : 'div'} class="nwi"><span class="jp" lang="ja">${esc(w.b)}</span><span class="r" lang="ja">${esc(w.r)}</span><span class="m">${esc(w.m || '')}</span></${w.id ? 'a' : 'div'}>`).join('')}</div>
      ${nw.filter(w => w.m).length >= 2 ? '<div class="row" style="margin-top:12px"><button class="btn" id="nwdrill">Quick drill</button></div><div id="nwq" style="margin-top:10px"></div>' : ''}</div>` : ''}
    <h2>Examples</h2><p class="small mute">Tap a sentence to show its furigana, tap the English to reveal it, and press the speaker to hear it.${wkOn() ? ' Sentences that use only kanji you know on WaniKani come first.' : ''}</p>
    ${exList(byKnown(l.ex))}
    ${wkOn() ? `<h2>Your WaniKani sentences</h2><div class="card" id="gen"></div>` : ''}
    <h2>Reading: ${esc(l.read.title)}</h2>${l.read.note ? `<p class="small mute">${esc(l.read.note)}</p>` : ''}
    <div class="row" style="margin-bottom:8px"><button class="btn" id="playall">${icon.say} Play the whole passage</button></div>
    ${exList(l.read.lines)}
    <h2>Lesson quiz</h2><p class="small mute">Grammar, reading, listening and writing. Score 75% to finish the lesson.</p><div id="quiz"></div>`;
  if ($('#gen')) genBox(l, i);
  TTS.prefetch(l.ex.concat(l.read.lines).map(([jp]) => plain(jp)));
  const dr = $('#nwdrill'); if (dr) dr.onclick = () => {
    const ws = nw.filter(w => w.m), extra = sample([...WK.subjects.values()].filter(x => x.object === 'vocabulary'), 12).map(x => x.data.meanings[0].meaning);
    const qs = sample(ws, 8).map(w => { const o = shuffle([w.m, ...sample([...new Set(ws.map(x => x.m).concat(extra))].filter(m => m !== w.m), 3)]); return { q: 'What does this mean?', jp: `{${w.b}|${w.r}}`, o, a: o.indexOf(w.m), plainOpts: true, word: w.b }; });
    dr.remove(); runQuiz($('#nwq'), qs, sc => `<p><b>${sc} / ${qs.length}</b> new words.</p>`, () => {}, { onAnswer: (q, right) => { if (right) teach([q.word]); } });
  };
  $('#playall').onclick = async e => { for (const [jp] of l.read.lines) { if (!document.body.contains(e.target)) break; await TTS.speak(plain(jp), e.currentTarget); } };
  // lesson quiz: hand-written questions + meaning questions from this lesson's examples
  const qkey = 'quiz.lesson.' + l.id, rq = resumable(qkey, () => lessonQuiz(l)), qs = rq.qs;
  runQuiz($('#quiz'), qs, score => {
    const pass = score / qs.length >= 0.75;
    return `<p><b>${score} / ${qs.length}</b> ${pass ? 'Passed. This lesson is now part of your practice pool.' : 'Aim for 75% to finish the lesson.'}</p>
      <div class="row">${pass || done.has(l.id) ? '' : '<button class="btn" data-act="retry">Try again</button>'}<button class="btn ${pass ? 'shu' : ''}" data-act="done">${done.has(l.id) ? 'Done ✓' : pass ? 'Mark lesson done' : 'Mark done anyway'}</button>${L[i + 1] ? `<a class="btn pri" href="#lesson-${L[i + 1].id}">Next lesson</a>` : ''}</div>`;
  }, act => { if (act === 'done') { done.add(l.id); saveDone(); teach(newWords(l).map(w => w.b)); toast('Lesson done. Its sentences now show up in practice, reading and listening.'); go(); } if (act === 'retry') go(); }, { saveKey: qkey, state: rq.state });
};

// Fresh example sentences written by Claude from the learner's WaniKani words (needs a Claude API key).
const genFor = l => (LS.get('gen.' + l.id, null) || { list: [] }).list;
function genBox(l, i) {
  const box = $('#gen'), key = LS.get('ai.key', ''), list = genFor(l);
  const body = list.length
    ? `<p class="small mute" style="margin:0 0 8px">Written for you from kanji and words you've started on WaniKani, using only grammar up to this lesson. They're also used in this lesson's quiz.</p>${exList(list)}<div class="row" style="margin-top:10px"><button class="btn" id="genb">Write a new set</button></div>`
    : key && !/^sk-ant-api/.test(key.trim()) ? `<p class="small" style="margin:0">The key saved in <a href="#settings">Settings</a> isn't a Claude API key. Remove it there and paste one from platform.claude.com › API keys (it starts with sk-ant-api).</p>`
    : key ? `<p class="small mute" style="margin:0 0 10px">Get 10 new sentences for this lesson, written by Claude from the kanji and vocabulary you've started on WaniKani. Takes about half a minute and costs a few cents.</p><button class="btn pri" id="genb">Write sentences for me</button>`
    : `<p class="small mute" style="margin:0">Add a Claude API key in <a href="#settings">Settings</a> to get sentences written from your own WaniKani words.</p>`;
  box.innerHTML = body + '<p class="small" id="genmsg" style="margin:8px 0 0"></p>';
  const btn = $('#genb', box); if (!btn) return;
  btn.onclick = async () => {
    btn.disabled = true; btn.textContent = 'Writing sentences…'; $('#genmsg', box).textContent = '';
    try {
      const vocab = [...WK.assignments.values()].filter(a => a.data.srs_stage >= 1).sort((x, y) => y.data.srs_stage - x.data.srs_stage).map(a => WK.subjects.get(a.data.subject_id))
        .filter(x => x && x.object.includes('vocabulary') && !x.data.hidden_at).slice(0, 900).map(x => x.data.characters + ': ' + ((x.data.readings || []).find(r => r.primary) || { reading: '' }).reading).concat([...taught]).join(', ');
      const allowed = new Set(L.slice(0, i + 1).map(x => x.id));
      const mod = await import('./ai.js');
      const out = await mod.generateSentences({ key, lesson: plain(l.title) + ' (' + l.short + ')', points: l.points.map(plain), examples: l.ex.slice(0, 6).map(([jp]) => plain(jp)), grammarSoFar: L.slice(0, i + 1).map(x => plain(x.title) + ' (' + plain(x.short) + ')').join('; '), notYet: [...new Set(Grammar.RULES.filter(r => lessonIdx(r[0]) > i).map(r => r[1]))].join('; '), kanji: [...new Set([...studyKanji, ...taughtKanji()])].join(''), vocab });
      // keep sentences that use at most one word outside what you've started, with every kanji marked
      const ok = out.map(x => [String(x.jp || ''), String(x.en || '')]).filter(([jp, en]) => jp && en && !/[一-龯]/.test(jp.replace(/\{[^}]*\}/g, '')) && unknownIn(jp).length <= 1 && Grammar.fits(jp, allowed));
      if (!ok.length) throw new Error('None of the sentences fit your WaniKani words and the grammar you know. Try again.');
      LS.set('gen.' + l.id, { at: Date.now(), list: ok });
      genBox(l, i);
    } catch (err) { btn.disabled = false; btn.textContent = list.length ? 'Write a new set' : 'Write sentences for me'; $('#genmsg', box).textContent = 'Could not write sentences: ' + (err.message || err); }
  };
}

function meaningQ([jp, en], pool, kind) {
  const wrong = sample([...new Set(pool.filter(p => p[1] !== en).map(p => p[1]))], 3);
  const o = shuffle([en, ...wrong]);
  return { kind: kind || 'read', q: 'What does this mean?', jp, o, a: o.indexOf(en), plainOpts: true };
}
// Writing question: English prompt, learner types Japanese.
const writeQ = ([jp, en], lesson) => ({ kind: 'write', q: en, jp, lesson });

// End-of-lesson quiz: grammar questions, reading, listening and writing.
function lessonQuiz(l) {
  const pool = unlocked(l.id).flatMap(x => x.ex);
  const exs = preferKnown(genFor(l).concat(l.ex));
  const writable = exs.filter(([jp]) => plain(jp).length <= 16 && !/[ァ-ヴ]{3,}/.test(plain(jp)));
  const [r1, r2, a1, a2] = sample(exs, 4);
  return [
    ...sample(l.quiz, 3),
    meaningQ(r1, pool), meaningQ(r2, pool),
    { ...meaningQ(a1, pool, 'listen'), audioOnly: true }, { ...meaningQ(a2, pool, 'listen'), audioOnly: true },
    ...sample(writable.length >= 2 ? writable : exs, 2).map(ex => writeQ(ex, l))
  ];
}

// Accept kanji or kana for every ruby segment, optional punctuation, and a dropped leading 私は/僕は.
const normJp = s => Kana.kataToHira(s.normalize('NFKC')).replace(/[\s。、．，,.!！?？「」『』〜~ー]/g, '');
function writeMatches(answer, model) {
  const a = normJp(Kana.toKana(answer, true));
  if (!a) return false;
  const reEsc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  let pat = '', last = 0; const src = model;
  src.replace(/\{([^|}]+)\|([^}]+)\}/g, (m, b, r, off) => { pat += reEsc(normJp(src.slice(last, off))) + '(?:' + reEsc(normJp(b)) + '|' + reEsc(normJp(r)) + ')'; last = off + m.length; return m; });
  pat += reEsc(normJp(src.slice(last)));
  const full = new RegExp('^' + pat + '$');
  if (full.test(a)) return true;
  const dropTopic = pat.replace(/^\(\?:(私|僕|俺)\|[^)]*\)は/, '');
  return dropTopic !== pat && new RegExp('^' + dropTopic + '$').test(a);
}

async function aiGrade(q, answer) {
  const key = LS.get('ai.key', '');
  if (!key) return null;
  const mod = await import('./ai.js');
  const known = unlocked(q.lesson.id).map(x => plain(x.title)).join('; ');
  return mod.grade({ key, english: q.q, model: plain(q.jp), answer, lesson: plain(q.lesson.title), known });
}

// Quiz runner: multiple choice (reading, listening, grammar) and written answers.
// Quizzes keep their place: progress is saved after every question, so leaving (Settings, another tab, closing the app) and coming back resumes it.
const qSer = q => { const o = { ...q }; if (o.lesson) { o.lessonId = o.lesson.id; delete o.lesson; } return o; };
const qDe = q => q.lessonId ? { ...q, lesson: L.find(l => l.id === q.lessonId) } : q;
function resumable(key, make) {
  const st = LS.get(key, null);
  if (st && Array.isArray(st.orig) && Array.isArray(st.queue) && st.i < st.queue.length) return { qs: st.orig.map(qDe), state: st };
  LS.del(key); return { qs: make(), state: null };
}
function runQuiz(box, qs0, endHtml, onAct, opts = {}) {
  let i = 0, score = 0;
  let qs = qs0.slice(); // questions put off with "Retry later" are added to the end of this queue
  const st = opts.state;
  if (st) { qs = st.queue.map(qDe); i = st.i; score = st.score; }
  const save = () => { if (opts.saveKey) LS.set(opts.saveKey, { orig: qs0.map(qSer), queue: qs.map(qSer), i, score }); };
  const label = { read: 'Reading', listen: 'Listening', write: 'Writing' };
  const finish = right => { if (right) score++; markStudied(); opts.onAnswer && opts.onAnswer(qs[i], right); };
  // after a wrong answer: "Mark as right" counts it as correct; "Retry later" takes the miss back and asks it again at the end
  const wrongActs = (q, onRight) => {
    const ov = $('#ovr', box), lt = $('#later', box);
    const clear = () => { ov && ov.remove(); lt && lt.remove(); };
    if (ov) ov.onclick = () => { score++; opts.onAnswer && opts.onAnswer(q, true); clear(); onRight(); };
    if (lt) lt.onclick = () => { qs.push(q); clear(); delete box.dataset.locked; i++; show(); };
  };
  box.addEventListener('click', e => { if (e.target.closest('[data-restart]')) { LS.del(opts.saveKey); go(); } });
  const nextBtn = () => { const b = $('#nx', box); b.onclick = () => { delete box.dataset.locked; i++; show(); }; b.focus(); };
  const show = () => {
    if (i >= qs.length) { if (opts.saveKey) LS.del(opts.saveKey); box.innerHTML = `<div class="card">${endHtml(score)}</div>`; box.querySelectorAll('[data-act]').forEach(b => b.onclick = () => onAct(b.dataset.act)); return; }
    const q = qs[i];
    save();
    const head = `<div class="row small mute"><span>Question ${i + 1} of ${qs.length}${q.kind ? ' · ' + label[q.kind] : ''}</span><span class="sp"></span><span>${score} correct</span>${opts.saveKey && (st || i) ? '<button class="btn quiet" data-restart style="min-height:30px;padding:0 10px">Start over</button>' : ''}</div><div class="prog" style="margin-top:6px"><i style="width:${i / qs.length * 100}%"></i></div>`;
    if (q.kind === 'write') {
      box.innerHTML = `<div class="card">${head}<div class="q">Write this in Japanese:</div><p style="font-size:1.1em">“${esc(q.q)}”</p>
        <form id="wf" class="ansrow" autocomplete="off"><input class="ans jpin" id="wa" inputmode="text" enterkeyhint="go" placeholder="日本語で (romaji turns into kana)" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Your answer"><button class="btn pri go" aria-label="Submit"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>
        <p class="small faint" style="margin:8px 0 0">Kanji or kana are both fine. You can leave out 私は.</p><div class="why" id="why"></div></div>`;
      const inp = $('#wa', box);
      inp.oninput = () => { const v = Kana.toKana(inp.value, false); if (v !== inp.value) inp.value = v; };
      $('#wf', box).onsubmit = async e => {
        e.preventDefault(); if (box.dataset.locked) return;
        inp.value = Kana.toKana(inp.value, true);
        const ans = inp.value.trim(); if (!ans) { inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake'); return; }
        box.dataset.locked = 1; inp.readOnly = true;
        const why = $('#why', box);
        const model = `<p class="small mute" style="margin:8px 0 2px">Model answer</p><div class="row"><div class="jp sp">${ruby(q.jp)}</div>${sayBtn(q.jp)}</div>`;
        if (writeMatches(ans, q.jp)) { inp.classList.add('ok'); finish(true); why.innerHTML = `<p><b>Correct.</b></p>${model}<button class="btn pri" id="nx">Next</button>`; nextBtn(); return; }
        let g = null;
        if (LS.get('ai.key', '')) { why.innerHTML = `<p class="mute">Checking your answer…</p>`; try { g = await aiGrade(q, ans); } catch (err) { why.innerHTML = `<p class="small mute">AI check failed: ${esc(err.message || err)}</p>`; } }
        if (g && g.acceptable) {
          inp.classList.add('ok'); finish(true);
          why.innerHTML = `<p><b>Correct.</b>${g.natural ? '' : ' It works, but a native speaker would more likely say:'}</p>${!g.natural && g.better ? `<div class="row"><div class="jp sp" lang="ja">${esc(g.better)}</div><button class="say" data-say="${esc(g.better)}" aria-label="Listen">${icon.say}</button></div>` : ''}${g.note ? `<p class="small">${esc(g.note)}</p>` : ''}${model}<button class="btn pri" id="nx">Next</button>`;
          nextBtn(); return;
        }
        inp.classList.add('bad'); inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake');
        why.innerHTML = `<p><b>Not quite.</b>${g && g.note ? ' ' + esc(g.note) : ''}</p>${g && g.better ? `<div class="row"><div class="jp sp" lang="ja">${esc(g.better)}</div><button class="say" data-say="${esc(g.better)}" aria-label="Listen">${icon.say}</button></div>` : ''}${model}
          ${g ? '' : `<p class="small mute">${LS.get('ai.key', '') ? '' : 'Your answer may still be fine. Add a Claude API key in Settings to have any phrasing checked.'}</p>`}
          <div class="row"><button class="btn" id="ovr">Mark as right</button><button class="btn" id="later">Retry later</button><span class="sp"></span><button class="btn pri" id="nx">Next</button></div>`;
        finish(false); wrongActs(q, () => inp.classList.replace('bad', 'ok')); nextBtn();
      };
      inp.focus();
      return;
    }
    box.innerHTML = `<div class="card">${head}
      ${q.audioOnly ? `<div class="row" style="margin:14px 0 4px"><button class="btn pri" id="hear">${icon.say} Play</button><button class="btn" id="slow">Slower</button></div>` : ''}
      <div class="q">${q.audioOnly ? 'What did you hear?' : ruby(q.q)}</div>
      ${q.jp && !q.audioOnly ? `<div class="row"><div class="jp sp">${ruby(q.jp)}</div>${sayBtn(q.jp)}</div>` : ''}
      <div class="opts">${q.o.map((o, k) => `<button class="opt" data-k="${k}">${q.plainOpts ? esc(o) : `<span class="jp" style="font-size:1.1em;line-height:1.8">${ruby(o)}</span>`}</button>`).join('')}</div><div class="why" id="why"></div></div>`;
    if (q.audioOnly) { const play = r => TTS.speak(plain(q.jp), $('#hear', box), r); $('#hear', box).onclick = () => play(); $('#slow', box).onclick = () => play(0.65); play(); }
    box.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      if (box.dataset.locked) return; box.dataset.locked = 1;
      const k = +b.dataset.k, right = k === q.a;
      finish(right);
      box.querySelectorAll('.opt').forEach((x, j) => { if (j === q.a) x.classList.add('right'); else if (j === k) x.classList.add('wrong'); });
      $('#why', box).innerHTML = `${q.audioOnly ? `<div class="row"><div class="jp sp">${ruby(q.jp)}</div>${sayBtn(q.jp)}</div>` : ''}${q.why ? `<p>${right ? '' : '<b>Not quite.</b> '}${ruby(q.why)}</p>` : `<p>${right ? '<b>Correct.</b>' : '<b>Not quite.</b>'}</p>`}<div class="row">${right ? '' : '<button class="btn" id="ovr">Mark as right</button><button class="btn" id="later">Retry later</button>'}<span class="sp"></span><button class="btn pri" id="nx">Next</button></div>`;
      if (!right) wrongActs(q, () => { b.classList.replace('wrong', 'right'); });
      nextBtn();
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
  const allQ = pool.flatMap(l => l.quiz.map((q, k) => ({ ...q, key: l.id + ':' + k })).concat(l.ex.map((ex, k) => [ex, k]).filter(([ex]) => !wkOn() || !unknownIn(ex[0]).length).map(([ex, k]) => ({ ...meaningQ(ex, pool.flatMap(p => p.ex)), key: l.id + ':e' + k }))));
  const rq = resumable('quiz.practice', () => allQ.map(q => ({ q, w: Math.random() * (1 + ((stats[q.key] || {}).miss || 0) * 1.5) / (1 + ((stats[q.key] || {}).hit || 0) * 0.3) })).sort((a, b) => b.w - a.w).slice(0, 15).map(x => x.q)), weighted = rq.qs;
  main.innerHTML = `<h1>Mixed practice</h1><p class="mute">15 questions drawn from all ${pool.length} lessons you've finished. Ones you miss come back more often.</p><div id="quiz"></div>`;
  runQuiz($('#quiz'), weighted, s => `<p><b>${s} / ${weighted.length}</b></p><div class="row"><button class="btn pri" data-act="again">Another round</button><a class="btn" href="#grammar">Back to lessons</a></div>`, () => go(),
    { saveKey: 'quiz.practice', state: rq.state, onAnswer: (q, right) => { const st = stats[q.key] || (stats[q.key] = { hit: 0, miss: 0 }); right ? st.hit++ : st.miss++; LS.set('g.stats', stats); } });
};

// ---------- reading ----------
function wkSentences() {
  if (!WK.ready) return [];
  // only sentences whose grammar you've finished in the grammar course; more unlock as you go
  return WK.contextSentences(+S.knownStage).filter(x => Grammar.fits(x.jp, done) && !unknownIn(x.jp).length);
}
routes.reading = () => {
  const pool = unlocked();
  const wkN = wkSentences().length;
  main.innerHTML = `<h1>Reading</h1><p class="mute">Passages unlock as you finish lessons. Each one only uses grammar you've already covered.</p>
    ${pool.length ? `<ol class="lessons">${pool.map(l => `<li class="done"><a href="#read-${l.id}"><span class="num">読</span><span><b>${esc(l.read.title)}</b><br><span class="small mute">After: ${esc(l.title)}</span></span><span class="small mute">${l.read.lines.length} lines</span></a></li>`).join('')}</ol>` : `<div class="card">Finish lesson 1 to unlock your first passage.</div>`}
    <h2>From your WaniKani vocabulary</h2>
    ${WK.ready ? `<div class="card"><p>${wkN} example sentences from words you've reached ${['', '', '', '', '', 'Guru', 'Master', 'Master', 'Enlightened', 'Burned'][S.knownStage] || 'Guru'} on. Only sentences that use grammar you've finished are shown, so more unlock as you complete lessons.</p><a class="btn pri" href="#read-wk" ${wkN ? '' : 'aria-disabled="true"'}>Read 10 sentences</a></div>` : `<div class="card"><p class="mute">Connect WaniKani in Settings to read sentences built around the vocabulary you've learned.</p></div>`}`;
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
  if (wkOn()) sents = sents.filter(x => !unknownIn(x[0]).length);
  if (sents.length < 4 && wkOn()) { $('#quiz').innerHTML = `<div class="card empty">Not enough sentences use only words you know yet. Finish more lessons here or learn more on WaniKani, and listening practice fills up.</div>`; return; }
  if (sents.length < 4) { $('#quiz').innerHTML = `<div class="card empty">Finish lesson 1 to unlock listening practice.</div>`; return; }
  const rq = resumable('quiz.listen', () => sample(sents, 10).map(ex => ({ ...meaningQ(ex, sents, 'listen'), audioOnly: true }))), qs = rq.qs;
  runQuiz($('#quiz'), qs, s => `<p><b>${s} / ${qs.length}</b> understood by ear.</p><button class="btn pri" data-act="again">Another round</button>`, () => go(), { saveKey: 'quiz.listen', state: rq.state });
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
  // half-answered items (meaning done, reading not yet, and misses) are remembered if you leave and come back
  const pkey = 'srs.partial.' + title, partial = LS.get(pkey, {});
  const savePartial = () => { const o = {}; for (const x of qItems) if (x.seen && (x.needM || x.needR)) o[x.a.id] = { needM: x.needM, needR: x.needR, wm: x.wm, wr: x.wr }; LS.set(pkey, o); };
  const qItems = items.map(({ a, s }) => ({ a, s, needM: true, needR: hasReading(s), wm: 0, wr: 0, ...(partial[a.id] ? { ...partial[a.id], seen: true } : {}) }));
  const total = qItems.length;
  let finished = 0, correctQ = 0, askedQ = 0, active = [], waiting = S.order === 'level' ? qItems.slice().sort((x, y) => x.s.data.level - y.s.data.level) : shuffle(qItems);
  waiting.sort((x, y) => (y.seen ? 1 : 0) - (x.seen ? 1 : 0)); // finish half-answered items first
  let cur = null, state = 'ask', last = null, wrapUp = false;
  const wrapNote = () => wrapUp ? `<p class="notice small" style="margin:10px 0 0"><b>Wrapping up: ${active.length} ${active.length === 1 ? 'item' : 'items'} left</b></p>` : '';
  const refreshWrap = () => { const n = $('#wrapnote'); if (n) n.innerHTML = wrapNote(); };
  const fill = () => { while (active.length < 10 && waiting.length && !wrapUp) active.push(waiting.shift()); };
  const pick = () => {
    fill();
    if (!active.length) return null;
    const pool = active.length > 1 && last ? active.filter(x => x !== last.it) : active; // never the same item twice in a row
    const it = pool[Math.floor(Math.random() * pool.length)];
    const kinds = [it.needM && 'meaning', it.needR && 'reading'].filter(Boolean);
    return { it, kind: kinds[Math.floor(Math.random() * kinds.length)] };
  };
  const render = () => {
    cur = pick();
    if (!cur) {
      main.innerHTML = `<div class="sess empty"><div class="stamp">済</div><h1>${esc(endText)}</h1>${wrapUp && finished < total ? `<p class="mute">Wrapped up. ${total - finished === 1 ? 'The other item is' : 'The other ' + (total - finished) + ' are'} still waiting for next time.</p>` : ''}<p>${finished} ${finished === 1 ? 'item' : 'items'}, ${askedQ ? Math.round(correctQ / askedQ * 100) : 100}% of answers correct.</p><a class="btn pri" href="#home">Back to dashboard</a></div>`;
      return;
    }
    const { it, kind } = cur, s = it.s;
    state = 'ask';
    main.innerHTML = `<div class="sess">
      <div class="row small"><a href="#home">Quit</a><span class="sp"></span><span>${finished} / ${total} done · ${askedQ ? Math.round(correctQ / askedQ * 100) : 100}%</span><span class="sp"></span><button class="btn" id="wrap" style="min-height:34px" ${wrapUp ? 'aria-pressed="true"' : ''}>${wrapUp ? 'Wrapping up' : 'Wrap up'}</button></div>
      <div class="prog" style="margin-top:8px"><i style="width:${finished / total * 100}%"></i></div>
      <div id="wrapnote">${wrapNote()}</div>
      <div class="item ${s.object}">${charsHtml(s)}</div>
      <div class="ask ${kind}">${typeName(s.object)} ${kind === 'meaning' ? 'meaning' : 'reading'}</div>
      <form id="f" class="ansrow" autocomplete="off"><input class="ans${kind === 'reading' ? ' jpin' : ''}" id="ans" inputmode="text" enterkeyhint="go" placeholder="${kind === 'reading' ? '答え' : 'Your answer'}" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Answer"><button class="btn pri go" id="go" aria-label="Submit"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>
      <div class="row" style="margin-top:10px" id="after"></div><div id="more"></div></div>`;
    const inp = $('#ans');
    if (kind === 'reading') inp.oninput = () => { const v = Kana.toKana(inp.value, false); if (v !== inp.value) inp.value = v; };
    // Wrap up: stop pulling in new items and drop the ones not answered yet; finish only the started ones.
    // The item on screen and any item with one half already answered stay; everything else waits for next time.
    $('#wrap').onclick = () => {
      if (wrapUp) return;
      wrapUp = true; waiting = []; active = active.filter(x => x.seen || x === cur.it);
      $('#wrap').textContent = 'Wrapping up'; $('#wrap').setAttribute('aria-pressed', 'true'); refreshWrap();
    };
    $('#f').onsubmit = e => { e.preventDefault(); state === 'ask' ? submit() : render(); };
    inp.focus();
  };
  const submit = () => {
    const inp = $('#ans'), { it, kind } = cur;
    if (kind === 'reading') inp.value = Kana.toKana(inp.value, true);
    const r = WK.check(it.s, kind, inp.value);
    if (r.empty || r.invalid || r.other || r.retry) { inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake'); if (r.retry) toast(r.retry); if (r.other) toast(`That's a valid reading, but we want the other one.`); if (r.invalid) toast('Use kana for readings.'); return; }
    state = 'shown'; inp.readOnly = true; askedQ++; markStudied(); it.seen = true; $('#go').setAttribute('aria-label', 'Next');
    last = { it, kind, ok: r.ok };
    savePartial();
    const complete = () => { savePartial(); if (!it.needM && !it.needR && active.includes(it)) { active = active.filter(x => x !== it); finished++; refreshWrap(); Promise.resolve(onItemDone(it)).catch(e => toast(e.message)); } };
    const markRight = () => {
      correctQ++;
      if (kind === 'meaning') it.needM = false; else { it.needR = false; if (S.autoplay && it.s.object === 'vocabulary') playAudio(it.s); }
    };
    if (r.ok) {
      inp.classList.add('ok'); markRight();
      if (r.close) toast('Close enough. Check the spelling.');
    } else { inp.classList.add('bad'); if (kind === 'meaning') it.wm++; else it.wr++; }
    $('#after').innerHTML = `${r.ok ? '' : '<button class="btn" id="mright" type="button">Mark as right</button><button class="btn" id="undo" type="button">Retry now</button><button class="btn" id="later" type="button">Retry later</button>'}<button class="btn" id="info" type="button">Item info</button><span class="sp"></span><button class="btn pri" id="next" type="button">Next</button>`;
    $('#next').onclick = () => render();
    $('#info').onclick = () => { $('#more').innerHTML = itemInfo(it.s); };
    if (!r.ok) {
      $('#more').innerHTML = itemInfo(it.s);
      const unwrong = () => { if (kind === 'meaning') it.wm--; else it.wr--; };
      // Mark as right: count it as correct, like an override
      $('#mright').onclick = () => { unwrong(); markRight(); inp.classList.replace('bad', 'ok'); ['mright', 'undo', 'later'].forEach(id => $('#' + id).remove()); complete(); };
      // Retry now: forget this answer and type again
      $('#undo').onclick = () => { unwrong(); askedQ--; state = 'ask'; inp.readOnly = false; inp.classList.remove('bad'); inp.value = ''; $('#after').innerHTML = ''; $('#more').innerHTML = ''; $('#go').setAttribute('aria-label', 'Submit'); inp.focus(); };
      // Retry later: forget this answer; the question comes back later in the session
      $('#later').onclick = () => { unwrong(); askedQ--; render(); };
    }
    complete();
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

// ---------- display settings (theme, mode, fonts, language, text size, contrast, motion: js/prefs.js) ----------
const D = PREFS.D;
const DGROUPS = [['theme', 'Mode', [['', 'Auto'], ['light', 'Light'], ['dark', 'Dark']]], ['text', 'Text size', [['', 'Standard'], ['1', 'Large'], ['2', 'Larger']]], ['contrast', 'Contrast', [['', 'Standard'], ['high', 'High']]], ['motion', 'Motion', [['', 'Auto'], ['reduce', 'Reduce']]]];
const JA = document.documentElement.lang === 'ja';
const seg = (k, n, opts) => `<div class="field" style="margin:6px 0"><span style="font-weight:600;font-size:14px">${n}</span><div class="seg" role="group" aria-label="${n}">${opts.map(([v, t]) => `<button data-d="${k}" data-v="${v}" aria-pressed="${(D[k] || '') === v}">${t}</button>`).join('')}</div></div>`;

// a sync link from another device: open Settings ready to join
routes.link = id => { sessionStorage.setItem('joinCode', id); location.replace('#settings'); };
// ---------- settings ----------
routes.settings = () => {
  const voices = TTS.voices;
  const hasKey = !!LS.get('ai.key', '');
  main.innerHTML = `<h1>Settings</h1>
    <div class="card" id="synccard"><h3>Sync across devices</h3>
      ${Sync.on() ? `<p class="small mute" style="margin:0 0 8px">Your lessons, quiz progress, settings and keys sync between your devices automatically. They're stored encrypted with your passphrase in a private GitHub Gist.</p>
        <div class="field"><label>Link for your other devices</label><div class="row"><input class="tok sp" id="synclink" readonly value="${esc(Sync.link())}"><button class="btn" id="synccopy" type="button">Copy</button></div><span class="small faint">Open it on your phone or other computer and enter your passphrase. That's all: your WaniKani, Claude and voice keys come along.</span></div>
        <div class="row"><span class="small faint sp" id="syncstat">${esc(Sync.status() || (LS.get('sync.last', 0) ? 'Last synced ' + new Date(LS.get('sync.last', 0)).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : ''))}</span><button class="btn" id="syncnow" type="button">Sync now</button><button class="btn quiet" id="syncoff" type="button">Stop on this device</button></div>`
      : `<p class="small mute" style="margin:0 0 10px">Set this up once and your lessons, quiz progress, settings and keys follow you to every device. Everything is encrypted with your passphrase before it leaves this device and kept in a private GitHub Gist in your account.</p>
        <details ${sessionStorage.getItem('joinCode') ? '' : 'open'}><summary>First device: set up sync</summary>
          <p class="small mute" style="margin-top:8px">1. <a href="https://github.com/settings/tokens/new?scopes=gist&description=Japanese%20Study%20Hub%20sync" target="_blank" rel="noopener">Create a GitHub token</a> (only "gist" is ticked; set no expiration if you like), then paste it here.<br>2. Choose a passphrase you'll remember. You'll type it once on each device.</p>
          <form id="syncnew" class="grid"><input class="tok" id="sgt" type="password" placeholder="GitHub token (ghp_…)" autocomplete="off" spellcheck="false"><input class="tok" id="sgp" type="password" placeholder="Passphrase (8+ characters)" autocomplete="new-password"><button class="btn pri">Turn on sync</button></form></details>
        <details ${sessionStorage.getItem('joinCode') ? 'open' : ''} style="margin-top:8px"><summary>Another device: join</summary>
          <form id="syncjoin" class="grid" style="margin-top:8px"><input class="tok" id="sjc" placeholder="Sync link or code" autocomplete="off" spellcheck="false" value="${esc(sessionStorage.getItem('joinCode') || '')}"><input class="tok" id="sjp" type="password" placeholder="Passphrase" autocomplete="current-password"><button class="btn pri">Join</button></form></details>
        <p class="small" id="syncstat" style="margin:8px 0 0"></p>`}</div>
    <div class="card"><h3>Language</h3>
      <div class="grid">${seg('lang', 'Interface language', [['', 'English'], ['ja', '日本語']])}</div>
      <p class="small faint" style="margin:4px 0 0">Lesson explanations and English translations stay in English so you can still follow them.</p></div>
    <div class="card set"><h3>Theme</h3>
      <div class="swatches" role="group" aria-label="Theme">${PREFS.THEMES.map(([id, en, ja, c]) => `<button class="swatch" data-pal="${id}" aria-pressed="${(D.pal || '') === id}"><span class="dots">${c.map(x => `<i style="background:${x}"></i>`).join('')}</span><span>${en}</span>${document.documentElement.lang === 'ja' ? '' : `<small lang="ja">${ja}</small>`}</button>`).join('')}</div>
      <div class="grid" style="margin-top:8px">${DGROUPS.map(g => seg(...g)).join('')}</div>
      <p class="small faint" style="margin:4px 0 0">Auto follows your device settings.</p></div>
    <div class="card set"><h3>Fonts</h3>
      <div class="field"><label for="fui">Interface font</label><select id="fui">${PREFS.FONTS.ui.map(([id, n]) => `<option value="${id}">${n}</option>`).join('')}</select></div>
      <div class="field"><label for="fjp">Japanese font</label><select id="fjp">${PREFS.FONTS.jp.map(([id, n]) => `<option value="${id}">${n}</option>`).join('')}</select><p class="jp fontpre" lang="ja">日本語を毎日勉強しています。漢字、ひらがな、カタカナ。</p></div></div>
    <div class="card set"><h3>WaniKani</h3>
      ${WK.hasToken() ? `<p>${JA ? (WK.user ? '<b>' + esc(WK.user.username) + '</b> として接続中(レベル' + esc(WK.user.level) + ')。' : '接続中。') : 'Connected' + (WK.user ? ' as <b>' + esc(WK.user.username) + '</b>, level ' + esc(WK.user.level) : '') + '.'}</p><div class="row"><button class="btn" id="sync">Sync now</button><button class="btn" id="disc">Disconnect</button></div>`
      : `<p class="small mute">${JA ? '<a href="https://www.wanikani.com/settings/personal_access_tokens" target="_blank" rel="noopener">WaniKani › Settings › API tokens</a> で個人用アクセストークンを作成してください。レッスンと復習の結果をWaniKaniに送るため、<b>assignments:start</b> と <b>reviews:create</b> にチェックを入れてください。' : 'Create a personal access token at <a href="https://www.wanikani.com/settings/personal_access_tokens" target="_blank" rel="noopener">WaniKani › Settings › API tokens</a>. Tick <b>assignments:start</b> and <b>reviews:create</b> so lessons and reviews are sent back to WaniKani.'}</p>
        <form id="tok" class="row"><input id="tokv" class="tok sp" placeholder="Paste your WaniKani API token" autocomplete="off" spellcheck="false" aria-label="WaniKani API token"><button class="btn pri">Connect</button></form>`}
      <p class="small faint" id="syncmsg" style="margin:8px 0 0">The token stays on this device and is only sent to WaniKani.</p></div>
    <div class="card set"><h3>Writing answers (optional AI check)</h3>
      <p class="small mute">${JA ? '作文の答えは、まず内蔵の解答と照合します。Claude APIキーがあれば、それ以外の答えもClaudeが確認し、正しい言い方ならどれでも正解にして、より自然な言い方があれば提案します。1回のチェックは1セント未満です。キーは<a href="https://platform.claude.com/settings/keys" target="_blank" rel="noopener">Claude Console</a>で取得できます。' : 'Written answers are first checked against built-in answers. With a Claude API key, anything else is checked by Claude, which accepts any correct phrasing and suggests a more natural one when needed. Each check costs well under a cent. Get a key from the <a href="https://platform.claude.com/settings/keys" target="_blank" rel="noopener">Claude Console</a>.'}</p>
      ${hasKey ? `<div class="row"><span class="sp">${/^sk-ant-api/.test(LS.get('ai.key', '').trim()) ? 'Key saved on this device.' : '<b>The saved key isn\'t a Claude API key.</b> Remove it and paste one that starts with sk-ant-api.'}</span><button class="btn" id="aidel">Remove key</button></div>` : `<form id="aik" class="row"><input id="aikv" class="tok sp" type="password" placeholder="sk-ant-…" autocomplete="off" spellcheck="false" aria-label="Claude API key"><button class="btn pri">Save</button></form>`}
      <p class="small faint" style="margin:8px 0 0">The key stays on this device and is only sent to api.anthropic.com.</p></div>
    <div class="card set"><h3>Furigana</h3>
      <div class="field"><label for="furi">Show furigana</label><select id="furi"><option value="unknown">Only on kanji I haven't learned on WaniKani</option><option value="all">Always</option><option value="none">Never (tap a sentence to show)</option></select></div>
      <div class="field"><label for="ks">Count a kanji as learned from</label><select id="ks"><option value="1">Apprentice 1</option><option value="5">Guru</option><option value="7">Master</option><option value="8">Enlightened</option></select></div>
      <label class="check"><input type="checkbox" id="he"> Blur English until tapped</label></div>
    <div class="card set"><h3>Listening</h3>
      <div class="field"><label for="gk">Natural voice (Google Cloud key)</label>${LS.get('gcloud.key', '') ? `<div class="row"><span class="sp small">Key saved on this device.</span><button class="btn" id="gkdel" type="button">Remove key</button></div>` : `<form id="gkf" class="row"><input id="gk" class="tok sp" type="password" placeholder="AIza…" autocomplete="off" spellcheck="false"><button class="btn pri">Save</button></form>`}
        <span class="small faint">With a Google Cloud Text-to-Speech key, every sentence is read by a natural voice, recorded once and kept on this device, and it plays with the ringer off. Make one in the <a href="https://console.cloud.google.com/apis/library/texttospeech.googleapis.com" target="_blank" rel="noopener">Google Cloud console</a> (enable Text-to-Speech, then Credentials › Create API key). This app's use stays inside the free monthly allowance.</span></div>
      <div class="field"><label for="cv">Natural voice</label><select id="cv"><option value="ja-JP-Neural2-B">Woman (Neural2 B)</option><option value="ja-JP-Neural2-C">Man (Neural2 C)</option><option value="ja-JP-Neural2-D">Man, deeper (Neural2 D)</option><option value="ja-JP-Wavenet-A">Woman, soft (WaveNet A)</option></select></div>
      <div class="field"><label for="sp">Voice source</label><select id="sp"><option value="">Auto (online voice on iPhone and iPad)</option><option value="online">Online voice (plays with the ringer off)</option><option value="device">Device voice (works offline)</option></select><span class="small faint">The online voice sends only the sentence being read to Google's text-to-speech. Without a connection the device voice is used.</span></div>
      <div class="field"><label for="vc">Japanese voice</label><select id="vc"><option value="">Device default</option>${voices.map(v => `<option>${esc(v.name)}</option>`).join('')}</select>${voices.length ? '' : '<span class="small mute">No Japanese voice found on this device. Add one in your system speech settings.</span>'}</div>
      <div class="field"><label for="rt">Speed: <span id="rtv"></span></label><input type="range" id="rt" min="0.6" max="1.3" step="0.05"></div>
      <button class="btn" id="test">${icon.say} Test: 今日はいい天気ですね。</button></div>
    <div class="card set"><h3>Lessons and reviews</h3>
      <div class="field"><label for="bt">Lesson batch size</label><select id="bt">${[3, 5, 7, 10, 15].map(n => `<option>${n}</option>`).join('')}</select></div>
      <div class="field"><label for="or">Review order</label><select id="or"><option value="random">Random</option><option value="level">Lower levels first</option></select></div>
      <label class="check"><input type="checkbox" id="ap"> Play vocabulary audio after the reading</label></div>
    <details class="card set"><summary>Grammar progress</summary><p class="small mute" style="margin-top:10px">${done.size} lessons marked done.</p><button class="btn" id="reset">Reset grammar progress</button></details>
    <details class="card set"><summary>Credits</summary><p class="small" style="margin-top:10px">${JA ? `文法の順序と範囲は<a href="https://guidetojapanese.org/learn/" target="_blank" rel="noopener">Tae Kim's Guide to Learning Japanese</a>(CC BY-NC-SA 3.0)に従っています。「核心」のメモは<a href="https://www.youtube.com/@organicjapanesewithcuredolly" target="_blank" rel="noopener">Organic Japanese with Cure Dolly</a>の考え方をもとにしています。レッスンの文章・例文・練習問題はすべて、個人の非営利学習用にこのアプリのために書かれたものです。WaniKaniのデータはWaniKani APIを通じてあなたのアカウントから取得しています。いずれの団体とも提携していません。` : `Grammar order and scope follow <a href="https://guidetojapanese.org/learn/" target="_blank" rel="noopener">Tae Kim's Guide to Learning Japanese</a> (CC BY-NC-SA 3.0). The "core idea" notes draw on concepts taught by <a href="https://www.youtube.com/@organicjapanesewithcuredolly" target="_blank" rel="noopener">Organic Japanese with Cure Dolly</a>. All lesson text, sentences and exercises are written for this app for personal, non-commercial study. WaniKani data comes from your own account through the WaniKani API. Not affiliated with any of them.`}</p></details>`;
  const busy = (btn, on) => { btn.disabled = on; };
  const sn = $('#syncnew'); if (sn) sn.onsubmit = async e => { e.preventDefault(); const b = sn.querySelector('button'); busy(b, true); $('#syncstat').textContent = 'Setting up…'; try { await Sync.create($('#sgt').value, $('#sgp').value); toast('Sync is on.'); go(); } catch (err) { $('#syncstat').textContent = err.message; busy(b, false); } };
  const sj = $('#syncjoin'); if (sj) sj.onsubmit = async e => { e.preventDefault(); const b = sj.querySelector('button'); busy(b, true); $('#syncstat').textContent = 'Joining…'; try { await Sync.join($('#sjc').value, $('#sjp').value); sessionStorage.removeItem('joinCode'); toast('This device is synced.'); setTimeout(() => location.reload(), 600); } catch (err) { $('#syncstat').textContent = err.message; busy(b, false); } };
  const sc = $('#synccopy'); if (sc) sc.onclick = () => { const i = $('#synclink'); i.select(); (navigator.clipboard ? navigator.clipboard.writeText(i.value) : Promise.reject()).then(() => toast('Link copied.'), () => document.execCommand('copy')); };
  const sno = $('#syncnow'); if (sno) sno.onclick = async () => { $('#syncstat').textContent = 'Syncing…'; const ch = await Sync.pull(); await Sync.push(); if (ch) location.reload(); };
  const sof = $('#syncoff'); if (sof) sof.onclick = () => { Sync.leave(); go(); };
  main.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const k = b.dataset.d; if (k === 'lang' && (D.lang || '') !== b.dataset.v) { PREFS.set('lang', b.dataset.v); location.reload(); return; } PREFS.set(k, b.dataset.v); main.querySelectorAll(`[data-d=${k}]`).forEach(x => x.setAttribute('aria-pressed', x === b)); });
  main.querySelectorAll('[data-pal]').forEach(b => b.onclick = () => { PREFS.set('pal', b.dataset.pal); main.querySelectorAll('[data-pal]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  [['fui', 'font'], ['fjp', 'jpfont']].forEach(([id, k]) => { const el = $('#' + id); el.value = D[k] || ''; el.onchange = () => PREFS.set(k, el.value); });
  const bind = (id, key, conv = v => v, prop = 'value') => { const el = $('#' + id); el[prop] = S[key]; el.onchange = () => { S[key] = conv(el[prop]); saveS(); if (key === 'knownStage') refreshKnown(); }; };
  if (S.speech == null) S.speech = ''; if (!S.cloudVoice) S.cloudVoice = 'ja-JP-Neural2-B'; bind('sp', 'speech'); bind('cv', 'cloudVoice');
  const gkf = $('#gkf'); if (gkf) gkf.onsubmit = async e => { e.preventDefault(); const v = $('#gk').value.trim(); if (!v) return; LS.set('gcloud.key', v); try { await TTS.speakCloud('こんにちは。よろしくお願いします。'); toast('Natural voice is on.'); } catch (err) { toast('Natural voice: ' + err.message); } go(); };
  const gkd = $('#gkdel'); if (gkd) gkd.onclick = () => { LS.del('gcloud.key'); go(); }; bind('furi', 'furi'); bind('ks', 'knownStage', Number); bind('he', 'hideEn', Boolean, 'checked'); bind('vc', 'voice'); bind('bt', 'batch', Number); bind('or', 'order'); bind('ap', 'autoplay', Boolean, 'checked');
  const rt = $('#rt'); rt.value = S.rate; $('#rtv').textContent = S.rate + '×'; rt.oninput = () => { S.rate = +rt.value; $('#rtv').textContent = S.rate + '×'; saveS(); };
  $('#test').onclick = e => TTS.speak('今日はいい天気ですね。', e.currentTarget);
  $('#reset').onclick = e => { if (e.currentTarget.dataset.sure) { done = new Set(); saveDone(); LS.del('g.stats'); go(); } else { e.currentTarget.dataset.sure = 1; e.currentTarget.textContent = 'Tap again to confirm'; } };
  const tok = $('#tok');
  if (tok) tok.onsubmit = async e => { e.preventDefault(); const v = $('#tokv').value.trim(); if (!v) { $('#tokv').classList.add('shake'); return; } WK.setToken(v); try { await WK.sync(m => $('#syncmsg').textContent = m); refreshKnown(); toast('WaniKani connected.'); location.hash = 'home'; } catch (err) { $('#syncmsg').textContent = err.message; } };
  const sy = $('#sync'); if (sy) sy.onclick = async () => { try { await WK.sync(m => $('#syncmsg').textContent = m); refreshKnown(); $('#syncmsg').textContent = 'Up to date.'; } catch (err) { $('#syncmsg').textContent = err.message; } };
  const dc = $('#disc'); if (dc) dc.onclick = async () => { await WK.disconnect(); refreshKnown(); go(); };
  const ak = $('#aik'); if (ak) ak.onsubmit = e => { e.preventDefault(); const v = $('#aikv').value.trim(); if (!v) return;
    if (!/^sk-ant-api/.test(v)) { $('#aikv').classList.remove('shake'); void $('#aikv').offsetWidth; $('#aikv').classList.add('shake'); toast('That isn\'t a Claude API key. Make one at platform.claude.com › API keys; it starts with sk-ant-api.'); return; } LS.set('ai.key', v); toast('Key saved on this device.'); go(); };
  const ad = $('#aidel'); if (ad) ad.onclick = () => { LS.del('ai.key'); go(); };
};

// ---------- boot ----------
(async () => {
  go();
  Sync.start();
  await WK.loadCache(); refreshKnown();
  go();
  doSync(false);
  setInterval(() => { if (location.hash === '' || location.hash === '#home') doSync(false); }, 10 * 60000);
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    const hadSW = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').then(r => r.update()).catch(() => {});
    // a new version took over: reload once so the newest app is what's on screen (not mid-session)
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadSW && !document.querySelector('.sess #ans') && !sessionStorage.getItem('swReloaded')) { sessionStorage.setItem('swReloaded', 1); location.reload(); } });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {}); });
  }
})();
}
