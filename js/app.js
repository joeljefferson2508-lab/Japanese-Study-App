// Michi: views, routing, grammar, reading, listening, WaniKani sessions.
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
const nextLesson = () => L.find(l => !done.has(l.id) && lessonOpen(l)); // null when the next group is still locked
// Cumulative pool: everything from lessons finished so far (plus, optionally, the one open now).
const unlocked = (extra) => L.filter(l => done.has(l.id) || l.id === extra);

// Claude keys: strip spaces, line breaks, invisible characters, quotes and "Bearer" that sneak in when copying,
// then say plainly what kind of key it is.
const cleanKey = v => { v = String(v || '').normalize('NFKC').replace(/[\u200B-\u200D\u2060\uFEFF\u00A0\s"'“”‘’`]/g, '').replace(/^(bearer|x-api-key:?|anthropic_api_key=?)/i, ''); const m = v.match(/sk-ant-[A-Za-z0-9_-]+/); return m ? m[0] : v; };
// Console API keys: classic sk-ant-api03-…, and the newer identity-backed sk-ant-usr-… (personal, expire after 30 days) and sk-ant-svc-…
const keyKind = v => { v = cleanKey(v); return /^sk-ant-(api\d*|usr|svc)-[A-Za-z0-9_-]{20,}$/.test(v) ? 'ok' : /^sk-ant-(api|usr|svc)/.test(v) ? 'short' : /^sk-ant-oat/.test(v) ? 'oat' : /^sk-ant-admin/.test(v) ? 'admin' : /^sk-ant-sid/.test(v) ? 'sid' : !v ? 'empty' : 'other'; };
const keyProblem = v => ({ short: 'That looks like a Claude API key but part of it is missing. Copy the whole key again (it is long and ends without spaces).', oat: 'That is a Claude.ai or Claude Code sign-in token (sk-ant-oat…), which only works inside those apps. Make an API key at platform.claude.com › API keys instead; it starts with sk-ant-api or sk-ant-usr.', admin: 'That is an Admin key (sk-ant-admin…), which can\'t send messages. Make a regular API key at platform.claude.com › API keys; it starts with sk-ant-api or sk-ant-usr.', sid: 'That is a browser session cookie, not a key. Make an API key at platform.claude.com › API keys; it starts with sk-ant-api or sk-ant-usr.', other: `That doesn't look like a Claude API key (it starts with "${esc(cleanKey(v).slice(0, 8))}…"). Make one at platform.claude.com › API keys; it starts with sk-ant-api or sk-ant-usr.`, empty: 'Paste your key first.' })[keyKind(v)] || '';
const aiKey = () => cleanKey(LS.get('ai.key', ''));
// Try the key once against the API (lists models; costs nothing). Returns 'ok', 'workspace', 'bad', 'badws' or 'offline'.
async function testKey(key, ws) {
  try {
    const r = await fetch('https://api.anthropic.com/v1/models?limit=1', { headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true', ...(ws ? { 'anthropic-workspace-id': ws } : {}) } });
    if (r.ok) return 'ok';
    const j = await r.json().catch(() => ({})), m = (j.error && j.error.message) || '';
    if (/workspace/i.test(m) && /scoped|header/i.test(m)) return 'workspace';
    if (r.status === 404 && /workspace/i.test(m)) return 'badws';
    if (r.status === 401 || r.status === 403) return 'bad';
    return 'ok';
  } catch { return 'offline'; }
}
// Personal Console keys expire 30 days after they're made: remind a few days before
const keyAge = () => { const t = LS.get('ai.keyAt', 0); return t ? (Date.now() - t) / 86400000 : null; };
const keyExpiry = () => { const t = LS.get('ai.keyAt', 0); return t && /^sk-ant-usr/.test(aiKey()) ? new Date(t + 30 * 86400000) : null; };
let toastT; function toast(msg) { let t = document.querySelector('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); } t.textContent = msg; clearTimeout(toastT); toastT = setTimeout(() => t.remove(), 3200); }

// ---------- furigana ----------
let knownKanji = new Set();
// studyKanji: every kanji started on WaniKani (learning or learned). Lessons lean on these and pre-teach the rest.
let studyKanji = new Set(), studyVocab = new Set(), charIndex = null;
function refreshKnown() { knownKanji = WK.ready ? WK.known(+S.knownStage).kanji : new Set(); const kn = WK.ready ? WK.known(1) : { kanji: new Set(), vocab: new Set() }; studyKanji = kn.kanji; studyVocab = kn.vocab; charIndex = null; myStale(); }
// A word or kanji you just learned on WaniKani counts right away, not only after the next sync
WK.onItem = a => {
  const x = WK.subjects.get(a.data.subject_id), c = x && x.data.characters; if (!c || x.object === 'radical' || !(a.data.srs_stage >= 1)) return;
  const set = x.object === 'kanji' ? studyKanji : studyVocab; if (x.object === 'kanji' && a.data.srs_stage >= +S.knownStage) knownKanji.add(c);
  if (!set.has(c)) { set.add(c); myStale(); }
};
const wkOn = () => WK.ready && studyKanji.size > 0;
function subjectByChars(ch) {
  if (!charIndex) { charIndex = new Map(); for (const x of WK.subjects.values()) { const c = x.data.characters; if (!c || x.data.hidden_at || x.object === 'radical') continue; const prev = charIndex.get(c); if (!prev || (prev.object === 'kanji' && x.object !== 'kanji')) charIndex.set(c, x); } }
  return charIndex.get(ch);
}
const isKanji = c => /[一-龯]/.test(c);
// a word is new if it isn't a WaniKani vocab you've started and it has a kanji you haven't started
// Words this app has taught you (new-word box of a finished lesson, or answered right in a quick drill) count as known too.
let taught = new Set(LS.get('taught', []));
const teach = words => { const at = LS.get('taughtat', {}), now = Math.floor(Date.now() / 3600000); words.forEach(w => { if (!taught.has(w)) at[w] = now; taught.add(w); }); LS.set('taughtat', at); LS.set('taught', [...taught]); myStale(); };
const taughtKanji = () => new Set([...taught].join(''));
const isNewWord = b => wkOn() && !studyVocab.has(b) && !taught.has(b) && [...b].some(c => isKanji(c) && !studyKanji.has(c));
// Word-level check (data/sentwords.js): a word is known if you've started it as WaniKani vocab or the app taught it.
// Words WaniKani doesn't teach as vocab count as known once all their kanji are started.
const SW = window.SENT_WORDS || {};
const wordKnown = w => studyVocab.has(w) || taught.has(w) || (() => { const v = subjectByChars(w); return !(v && v.object !== 'kanji') && [...w].filter(isKanji).every(c => studyKanji.has(c)); })();
const sentWords = jp => SW[plain(jp)];
const unknownIn = jp => { if (!wkOn()) return []; const out = new Set();
  const sw = sentWords(jp); if (sw) { for (const [w] of sw) if (!wordKnown(w)) out.add(w); return [...out]; }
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
// Kana-only words (data/kanavocab.js) that this lesson or story uses first, plus untaught ones from before it: shown in New words whether or not WaniKani is connected.
const KV = window.KANA_VOCAB || {};
function kanaWords(unitId, before) {
  // earlier lessons and stories too, so words from ones finished before this list existed still get taught once
  const ids = [unitId]; if (before != null) { L.slice(0, before).forEach(x => ids.push(x.id)); STORIES.forEach(st => { if (lessonIdx(st.after) < before) ids.push('story:' + st.id); }); }
  const out = [], seen = new Set();
  for (const id of ids) for (const [b, m] of KV[id] || []) if (!taught.has(b) && !seen.has(b)) { seen.add(b); out.push({ b, r: '', m, kana: true }); }
  return out;
}
// every written sentence a lesson shows or asks about (not the ones made from your words): examples, reading, quiz questions and options
const lessonSentences = l => { const out = []; const walk = o => { if (typeof o === 'string') { if (o.includes('{')) out.push(o); } else if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') for (const k in o) if (!['points', 'core', 'why', 'table', 'title', 'short'].includes(k)) walk(o[k]); }; walk([l.ex, l.read, l.quiz, l.drill, l.ex2, bankSents(l).map(x => x[0])]); return out; };
function addWordsFrom(seen, list) { for (const jp of list) for (const [b, r] of sentWords(jp) || []) if (!seen.has(b) && !wordKnown(b)) seen.set(b, { b, r: r || b, ...wordMeaning(b) }); }
function newWords(l) {
  const kw = kanaWords(l.id, lessonIdx(l.id));
  if (!wkOn()) return kw;
  const seen = new Map(kw.map(w => [w.b, w]));
  addWordsFrom(seen, lessonSentences(l));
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
// Romaji → kana as you type, keeping the cursor where it was (so editing earlier in the answer works)
function kanaInput(inp) {
  const v = inp.value, c = inp.selectionStart == null ? v.length : inp.selectionStart;
  const before = Kana.toKana(v.slice(0, c), false), after = Kana.toKana(v.slice(c), false), nv = before + after;
  if (nv !== v) { inp.value = nv; try { inp.setSelectionRange(before.length, before.length); } catch {} }
}
const plain = src => src.replace(/\{([^|}]+)\|[^}]+\}/g, '$1');

// ---------- interactive lesson pieces ----------
// Split marked-up text into units (one {kanji|reading} group or one character), each with its position in the plain text.
function units(src) { const out = []; let at = 0; src.replace(/\{[^|}]+\|[^}]+\}|[\s\S]/g, m => { const len = m[0] === '{' && m.includes('|') ? m.slice(1, m.indexOf('|')).length : m.length; out.push({ m, at, len }); at += len; return ''; }); return out; }
// Render marked-up text with spans over plain-text ranges [{s, e, open, close}] (a unit belongs to the range its start falls in).
function rubyRanges(src, ranges) {
  let html = '', cur = null;
  for (const u of units(src)) {
    const r = ranges.find(x => u.at >= x.s && u.at < x.e) || null;
    if (r !== cur) { if (cur) html += cur.close; if (r) html += r.open; cur = r; }
    html += ruby(u.m);
  }
  return html + (cur ? cur.close : '');
}
// This lesson's grammar inside a sentence (pattern rules from js/grammar.js)
function spotRanges(jp, lid) {
  const t = plain(jp).replace(new RegExp(Grammar.WORDS.source, 'g'), m => '　'.repeat(m.length)), out = [];
  for (const [id, , re] of Grammar.RULES) if (id === lid) { const g = new RegExp(re.source, 'g'); let m; while ((m = g.exec(t))) { if (!m[0].length) { g.lastIndex++; continue; } out.push([m.index, m.index + m[0].length]); } }
  return out.sort((a, b) => a[0] - b[0]);
}
// Parts of a sentence from data/sentparts.js: [{s, e, tag, chunk}]
const SPARTS = window.SENT_PARTS || {};
function sentParts(jp) {
  const code = SPARTS[plain(jp)]; if (!code) return null;
  const out = []; let i = 0;
  code.replace(/(\d+)([a-zA-Z])/g, (_, n, g) => { out.push({ s: i, e: i + +n, tag: g.toLowerCase(), chunk: g !== g.toLowerCase() || !out.length }); i += +n; return ''; });
  return out;
}
const PART_NAME = { n: 'word', v: 'verb / adjective (the engine)', p: 'particle', a: 'ending', s: '' };
// ---------- tap-to-look-up (data/glossary.js: words of every lesson and story sentence, meanings from JMdict) ----------
const GL = window.GLOSS || { w: [], s: {} };
const glossByWord = new Map(); GL.w.forEach(x => { if (!glossByWord.has(x[0])) glossByWord.set(x[0], x); });
function glossUnits(jp) { const code = GL.s[plain(jp)]; if (!code) return null; let at = 0; return code.split(' ').map(u => { const [n, k] = u.split('.'); const r = { s: at, e: at + +n, k }; at += +n; return r; }); }
// a sentence with every word (and particle) wrapped so it can be tapped
function glossJp(jp) { const us = glossUnits(jp); if (!us) return ruby(jp); return rubyRanges(jp, us.filter(u => u.k !== '-').map(u => ({ s: u.s, e: u.e, open: `<span class="w" data-g="${u.k}" data-s="${u.s}" data-e="${u.e}">`, close: '</span>' }))); }
const PGLOSS = { は: ['topic marker: "as for…"', 'particles-wa-mo-ga'], が: ['subject marker (also "but" between clauses)', 'particles-wa-mo-ga'], も: ['"also, too"', 'particles-wa-mo-ga'], を: ['marks the thing the action is done to', 'verb-particles'], に: ['target: to, at, in (a time or place), for', 'verb-particles'], へ: ['direction: toward', 'verb-particles'], で: ['where or with what something is done; by means of', 'verb-particles'], と: ['"and" (between nouns), "with"; also quotes and "when"', 'noun-particles'], や: ['"and" (among other things)', 'noun-particles'], の: ['links nouns: "of", \'s; also explains (のだ)', 'noun-particles'], か: ['question marker; "or"', 'questions'], ね: ['"right?", seeking agreement', 'adverbs-endings'], よ: ['"I tell you", adds new information', 'adverbs-endings'], から: ['"from"; after a sentence: "because"', 'te-form'], まで: ['"until, up to, as far as"', 'verb-particles'], より: ['"than"; "from" (formal)', 'comparison'], けど: ['"but, although"', 'te-form'], けれど: ['"but, although"', 'te-form'], し: ['"and what\'s more" (listing reasons)', 'casual-speech'], って: ['casual quote: "(they) said…"; casual は', 'quoting'], ので: ['"because, so" (softer than から)', 'te-form'], のに: ['"even though; in order to"', 'te-form'], ながら: ['"while (doing)"', 'timing'], ばかり: ['"nothing but; just (did)"', 'amounts'], だけ: ['"only, just"', 'amounts'], しか: ['"only" (with a negative verb)', 'amounts'], ほど: ['"to the extent of; as … as"', 'amounts'], など: ['"and so on, things like"', 'nante-nanka'], な: ['"don\'t!" (command), or a casual sentence ending', 'requests-commands'], わ: ['soft sentence ending (emphasis)', 'adverbs-endings'], ぞ: ['strong sentence ending (emphasis)', 'adverbs-endings'], さ: ['casual sentence filler or ending', 'casual-speech'], ば: ['"if" (conditional)', 'conditionals'], たら: ['"if, when" (conditional)', 'conditionals'], ても: ['"even if"', 'must-may'], でも: ['"even"; "but"', 'even-sae'], て: ['て-form: links actions, "and then"', 'te-form'], さえ: ['"even"', 'even-sae'], すら: ['"even"', 'even-sae'] };
let lookupEl = null;
const closeLookup = () => { if (lookupEl) { lookupEl.remove(); lookupEl = null; } document.querySelectorAll('.storyp .w.on').forEach(x => x.classList.remove('on')); };
document.addEventListener('pointerdown', e => { if (lookupEl && !e.target.closest('.lookup, .storyp .w')) closeLookup(); }, true);
addEventListener('hashchange', closeLookup); addEventListener('resize', closeLookup);
function showLookup(span, jp) {
  closeLookup(); span.classList.add('on');
  const t = plain(jp), surf = t.slice(+span.dataset.s, +span.dataset.e), k = span.dataset.g;
  let html;
  if (k === 'p') {
    const pg = PGLOSS[surf], l = pg && L[lessonIdx(pg[1])];
    html = `<div class="lw" lang="ja">${esc(surf)}</div><div class="small mute">Particle</div><div class="lm">${esc(pg ? pg[0] : 'a particle or small grammar word')}</div>${l ? `<div class="row"><a class="pill" href="#lesson-${l.id}">${esc(plain(l.short || l.title))}</a></div>` : ''}`;
  } else {
    const [w, r, m0] = GL.w[+k], v = WK.ready ? subjectByChars(w) : null, wk = v && v.object !== 'kanji' && v.object !== 'radical' ? v : null;
    const fresh = wkOn() && /[一-龯]/.test(w) && !wordKnown(w);
    const gr = surf !== w ? Grammar.needs(surf).map(n => L[lessonIdx(n.id)]).filter(Boolean) : [];
    html = `<div class="row"><span class="lw" lang="ja">${esc(w)}</span>${r ? `<span class="lr" lang="ja">${esc(r)}</span>` : ''}${pa(w, r || w)}<span class="sp"></span><button class="say" data-say="${esc(w)}" aria-label="Listen">${icon.say}</button></div>
      <div class="lm">${esc(m0)}</div>${surf !== w ? `<div class="small mute">Written here as <span class="jp" lang="ja">${esc(surf)}</span></div>` : ''}
      <div class="row" style="margin-top:6px">${fresh ? '<span class="pill focus">New word</span>' : ''}${gr.map(l => `<a class="pill" href="#lesson-${l.id}">${esc(plain(l.short || l.title))}</a>`).join('')}${wk ? `<a class="pill lv" href="#item-${wk.id}">WaniKani</a>` : ''}</div>`;
  }
  lookupEl = document.createElement('div'); lookupEl.className = 'lookup'; lookupEl.setAttribute('role', 'dialog'); lookupEl.innerHTML = html; document.body.append(lookupEl);
  fillPitch(lookupEl);
  const b = span.getBoundingClientRect(), w = lookupEl.offsetWidth, h = lookupEl.offsetHeight;
  const x = Math.max(12, Math.min(innerWidth - w - 12, b.left + b.width / 2 - w / 2)), below = b.bottom + 8 + h < innerHeight - 70;
  lookupEl.style.left = x + 'px'; lookupEl.style.top = (below ? b.bottom + 8 : Math.max(8, b.top - h - 8)) + 'px';
  bump('lookup');
}
// A lesson example: grammar of this lesson marked, and parts tagged for the "Sentence parts" view
function lessonJp(jp, lid) {
  const parts = sentParts(jp), spots = lid ? spotRanges(jp, lid) : [];
  const inSpot = i => spots.some(([a, b]) => i >= a && i < b);
  if (!parts) return spots.length ? rubyRanges(jp, spots.map(([s, e]) => ({ s, e, open: '<mark class="gp">', close: '</mark>' }))) : ruby(jp);
  // split parts further at spotlight edges so both can show at once
  const cuts = new Set(); parts.forEach(p => { cuts.add(p.s); cuts.add(p.e); }); spots.forEach(([a, b]) => { cuts.add(a); cuts.add(b); });
  const pts = [...cuts].sort((a, b) => a - b), ranges = [];
  for (let k = 0; k < pts.length - 1; k++) { const s0 = pts[k], p = parts.find(x => s0 >= x.s && s0 < x.e); if (!p) continue; const sp = inSpot(s0); ranges.push({ s: s0, e: pts[k + 1], open: `<span class="pt pt-${p.tag}${sp ? ' gp' : ''}"${PART_NAME[p.tag] ? ` title="${PART_NAME[p.tag]}"` : ''}>`, close: '</span>' }); }
  return rubyRanges(jp, ranges);
}
// the pieces of a sentence: a word with the particles and endings that hang on it
const sentChunks = jp => { const ps = sentParts(jp), us = units(jp), out = []; for (const p of ps) { if (p.chunk && p.tag !== 's' || !out.length) out.push({ s: p.s, e: p.e }); else out[out.length - 1].e = p.e; } return out.map((c, k) => ({ k, html: us.filter(u => u.at >= c.s && u.at < c.e).map(u => ruby(u.m)).join(''), text: plain(jp).slice(c.s, c.e) })); };
// "Build the sentence": tap the pieces in order
function builderGame(box, list, { onDone } = {}) {
  const items = pickNeed(list.filter(([jp]) => { const p = sentParts(jp); if (!p) return false; const n = p.filter(x => x.chunk && x.tag !== 's').length; return n >= 3 && n <= 7; }), 5);
  if (!items.length) { box.remove(); return; }
  let i = 0, right = 0;
  const chunksOf = sentChunks;
  const show = () => {
    if (i >= items.length) { box.innerHTML = `<p><b>${right} / ${items.length}</b> built on the first try.</p><button class="btn" id="bgagain">Another five</button>`; $('#bgagain', box).onclick = () => builderGame(box, list, { onDone }); onDone && onDone(right, items.length); return; }
    const [jp, en] = items[i], ch = chunksOf(jp); let order = shuffle(ch.map(c => c.k)); if (order.every((k, n) => k === n) && ch.length > 1) order = order.reverse();
    let placed = [], tries = 0;
    box.innerHTML = `<div class="small mute">Sentence ${i + 1} of ${items.length}</div><p style="margin:6px 0 10px"><b>${esc(en)}</b></p>
      <div class="bg-line jp" lang="ja" aria-label="Your sentence"></div><div class="bg-pool jp" lang="ja"></div>
      <div class="row" style="margin-top:10px"><button class="btn pri" id="bgchk" disabled>Check</button><button class="btn quiet" id="bgclr">Clear</button><span class="sp"></span><span class="small" id="bgmsg"></span></div>`;
    const line = $('.bg-line', box), pool = $('.bg-pool', box), msg = $('#bgmsg', box);
    const draw = () => {
      line.innerHTML = placed.map(k => `<button class="bgt on" data-k="${k}">${ch[k].html}</button>`).join('') || '<span class="small faint">Tap the pieces below in order.</span>';
      pool.innerHTML = order.filter(k => !placed.includes(k)).map(k => `<button class="bgt" data-k="${k}">${ch[k].html}</button>`).join('');
      $('#bgchk', box).disabled = placed.length !== ch.length;
      line.querySelectorAll(".bgt").forEach(t => t.onclick = () => { placed = placed.filter(k => k !== +t.dataset.k); draw(); });
      pool.querySelectorAll(".bgt").forEach(t => t.onclick = () => { placed.push(+t.dataset.k); draw(); });
    };
    draw();
    $('#bgclr', box).onclick = () => { placed = []; msg.textContent = ''; draw(); };
    $('#bgchk', box).onclick = () => {
      // right if it reads the same as the model (pieces that look alike can swap)
      const ok = placed.map(k => ch[k].text).join('') === plain(jp); tries++;
      if (ok) { if (tries === 1) right++; line.classList.add('ok'); msg.innerHTML = '<b>Right.</b>'; TTS.speak(plain(jp)); $('#bgchk', box).outerHTML = '<button class="btn pri" id="bgnx">Next</button>'; $('#bgclr', box).remove(); $('#bgnx', box).onclick = () => { i++; show(); }; line.querySelectorAll(".bgt").forEach(t => t.onclick = null); }
      else { line.classList.remove('shake'); void line.offsetWidth; line.classList.add('shake'); msg.innerHTML = tries >= 2 ? `Answer: <span class="jp" lang="ja">${ruby(jp)}</span>` : 'Not quite. Tap a piece to take it back.'; }
    };
  };
  show();
}

// ---------- speech ----------
const TTS = {
  voices: [],
  load() { if (!('speechSynthesis' in window)) return; TTS.refreshVoices(); speechSynthesis.onvoiceschanged = TTS.refreshVoices; },
  refreshVoices() { if ('speechSynthesis' in window) TTS.voices = speechSynthesis.getVoices().filter(v => /^ja/i.test(v.lang)); },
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
  element() { if (!TTS.el) { TTS.el = new Audio(); TTS.el.setAttribute('playsinline', ''); TTS.el.preload = 'auto'; } TTS.applyVol(TTS.el); return TTS.el; },
  // Volume (Settings › Listening). iPhones ignore audio.volume, so there the app's player goes through a Web Audio gain.
  vol: () => Math.min(1, Math.max(0, S.vol == null ? 1 : +S.vol)),
  applyVol(a) {
    const v = TTS.vol(); a.volume = v;
    if (a === TTS.el && /iPad|iPhone|iPod/.test(navigator.userAgent) && (v < 1 || TTS.gain)) {
      try { if (!TTS.gain) { const C = window.AudioContext || window.webkitAudioContext; TTS.ac = new C(); TTS.gain = TTS.ac.createGain(); TTS.ac.createMediaElementSource(a).connect(TTS.gain); TTS.gain.connect(TTS.ac.destination); } TTS.gain.gain.value = v; if (TTS.ac.state === 'suspended') TTS.ac.resume(); } catch {}
    }
    return a;
  },
  unlockAudio() { if (TTS.audioUnlocked) return; TTS.audioUnlocked = true; const a = TTS.element(); a.src = TTS.silent; a.play().catch(() => { TTS.audioUnlocked = false; }); },
  stop() { if (wordAudio) wordAudio.pause(); const a = TTS.el; if (a) { a.pause(); a.onended = a.onerror = null; } if (TTS.ok()) speechSynthesis.cancel(); document.querySelectorAll('.say.on,.btn.on:not(#mic)').forEach(b => b.classList.remove('on')); },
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
  // The online voice takes at most ~200 characters, so longer text (chat replies) is played in sentence-sized pieces.
  chunks(text, max = 180) {
    const out = []; let cur = '';
    for (const part of text.match(/[^。！？!?\n]+[。！？!?\n]*/g) || [text]) {
      for (let k = 0; k < part.length; k += max) { const p = part.slice(k, k + max); if ((cur + p).length > max && cur) { out.push(cur); cur = ''; } cur += p; }
    }
    if (cur.trim()) out.push(cur);
    return out.map(x => x.trim()).filter(Boolean);
  },
  async speakOnline(text, btn, rate) {
    const parts = TTS.chunks(text), id = TTS.onlineRun = (TTS.onlineRun || 0) + 1;
    for (const p of parts) { if (TTS.onlineRun !== id) return; await TTS.playUrl('https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ja&q=' + encodeURIComponent(p), btn, rate); }
  },
  // Recorded audio (audio/*.mp3, made with tools/record_audio.py): the natural voice for every lesson sentence
  rec: null,
  loadRec() { if (!TTS.rec) TTS.rec = Promise.all([fetch('audio/index.json').then(r => r.ok ? r.json() : {}).catch(() => ({})), Offline.builtIn()]).then(([web, own]) => ({ files: { ...own, ...web.files } })); return TTS.rec; },
  fnv(t) { let h = 0x811c9dc5; for (const b of new TextEncoder().encode(t)) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); },
  async speakRec(text, btn, rate) { const idx = await TTS.loadRec(); const h = TTS.fnv(text); if (!idx.files || !idx.files[h]) return false; await TTS.playUrl(await Offline.audioUrl(h, idx.files[h]), btn, rate); return true; },
  // Always resolves: true once something played, false when no voice could play it (then the caller can show the text),
  // null when the browser wants a tap first.
  speak(text, btn, rate) {
    const rec = S.speech === 'device' ? Promise.resolve(false) : TTS.speakRec(text, btn, rate).catch(e => e && e.name === 'AbortError' ? null : false);
    return rec.then(ok => ok || ok === null ? ok : TTS.speakOther(text, btn, rate));
  },
  // Sentences without a recording (WaniKani sentences, Claude replies): Google voice with a key, else the online
  // voice or the device's own Japanese voice. A device with no Japanese voice reads Japanese as silence, so then
  // the online voice goes first, and each one that fails hands over to the next.
  async speakOther(text, btn, rate) {
    TTS.refreshVoices();
    const dev = () => TTS.speakDevice(text, btn, rate), onl = () => TTS.speakOnline(text, btn, rate);
    const steps = [];
    if (TTS.cloudKey() && S.speech !== 'device') steps.push(() => TTS.speakCloud(text, btn, rate));
    if (TTS.voices.length && (S.speech === 'device' || !TTS.online())) steps.push(dev, onl); else steps.push(onl, dev);
    let err = null;
    for (const step of steps) {
      try { if (await step() !== false) return true; } catch (e) { err = e; if (e && /^(NotAllowed|Abort)Error$/.test(e.name)) break; }
    }
    if (btn) btn.classList.remove('on');
    if (err && err.name === 'AbortError') return null; // another sentence started
    if (err && err.name === 'NotAllowedError') { toast('Tap the speaker or Play to hear it.'); return null; }
    if (!TTS.failWarned) {
      TTS.failWarned = true;
      toast(TTS.voices.length ? 'This sentence couldn\'t be played. Check your connection, or try Settings › Listening › Voice source.' : 'This sentence couldn\'t be played: the online voice didn\'t load and this device has no Japanese voice. Check your connection.');
    }
    return false;
  },
  speakDevice(text, btn, rate) {
    if (!TTS.ok() || !TTS.voices.length) return Promise.resolve(false);
    const busy = speechSynthesis.speaking || speechSynthesis.pending;
    if (busy) speechSynthesis.cancel();
    return new Promise(res => {
      const go = () => {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'ja-JP'; u.rate = rate || +S.rate; u.volume = TTS.vol();
        const v = TTS.voices.find(v => v.name === S.voice) || TTS.voices.find(v => /ja[-_]JP/i.test(v.lang)) || TTS.voices[0]; if (v) u.voice = v;
        let started = false, t = 0;
        if (btn) btn.classList.add('on');
        const end = () => { clearTimeout(t); btn && btn.classList.remove('on'); res(started); };
        u.onstart = () => { started = true; };
        u.onend = u.onerror = end;
        try { speechSynthesis.resume(); } catch {}
        speechSynthesis.speak(u);
        // nothing started: tell the learner once why (no Japanese voice, or the phone is on silent)
        t = setTimeout(() => { if (!started) end(); }, 2500);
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
const exList = (list, lid) => `<ul class="ex ${S.hideEn ? 'hide-en' : ''}">${list.map(([jp, en]) => `<li>${sayBtn(jp)}<div><div class="jp">${lid ? lessonJp(jp, lid) : ruby(jp)}</div><div class="en">${esc(en)}</div></div>${mineBtn(jp, en)}</li>`).join('')}</ul>`;

// ---------- router ----------
const routes = {};
let cleanup = null;
function go() {
  if (myWords.size && Date.now() - myAt > 3600000) myStale(); // a new set of sentences from your words every hour
  if (cleanup) { cleanup(); cleanup = null; }
  TTS.stop();
  const h = (location.hash || '#home').slice(1);
  const [name, ...rest] = h.split('-');
  let view = routes[h] ? h : routes[name] ? name : 'home';
  const arg = routes[h] ? '' : rest.join('-');
  document.querySelectorAll('nav.tabs a').forEach(a => a.classList.toggle('on', a.dataset.tab === ({ lesson: 'grammar', practice: 'grammar', drill: 'grammar', read: 'reading', stories: 'reading', story: 'reading', review: 'home', lessons: 'home', extra: 'home', item: 'search', focus: 'home', media: 'home', today: 'home', habit: 'home', chat: 'speak', greview: 'grammar', mined: 'grammar', write: 'grammar', draw: 'grammar', hw: 'grammar', 'hw-learn': 'grammar', 'hw-pick': 'grammar', 'hw-review': 'grammar', hwone: 'search' }[view] || view)));
  main.className = 'furi-' + S.furi + ' view-' + view;
  routes[view](arg);
  planTick(); backBar(view);
  PREFS.bar();
  window.scrollTo(0, 0);
}
addEventListener('hashchange', go);
$('#skip', document).onclick = e => { e.preventDefault(); main.focus(); };

// ---------- study streak ----------
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
function markStudied() { const days = LS.get('days', []); const t = today(); if (days[days.length - 1] !== t) { days.push(t); LS.set('days', days.slice(-400)); } }
function streak() { return streakInfo().len; }
const searchIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';

// ---------- what you know: kanji and vocabulary counts ----------
// Known = Guru or higher on WaniKani (stage 5+), Learning = Apprentice (1-4). Words taught in the app's own
// lessons and stories that aren't WaniKani items count as known vocabulary too.
const dayMs = d => { const [y, m, dd] = d.split('-'); return new Date(+y, m - 1, +dd).getTime(); };
function knownStats() {
  const k = { known: [], learning: [], total: 0 }, v = { known: [], learning: [], total: 0, app: [] };
  const wkVocab = new Set();
  if (WK.ready) {
    const asg = new Map([...WK.assignments.values()].map(a => [a.data.subject_id, a]));
    for (const s of WK.subjects.values()) {
      if (s.data.hidden_at) continue;
      const box = s.object === 'kanji' ? k : s.object.includes('vocabulary') ? v : null; if (!box) continue;
      box.total++;
      const a = asg.get(s.id), st = a && a.data.started_at && !a.data.hidden ? a.data.srs_stage || 0 : 0;
      if (st >= 5) box.known.push({ s, st }); else if (st >= 1) box.learning.push({ s, st });
      if (st >= 1 && box === v && s.data.characters) wkVocab.add(s.data.characters);
    }
  }
  for (const w of taught) if (!wkVocab.has(w)) v.app.push(w);
  // One snapshot a day, so the stats page can say how much you've grown.
  if (WK.ready) { const h = LS.get('knownhist', {}), t = today(); const snap = [k.known.length, v.known.length + v.app.length]; if (!h[t] || h[t][0] !== snap[0] || h[t][1] !== snap[1]) { h[t] = snap; const ks = Object.keys(h).sort((x, y) => dayMs(x) - dayMs(y)); while (ks.length > 400) delete h[ks.shift()]; LS.set('knownhist', h); } }
  return { k, v };
}
function knownSince(days) {
  const h = LS.get('knownhist', {}), cut = Date.now() - days * 86400000;
  const ks = Object.keys(h).filter(d => dayMs(d) <= cut).sort((x, y) => dayMs(x) - dayMs(y));
  return ks.length ? h[ks[ks.length - 1]] : null;
}
function knownCard() {
  const { k, v } = knownStats(), vk = v.known.length + v.app.length;
  if (!WK.ready && !v.app.length) return '';
  const col = (label, n, wkn, learning, total, tab) => `<a class="kn" href="#known-${tab}"><span class="k">${label}</span><b>${n.toLocaleString()}</b><small>${learning ? learning + ' learning' : 'None learning now'}</small>${total ? `<div class="meter"><i style="width:${Math.min(100, wkn / total * 100)}%"></i></div><small>${Math.round(wkn / total * 100)}% of WaniKani's ${total.toLocaleString()}</small>` : ''}</a>`;
  return `<h2>What you know</h2><div class="card"><div class="known2">${col('Kanji', k.known.length, k.known.length, k.learning.length, k.total, 'kanji')}${col('Vocabulary', vk, v.known.length, v.learning.length, v.total, 'vocab')}</div>
    <p class="small mute" style="margin:10px 0 0">Known means Guru or higher on WaniKani${v.app.length ? ', plus words taught in your lessons and stories' : ''}.</p>${(n => n ? `<p class="small mute" style="margin:4px 0 0">${n.toLocaleString()} of your words came up in sentences this week.</p>` : '')(usedLately(7))}</div>`;
}
let knownState = { f: 'known' };
routes.known = tab => {
  tab = tab === 'vocab' ? 'vocab' : 'kanji';
  const { k, v } = knownStats(), box = tab === 'kanji' ? k : v;
  const vk = v.known.length + v.app.length, nK = tab === 'kanji' ? k.known.length : vk;
  const wk = knownSince(7), mo = knownSince(30), idx = tab === 'kanji' ? 0 : 1;
  const grow = [[wk, 'this week'], [mo, 'in the last 30 days']].filter(([h]) => h).map(([h, l]) => `<span class="pill">+${Math.max(0, nK - h[idx])} ${l}</span>`).join('');
  const STG = ['', 'Apprentice 1', 'Apprentice 2', 'Apprentice 3', 'Apprentice 4', 'Guru 1', 'Guru 2', 'Master', 'Enlightened', 'Burned'];
  const byStage = n => box.known.filter(x => n === 'guru' ? x.st <= 6 : n === 'master' ? x.st === 7 : n === 'enl' ? x.st === 8 : x.st === 9).length;
  const draw = () => {
    const list = (knownState.f === 'learning' ? box.learning : box.known).slice().sort((x, y) => y.st - x.st || x.s.data.level - y.s.data.level);
    const obj = tab === 'kanji' ? 'kanji' : 'vocabulary';
    $('#kl').innerHTML = (list.length ? `<div class="results">${list.map(({ s, st }) => `<a class="res ${obj}" href="#item-${s.id}"><span class="g ${(s.data.characters || '').length > 2 ? 'long' : ''}" lang="ja">${esc(s.data.characters || '')}</span><span><b>${esc(s.data.meanings[0].meaning)}</b><span lang="ja">${esc((s.data.readings || []).filter(r => r.primary).map(r => r.reading).join('、'))}</span></span><span class="small faint">L${s.data.level}<br>${STG[st]}</span></a>`).join('')}</div>`
        : `<p class="mute">${knownState.f === 'learning' ? 'Nothing in Apprentice right now.' : WK.ready ? 'None yet. Items count once they reach Guru.' : 'Connect WaniKani in Settings to see your kanji and vocabulary.'}</p>`)
      + (tab === 'vocab' && knownState.f === 'known' && v.app.length ? `<h2>Taught in your lessons and stories</h2><div class="nw">${v.app.map(w => `<div class="nwi"><span class="jp" lang="ja">${esc(w)}</span></div>`).join('')}</div>` : '');
  };
  main.innerHTML = `<h1>What you know</h1>
    <div class="seg" role="group" aria-label="Kanji or vocabulary" style="margin:6px 0 14px"><button data-tab="kanji" aria-pressed="${tab === 'kanji'}">Kanji</button><button data-tab="vocab" aria-pressed="${tab === 'vocab'}">Vocabulary</button></div>
    <div class="card"><div class="row"><div class="sp"><span class="small mute">${tab === 'kanji' ? 'Kanji you know' : 'Words you know'}</span><div class="bignum">${nK.toLocaleString()}</div></div>
      <div class="stat"><b>${box.learning.length}</b><span>Learning</span></div>${box.total ? `<div class="stat"><b>${Math.max(0, box.total - box.known.length - box.learning.length)}</b><span>Not started</span></div>` : ''}</div>
      ${box.total ? `<div class="meter"><i style="width:${Math.min(100, box.known.length / box.total * 100)}%"></i></div><p class="small mute" style="margin:0 0 10px">${box.known.length.toLocaleString()} of WaniKani's ${box.total.toLocaleString()} ${tab === 'kanji' ? 'kanji' : 'vocabulary items'}${tab === 'vocab' && v.app.length ? `, plus ${v.app.length} taught in the app` : ''}</p>` : ''}
      ${grow ? `<div class="row small">${grow}</div>` : ''}
      ${WK.ready ? `<div class="stages" style="grid-template-columns:repeat(4,minmax(0,1fr))">${[['guru', 'Guru'], ['master', 'Master'], ['enl', 'Enl.'], ['burned', 'Burned']].map(([n, l]) => `<div><b>${byStage(n)}</b><span>${l}</span></div>`).join('')}</div>` : ''}</div>
    <div class="chips" role="group" aria-label="Filter"><button class="chip" data-f="known" aria-pressed="${knownState.f === 'known'}">Known</button><button class="chip" data-f="learning" aria-pressed="${knownState.f === 'learning'}">Learning</button></div>
    <div id="kl"></div>`;
  main.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { location.hash = '#known-' + b.dataset.tab; });
  main.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { knownState.f = b.dataset.f; main.querySelectorAll('[data-f]').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
  draw();
};

// ---------- home: dashboard ----------
// Today's kanji: one you've already started on WaniKani, a different one each day (道, the app's name, before that).
function dayKanji() {
  const { k } = knownStats(), pool = k.learning.concat(k.known).map(x => x.s).sort((a, b) => a.id - b.id);
  if (!pool.length) return { ch: '道', r: 'みち', m: 'path' };
  const s = pool[Math.floor(dayMs(today()) / 86400000 + 0.5) * 7919 % pool.length];
  return { ch: s.data.characters, r: mainReading(s), m: s.data.meanings[0].meaning, href: '#item-' + s.id };
}
routes.home = () => {
  const nl = nextLesson();
  const hr = new Date().getHours();
  const hello = hr < 11 ? 'おはよう' : hr < 18 ? 'こんにちは' : 'こんばんは';
  const st = streak();
  const pct = Math.round(done.size / L.length * 100);
  seedCards(); checkUnlock(); const wg = waitGroup(), hg = nl ? groupOf(lessonIdx(nl.id)) : wg;
  let counts = '', wkNote = '', wkHtml = '';
  if (!WK.hasToken()) wkNote = `<div class="notice" style="margin-top:22px"><span class="sp">WaniKani isn't connected, so lessons, reviews and kanji search are off.</span><a class="btn" href="#settings">Connect in Settings</a></div>`;
  else if (!WK.ready) wkNote = `<div class="notice" style="margin-top:22px"><span class="sp" id="syncmsg">Downloading your WaniKani data for the first time…</span></div>`;
  else {
    const les = WK.lessonQueue().length, rev = WK.reviewQueue().length;
    const fc = WK.forecast(24), max = Math.max(1, ...fc), next = fc.findIndex(n => n > 0);
    const s = WK.stageCounts(), lp = WK.levelProgress();
    counts = `<div class="tiles">
        <a class="tile" href="#review" aria-disabled="${!rev}"><span class="k">Reviews</span><b>${rev}</b><small>${rev ? 'Ready now' : next >= 0 ? 'Next in ' + (next ? next + ' h' : 'under an hour') : 'None in the next day'}</small></a>
        <a class="tile" href="#lessons" aria-disabled="${!les}"><span class="k">Lessons</span><b>${les}</b><small>${les ? 'Next batch: ' + Math.min(les, +S.batch) : 'All caught up'}</small></a>
      </div>`;
    wkHtml = `<section><h2>${lp ? `Level ${lp.level}` : 'WaniKani'}</h2>
        ${lp ? `<div class="row small mute"><span class="sp">${Math.max(0, lp.need - lp.passed) ? Math.max(0, lp.need - lp.passed) + ' more kanji to level up' : 'Ready to level up'}</span><span>${lp.passed} / ${lp.total} kanji</span></div><div class="meter"><i style="width:${lp.total ? lp.passed / lp.total * 100 : 0}%"></i></div>` : ''}
        <div class="stages">${[['apprentice', 'Appr.'], ['guru', 'Guru'], ['master', 'Master'], ['enlightened', 'Enl.'], ['burned', 'Burned']].map(([k, n]) => `<div><b>${s[k]}</b><span>${n}</span></div>`).join('')}</div>
        ${les ? '<p class="small" style="margin:16px 0 0"><a href="#lessons-pick">Pick which lessons to do</a></p>' : ''}</section>
      <section><h2>Coming up</h2><p class="small mute" style="margin:0">${fc.reduce((a, b) => a + b, 0)} in 24 h</p>
        <div class="bars" role="img" aria-label="Reviews per hour for the next 24 hours">${fc.map((n, i) => `<div class="${n ? '' : 'z'}" style="height:${n / max * 100}%" title="+${i + 1}h: ${n}"></div>`).join('')}</div>
        <div class="row small faint" style="margin-top:4px"><span>now</span><span class="sp"></span><span>+12h</span><span class="sp"></span><span>+24h</span></div></section>`;
  }
  const { p: pl, dn, all } = planStatus(), nt = pl.tasks.find(x => !taskDone(x)), left = pl.tasks.reduce((a, t) => a + taskMins(t), 0);
  const kd = dayKanji(), f = focusItems().out[0], nm = Media.next();
  main.innerHTML = `<section class="band"><div class="band-top"><div><h1>${hello}${WK.user ? '、' + esc(WK.user.username) : ''}</h1>
        <p class="band-facts">${WK.user ? `<span>WaniKani level ${esc(WK.user.level)}</span><br>` : ''}<span>${st ? st + '-day streak' : 'Start a streak today'}</span><br><span>${done.size} / ${L.length} grammar lessons</span></p></div>
      <${kd.href ? `a href="${kd.href}"` : 'div'} class="kday" data-raw><b lang="ja">${esc(kd.ch)}</b><span><span lang="ja">${esc(kd.r)}</span> ${esc(kd.m)}</span></${kd.href ? 'a' : 'div'}></div>
    ${pl.tasks.length ? `<ol class="road" aria-label="Today's plan">${pl.tasks.map(t => `<li class="${taskDone(t) ? 'done' : t === nt ? 'now' : ''}"><a href="${t.href}" aria-label="${esc(t.t)}" title="${esc(t.t)}"><span lang="ja" aria-hidden="true">${taskDone(t) ? '済' : t.icon}</span></a></li>`).join('')}</ol>` : ''}
    <div class="band-next"><div><h2>${all ? 'Done for today. お疲れさま！' : nt ? esc(nt.t) : 'Nothing planned'}</h2>${nt && !all ? `<p>${esc(nt.why)}</p>` : ''}
        <p class="small"><span>${dn} of ${pl.tasks.length} done${all ? '' : ` · about ${fmtMin(left)} left`}</span> · <a href="#today">See the whole plan</a></p></div>${nt && !all ? `<a class="btn pri" href="${nt.href}">Start</a>` : ''}</div>
    ${counts}</section>
    ${(() => { const ex = keyExpiry(); if (!ex) return ''; const d = Math.ceil((ex - Date.now()) / 86400000); return d <= 4 ? `<div class="notice" style="margin-top:22px"><span class="sp">${d > 0 ? `Your Claude key expires in ${d} day${d === 1 ? '' : 's'}.` : 'Your Claude key has probably expired.'} Make a new one at platform.claude.com/settings/keys and paste it in Settings.</span><a class="btn" href="#settings">Settings</a></div>` : ''; })()}
    ${(x => x ? `<div class="notice" style="margin-top:22px"><span class="sp"><b>This device hasn't synced since ${new Date(x.at).toLocaleDateString(JA ? 'ja' : [], { month: 'short', day: 'numeric' })}.</b> <span>Progress from your other devices may be missing here.</span></span><a class="btn" href="#settings">Settings</a></div>` : '')(Sync.stuck())}
    ${wkNote}${vacNote()}
    <div class="homeg">
      <section><h2>Grammar</h2><div class="row"><div class="sp">${hg ? `<span class="small mute"><span>Group ${hg.n}</span> ${esc(hg.t)}</span>` : ''}<h3 style="margin:2px 0 0">${nl ? ruby(nl.title) : wg ? `Firm up group ${wg.n} to open the next one` : 'Every lesson finished'}</h3>${nl ? `<span class="small mute">${esc(nl.short)}</span>` : ''}${wg ? gateLine(wg) : ''}</div>
        ${nl ? `<a class="btn" href="#lesson-${nl.id}">${done.size ? 'Continue' : 'Start lesson 1'}</a>` : wg ? `<a class="btn" href="${!gateOf(wg).test && ckptOpen(wg.to) ? '#checkpoint-' + wg.to : '#practice-g' + wg.n}">${!gateOf(wg).test && ckptOpen(wg.to) ? 'Take the group test' : 'Practice this group'}</a>` : ''}</div>
        <div class="meter"><i style="width:${pct}%"></i></div><p class="small mute" style="margin:0">${pct}% of the course finished</p>
        ${f && !(wg && /^#practice-g/.test(f.href)) && !(nl && f.href === '#lesson-' + nl.id) ? `<div class="row" style="margin-top:18px"><div class="sp"><span class="small mute">Work on next</span><h3 style="margin:2px 0 0">${esc(f.t)}</h3><span class="small mute">${esc(f.d)}</span></div><a class="btn" href="${f.href}">${esc(f.b)}</a></div>` : ''}</section>
      <section>${streakCard(true)}</section>
      ${wkHtml}
    </div>
    ${knownCard()}
    <h2>Practice</h2>
    <div class="acts">
      <a class="act" href="#greview"><span class="ic" lang="ja" aria-hidden="true">文</span><span><b>Grammar reviews</b><span>${(seedCards(), paused()) ? 'Paused' : dueCards().length + ' due now'}</span></span></a>
      <a class="act" href="#write"><span class="ic" lang="ja" aria-hidden="true">書</span><span><b>Writing</b><span>English to Japanese</span></span></a>
      ${WK.ready && hwDeck().length ? `<a class="act" href="#hw"><span class="ic" lang="ja" aria-hidden="true">筆</span><span><b>Handwriting</b><span>${(() => { const d = hwDueList().length, n = hwNew().length; return paused() ? 'Reviews paused' : d ? d + ' reviews due' : n ? n + ' new to learn' : 'Your WaniKani kanji and words by hand'; })()}</span></span></a>` : `<a class="act" href="#draw"><span class="ic" lang="ja" aria-hidden="true">筆</span><span><b>Handwriting</b><span>Draw kana and kanji, stroke by stroke</span></span></a>`}
      <a class="act" href="#practice"><span class="ic" lang="ja" aria-hidden="true">練</span><span><b>Mixed practice</b><span>${done.size ? '15 questions from ' + done.size + ' lessons' : 'Unlocks after lesson 1'}</span></span></a>
      <a class="act" href="#drill"><span class="ic" lang="ja" aria-hidden="true">型</span><span><b>Drills</b><span>Conjugation, mix-ups, dictation, counters</span></span></a>
      <a class="act" href="#reading"><span class="ic" lang="ja" aria-hidden="true">読</span><span><b>Reading</b><span>${unlocked().length} passages${WK.ready ? ' + WaniKani sentences' : ''}</span></span></a>
      <a class="act" href="#listen"><span class="ic" lang="ja" aria-hidden="true">聴</span><span><b>Listening</b><span>Hear it, pick the meaning</span></span></a>
      <a class="act" href="#speak"><span class="ic" lang="ja" aria-hidden="true">話</span><span><b>Speaking</b><span>Say it out loud and get it checked</span></span></a>
      <a class="act" href="#chat"><span class="ic" lang="ja" aria-hidden="true">会</span><span><b>Conversation</b><span>Chat with Claude using what you know</span></span></a>
      <a class="act" href="#stories"><span class="ic" lang="ja" aria-hidden="true">物</span><span><b>Stories</b><span>${STORIES.filter(storyOpen).length} of ${STORIES.length} unlocked</span></span></a>
      <a class="act" href="#focus"><span class="ic" lang="ja" aria-hidden="true">弱</span><span><b>What to work on</b><span>Your weak spots, and what to do next</span></span></a>
      <a class="act" href="#media"><span class="ic" lang="ja" aria-hidden="true">漫</span><span><b>Media checkpoints and goals</b><span>${nm ? `<span data-raw>${esc(nm.name)}</span><span>${Media.status(nm).ready ? 'Ready now' : Math.round(Media.status(nm).p * 100) + '%'}</span>` : 'All four end goals reached'}</span></span></a>
      ${WK.ready ? `<a class="act" href="#extra"><span class="ic" lang="ja" aria-hidden="true">復</span><span><b>Extra study</b><span>Drill Apprentice items, no SRS change</span></span></a>` : ''}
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
    ${/[一-龯]/.test(s.data.characters || '') ? `<p><a class="btn" href="#hwone-${s.id}">筆 Practice writing it</a></p>` : ''}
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

// ---------- group tests ----------
// Every group of lessons ends with a longer test of everything so far. Pass with 80%.
const CKPTS = [6, 12, 18, 24, 30, 36, 42, 48, 54, L.length].filter((k, i, a) => k <= L.length && a.indexOf(k) === i);
const ckptOpen = k => L.slice(0, k).every(l => done.has(l.id));
const ckptRes = () => LS.get('ckpt', {});
function dueCheckpoint() { const r = ckptRes(); const k = CKPTS.filter(ckptOpen).find(k => !(r[k] && r[k].passed)); return k ? { k } : null; }
function ckptRow(i) {
  const k = i; if (!CKPTS.includes(k) || !k) return '';
  const r = ckptRes()[k], open = ckptOpen(k);
  return `<li class="${r && r.passed ? 'done' : open ? 'next' : ''} ckpt"><a href="#checkpoint-${k}"><span class="num">試</span><span><b>Group ${CKPTS.indexOf(k) + 1} test: lessons 1–${k}</b><br><span class="small mute">${r ? `Best ${r.best}%${r.passed ? ', passed' : ', 80% to pass'}` : open ? 'Ready: grammar, reading, listening, writing and speaking' : `Unlocks after lesson ${k}`}</span></span></a></li>`;
}
function ckptQuiz(k) {
  const cov = L.slice(0, k), at = CKPTS[CKPTS.indexOf(k) - 1] || 0, recent = cov.slice(at), earlier = cov.slice(0, at);
  // two questions on every lesson of the group (one point, one combined), and a few on the groups before it
  const set = qSet(); recent.forEach(l => { set.add(() => pointQ(l, Math.floor(Math.random() * drill(l.id).p.length), 1)); set.add(() => mixQ(l, 2)); });
  for (const l of sample(earlier, 6)) set.add(() => mixQ(l, 1));
  const lines = preferKnown(shuffle(recent.concat(sample(earlier, 6))).flatMap(l => lessonSents(l).map(x => [x[0], x[1], l.id])), 12);
  const pool = cov.flatMap(l => l.ex);
  const pick = pickNeed(lines, 12), withL = (q, x) => ({ ...q, lid: x[2] });
  const writable = pick.filter(([jp]) => plain(jp).length <= 16);
  return shuffle([
    ...set.list,
    ...pick.slice(0, 4).map(x => withL(meaningQ(x, pool), x)),
    ...pick.slice(4, 8).map(x => withL({ ...meaningQ(x, pool, 'listen'), audioOnly: true }, x)),
    ...sample(writable.length >= 3 ? writable : pick, 3).map(x => withL(writeQ(x, L[lessonIdx(x[2])]), x)),
    ...(S.speakQ !== false ? pickNeed(speakable(lines), 3).map(x => ({ kind: 'speak', q: x[1], jp: x[0], retry: true, lid: x[2] })) : [])
  ]);
}
// ---------- question bank: drills for every grammar point (data/drills.js, js/conj.js) ----------
// Each lesson has a few grammar points. A point is practised with its own sentences and word forms; "combined"
// questions put the lesson's grammar together with grammar from other finished lessons. Lesson practice, lesson
// tests, group tests, mixed practice and grammar reviews all draw from here, and what was asked lately waits its turn.
const DR = window.DRILLS || {};
// a lesson's questions: the written ones, then the ones made from your words (mySents)
const drills = new Map();
const drill = lid => { let d = drills.get(lid); if (!d) { const b = DR[lid] || { p: [], e: [] }, l = L[lessonIdx(lid)]; d = { p: b.p, e: l ? b.e.concat(mySents(l)) : b.e, n: b.e.length }; drills.set(lid, d); } return d; };
const unmarkQ = s => s.replace(/[[\]]/g, '');
const drillSents = l => drill(l.id).e.map(e => [unmarkQ(e[0]), e[1]]);
const bankSents = l => (DR[l.id] || { e: [] }).e.map(e => [unmarkQ(e[0]), e[1]]);
const writtenSents = l => l.ex.concat(l.read.lines, bankSents(l));
const lessonSents = l => l.ex.concat(l.read.lines, drillSents(l)); // examples, reading and practice sentences
// ---------- sentences from your own words (js/mywords.js, data/frames.js) ----------
// Skeletons for each grammar point are filled with words you know: WaniKani items from the moment you start them, words
// the app taught, or without WaniKani the words of your finished lessons. New words come up most, and words learned long
// ago or burned a little more than the ones in between, so everything keeps coming back. A new set is made whenever you
// learn a word, and after an hour.
const myWords = new Map(), myMeta = new Map(); // lesson id -> bank entries; plain sentence -> {ws: words, fr: skeleton, alts}
let myVer = 0, myAt = 0, needs = new Map(), wkStat = null;
function myStale() { if (!myWords.size && !needs.size && !wkStat) return; myWords.clear(); drills.clear(); needs.clear(); wkStat = null; myUses = null; myVer++; }
// per word: days since you started it and its stage. A word with a kanji you've just started counts as new too.
function wordStat(w) {
  if (!wkStat) {
    wkStat = { v: new Map(), k: new Map() };
    if (WK.ready) for (const a of WK.assignments.values()) {
      const x = a.data.srs_stage >= 1 && WK.subjects.get(a.data.subject_id), c = x && x.data.characters; if (!c || x.object === 'radical') continue;
      wkStat[x.object === 'kanji' ? 'k' : 'v'].set(c, { days: a.data.started_at ? (Date.now() - Date.parse(a.data.started_at)) / 86400000 : 60, stage: a.data.srs_stage });
    }
    wkStat.t = LS.get('taughtat', {});
  }
  const v = wkStat.v.get(w), ks = [...w].map(c => wkStat.k.get(c)).filter(k => k && k.days <= 21), at = wkStat.t[w];
  const s = v ? { ...v } : { days: at ? Date.now() / 86400000 - at / 24 : 60, stage: 0 };
  ks.forEach(k => { s.days = Math.min(s.days, k.days); }); return s;
}
// how much a word needs to come up now
function needOf(w) {
  let n = needs.get(w); if (n != null) return n;
  const u = (wuse || (wuse = LS.get('wuse', {})))[w]; n = MyWords.need({ ...wordStat(w), idle: u ? Math.max(0, Date.now() / 86400000 - u[0] / 24) : null });
  needs.set(w, n); return n;
}
let wuse = null; // word -> [hour it was last in a sentence you answered, times]
const wordsOf = jp => { const m = myMeta.get(plain(jp)); return m ? m.ws : (sentWords(jp) || []).map(x => x[0]); };
function usedWords(ws) {
  if (!ws || !ws.length) return; wuse = LS.get('wuse', {}); const h = Math.floor(Date.now() / 3600000);
  ws.forEach(w => { wuse[w] = [h, ((wuse[w] || [])[1] || 0) + 1]; needs.delete(w); }); LS.set('wuse', wuse);
}
const usedLately = days => { const h = Date.now() / 3600000 - days * 24; return Object.values(LS.get('wuse', {})).filter(x => x[0] >= h).length; };
// how much a sentence is worth asking now: the need of its neediest word, and more if it was made from your words
const sentNeed = jp => { const ws = wordsOf(jp); let m = 0.4; for (const w of ws) m = Math.max(m, needOf(w)); return m * (myMeta.has(plain(jp)) ? 3 : 1); };
// n items, needier sentences likelier, and not two from one skeleton while there are others
function pickNeed(list, n, f = x => x[0]) {
  const xs = list.map(x => [x, Math.pow(Math.random(), 1 / sentNeed(f(x)))]).sort((a, b) => b[1] - a[1]).map(x => x[0]), out = [], rest = [], fr = new Set();
  for (const x of xs) { if (out.length >= n) break; const m = myMeta.get(plain(f(x))); if (m && fr.has(m.fr)) { rest.push(x); continue; } if (m) fr.add(m.fr); out.push(x); }
  return shuffle(out.concat(rest.slice(0, n - out.length)));
}
// which lesson first teaches a kana word
let kanaAt = null;
function kanaMet(w, i) { if (!kanaAt) { kanaAt = new Map(); L.forEach((l, k) => (KV[l.id] || []).forEach(([b]) => { if (!kanaAt.has(b)) kanaAt.set(b, k); })); } const k = kanaAt.get(w); return taught.has(w) || (k != null && (k <= i || done.has(L[k].id))); }
// is this word one the learner knows? i: the lesson being studied, whose words count too (-1: none)
const myWord = (w, i) => !/[一-龯]/.test(w) ? kanaMet(w, i) || studyVocab.has(w) : wkOn() ? wordKnown(w) || (i >= 0 && metWord(w, i)) : taught.has(w) || metWord(w, i);
function regMine(k, m) { myMeta.set(k, { ws: m.w, fr: m.f, alts: m.a || [] }); if (m.p && !SPARTS[k]) SPARTS[k] = m.p; if (!SW[k]) SW[k] = m.s; }
function mySents(l) {
  if (myWords.has(l.id)) return myWords.get(l.id);
  const out = []; myWords.set(l.id, out); if (!window.MyWords) return out; if (myWords.size === 1) myAt = Date.now();
  const i = lessonIdx(l.id), fin = done.has(l.id), allowed = new Set([...done, ...L.slice(0, i + 1).map(x => x.id)]), old = new Set(writtenSents(l).map(x => plain(x[0])));
  const made = MyWords.make({ ok: f => f.l === l.id && f.n.every(id => allowed.has(id)), known: w => myWord(w, fin ? -1 : i), want: needOf, per: 5 });
  for (const x of made) {
    const jp = unmarkQ(x.src), k = plain(jp); if (old.has(k) || !Grammar.fits(jp, allowed)) continue;
    regMine(k, { p: x.parts, w: [...new Set(x.words.map(w => w[0]))], s: x.words.filter(([w]) => /[一-龯]/.test(w)), f: x.n, a: x.alts });
    out.push([x.src, x.en, x.bad, x.f.p, x.hint, 'my' + x.n]);
  }
  return out;
}
window.mySentences = lid => { const l = L[lessonIdx(lid)]; return l ? mySents(l) : []; };
// verbs and adjectives you know, for the form questions. Only ones a person does, so every form makes sense.
let formVer = -1;
function formWords() {
  if (formVer === myVer || !window.MyWords) return; formVer = myVer;
  const en = w => { const v = WK.ready ? subjectByChars(w) : null, g = glossByWord.get(w); return v && v.object !== 'kanji' ? v.data.meanings[0].meaning.toLowerCase() : g ? g[2].split(/[;,(]/)[0].trim() : ''; };
  const list = MyWords.formList().map(([w, r, g, obj]) => { const m = en(w); return m && [MyWords.mark(w, r), g, g === 'a' ? m : /^to /.test(m) ? m : 'to ' + m, obj]; }).filter(Boolean);
  Conj.setMine(list, needOf);
}
// which lesson first uses a word, so form questions only use words you've met
let wordAt = null;
function metWord(w, i) {
  if (!wordAt) { wordAt = new Map(); L.forEach((l, k) => lessonSentences(l).forEach(jp => (SW[plain(jp)] || []).forEach(([b]) => { if (!wordAt.has(b)) wordAt.set(b, k); }))); }
  const k = wordAt.get(plain(w).replace(/する$/, '')); return k != null && (k <= i || done.has(L[k].id));
}
// practice sentences by the grammar they use: lesson id -> [[lesson index, entry index]]
let usesIdx = null, myUses = null;
function sentsUsing(lid) {
  if (!usesIdx) { usesIdx = new Map(L.map(l => [l.id, []])); L.forEach((l, i) => (DR[l.id] || { e: [] }).e.forEach((e, k) => { for (const n of Grammar.needs(e[0].replace(/[[\]]/g, ''))) if (n.id !== l.id) usesIdx.get(n.id).push([i, k]); })); }
  // and the ones made from your words, in finished lessons
  if (!myUses) { myUses = new Map(L.map(l => [l.id, []])); L.forEach((l, i) => { if (!done.has(l.id)) return; const d = drill(l.id); for (let k = d.n; k < d.e.length; k++) for (const id of MyWords.frames[+d.e[k][5].slice(2)].n) if (id !== l.id && myUses.has(id)) myUses.get(id).push([i, k]); }); }
  return (usesIdx.get(lid) || []).concat(myUses.get(lid) || []);
}
// Lately asked questions go to the back of the line. Sentences made from one frame (e[5]) differ by a word or two, so
// after one of them the others wait too, and the next question on the point reads differently.
const GSEEN = 1200;
const seenQ = () => LS.get('gseen', []);
const noteQ = k => { const s = seenQ().filter(x => x !== k); s.push(k); LS.set('gseen', s.slice(-GSEEN)); };
// a sentence made from your words goes by its skeleton, because the words change every time
const isMine = e => String(e[5]).startsWith('my');
const eKey = (lid, k) => { const e = drill(lid).e[k]; return isMine(e) ? `${lid}:${e[5]}` : `${lid}:${hashQ(unmarkQ(e[0]))}`; };
const hashQ = s => { let h = 5381; for (const c of plain(s)) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
// list: [[lesson id, entry index]]. Never seen before seen, then the frame seen longest ago, then the sentence itself, then the
// one whose words need it most.
function freshest(list) {
  const at = new Map(seenQ().map((k, i) => [k, i + 1])), fam = new Map();
  const xs = shuffle(list).map(([lid, k]) => { const f = drill(lid).e[k][5] || `${lid}:${k}`, n = at.get(eKey(lid, k)) || 0; fam.set(f, Math.max(fam.get(f) || 0, n)); return { lid, k, f, n, w: sentNeed(unmarkQ(drill(lid).e[k][0])) * (0.4 + Math.random()) }; });
  xs.sort((a, b) => !!a.n - !!b.n || fam.get(a.f) - fam.get(b.f) || a.n - b.n || b.w - a.w);
  return [xs[0].lid, xs[0].k];
}
const usesNote = (jp, lid) => { const ids = [...new Set([lid, ...Grammar.needs(jp).map(n => n.id)])].map(id => L[lessonIdx(id)]).filter(Boolean); return ids.length > 1 ? `<p class="small mute"><span>Combines:</span> ${ids.map(l => `<a href="#lesson-${l.id}">${ruby(l.title)}</a>`).join(', ')}</p>` : ''; };
const BLANK = '（　）';
// A practice sentence as a question. lv 0: pick the missing part or the meaning. 1: also type it, put the sentence
// in order, or catch it by ear. 2: mostly produce it: type the part or write the whole sentence.
// gram: grammar only, for reviews. No question then turns on what a word means: the English is always there.
function entryQ(l, k, lv, gram) {
  const e = drill(l.id).e[k], [src, en, bad, p, hint] = e, jp = unmarkQ(src), ans = [...src.matchAll(/\[([^\]]+)\]/g)].map(m => m[1]), pt = p < 0 ? 'x' : p;
  const len = plain(jp).length, parts = sentParts(jp), chunks = parts ? parts.filter(x => x.chunk && x.tag !== 's').length : 0, typed = hint != null && ans.length === 1;
  const W = { choose: [6, 3, 1][lv], fill: typed ? [0, 5, 5][lv] : 0, order: chunks >= 3 && chunks <= 7 ? [0, 2, 2][lv] : 0, read: [2, 1, 0][lv], listen: [1, 2, 2][lv], write: len <= 20 && !/[ァ-ヴ]{4,}/.test(plain(jp)) ? [0, 0, 4][lv] : 0 };
  if (gram) W.read = W.listen = W.write = 0;
  let kind = null; { let r = Math.random() * Object.values(W).reduce((a, b) => a + b, 0); for (const x in W) if ((r -= W[x]) < 0) { kind = x; break; } }
  const rule = p >= 0 ? `<p>${ruby(drill(l.id).p[p][1])}</p>` : usesNote(jp, l.id);
  const base = { lid: l.id, pt, key: eKey(l.id, k), ws: wordsOf(jp) }, full = `<div class="row"><div class="jp sp">${ruby(jp)}</div>${sayBtn(jp)}</div>`;
  const pool = drillSents(l).concat(l.ex);
  if (kind === 'read') return { ...meaningQ([jp, en], pool), ...base, why: rule, whyHtml: true };
  if (kind === 'listen') return { ...meaningQ([jp, en], pool, 'listen'), audioOnly: true, ...base, why: rule, whyHtml: true };
  if (kind === 'write') return { ...writeQ([jp, en], l), ...base };
  if (kind === 'order') return { kind: 'order', q: 'Put the pieces in order.', en, jp, why: rule, whyHtml: true, ...base };
  const shown = src.replace(/\[[^\]]+\]/g, BLANK), right = ans.join(' … ');
  if (kind === 'fill') return { kind: 'fill', q: 'Type the missing part.', en, jp: shown, hint, ok: ans[0].split('='), full: jp, why: rule + full, whyHtml: true, ...base };
  const o = shuffle([right, ...bad.map(b => b.replace(/…/g, ' … '))]);
  return { q: ans.length > 1 ? 'Which pair fits?' : 'Which fits?', en, jp: shown, noSay: true, o, a: o.indexOf(right), plainOpts: false, why: rule + full, whyHtml: true, ...base };
}
// "Put 食べる in this form", from js/conj.js
function formQ(c, l, pt, typed) {
  if (!c) return null;
  const base = { q: 'Change the word to this form:', word: c.word, wen: c.en, form: c.form, lid: l.id, pt, key: `${l.id}:f:${c.key}` };
  const why = `<div class="row"><div class="jp sp">${ruby(c.word)} → ${ruby(c.ans)}</div>${sayBtn(c.ans)}</div>${pt !== 'x' ? `<p>${ruby(drill(l.id).p[pt][1])}</p>` : `<p class="small mute"><span>Combines:</span> ${[...new Set(c.ops.map(o => Conj.lessonOf(o, /い$/.test(c.word) && c.word.includes('|') && Conj.all().some(w => w[0] === c.word && w[1] === 'a'))))].map(id => `<a href="#lesson-${id}">${ruby(L[lessonIdx(id)].title)}</a>`).join(', ')}</p>`}`;
  if (typed) return { kind: 'fill', ...base, ok: c.ok, ans: c.ans, why, whyHtml: true };
  const o = shuffle([c.ans, ...c.wrong]); return { ...base, o, a: o.indexOf(c.ans), plainOpts: false, why, whyHtml: true };
}
const drillScope = upTo => (formWords(), { known: w => metWord(w, upTo) || myWord(plain(w), upTo), taught: id => done.has(id) || lessonIdx(id) <= upTo });
// words you know first, when WaniKani is connected and the lesson is already behind you
const readable = (l, ks) => { if (!wkOn() || !done.has(l.id)) return ks; const ok = ks.filter(k => !unknownIn(unmarkQ(drill(l.id).e[k][0])).length); return ok.length >= 3 ? ok : ks; };
// about two in three questions use a sentence made from your words, when the lesson has some
const MINE = 0.65;
const mineFirst = list => { const m = list.filter(([lid, k]) => k >= drill(lid).n); return m.length && (m.length === list.length || Math.random() < MINE) ? m : list.filter(([lid, k]) => k < drill(lid).n); };
// A question on one point of a lesson. upTo: index of the lesson being studied (it isn't in "done" yet).
function pointQ(l, p, lv, upTo = -1, gram = false) {
  const d = drill(l.id); if (!d.p[p]) return mixQ(l, lv, upTo, gram);
  if (Math.random() < 0.3) { const c = Conj.point(l.id, p, { ...drillScope(Math.max(upTo, lessonIdx(l.id))), typed: false }); if (c) return formQ(c, l, p, lv > 0 && Math.random() < (lv > 1 ? 0.85 : 0.5)); }
  const old = d.p[p][2].filter(k => !gram || !/read|listen|write|vocab/.test(l.quiz[k].kind || '')); if (old.length && Math.random() < 0.08) { const k = sample(old, 1)[0]; return { ...l.quiz[k], lid: l.id, pt: p, key: `${l.id}:q${k}` }; }
  const ks = readable(l, d.e.map((e, k) => k).filter(k => d.e[k][3] === p));
  return entryQ(l, freshest(mineFirst(ks.map(k => [l.id, k])))[1], lv, gram);
}
// A question that combines this lesson with other grammar already learned. The pool grows with every lesson finished.
function mixQ(l, lv, upTo = -1, gram = false) {
  const i = lessonIdx(l.id), sc = drillScope(Math.max(upTo, i)), r = Math.random();
  if (r < 0.2) { const c = Conj.mix(l.id, { ...sc, typed: false }); if (c) return formQ(c, l, 'x', lv > 0 && Math.random() < (lv > 1 ? 0.85 : 0.5)); }
  if (r > 0.88 && done.has(l.id)) { const v = variantQ(l); if (v) return { ...v, pt: 'x', key: `${l.id}:v:${v.jp}` }; }
  const own = readable(l, drill(l.id).e.map((e, k) => k).filter(k => drill(l.id).e[k][3] < 0)).map(k => [l.id, k]);
  const other = sentsUsing(l.id).filter(([j, k]) => j > i ? done.has(L[j].id) && (!wkOn() || !unknownIn(unmarkQ(drill(L[j].id).e[k][0])).length) : false);
  const [from, k] = freshest(mineFirst(own.concat(other.map(([j, k]) => [L[j].id, k])))), j = lessonIdx(from);
  const q = entryQ(L[j], k, lv, gram); return { ...q, lid: l.id, pt: 'x', why: q.kind === 'write' ? q.why : (j === i ? q.why : usesNote(unmarkQ(drill(L[j].id).e[k][0]), l.id) + `<div class="row"><div class="jp sp">${ruby(unmarkQ(drill(L[j].id).e[k][0]))}</div>${sayBtn(unmarkQ(drill(L[j].id).e[k][0]))}</div>`) };
}
// Builds a set with no question twice
function qSet() {
  const used = new Set(), list = [];
  const add = f => { let q = null; for (let t = 0; t < 10; t++) { q = f(); if (q && !used.has(q.key)) break; } if (q) { used.add(q.key); noteQ(q.key); list.push(q); } return q; };
  return { list, add };
}
// Finishing a lesson takes three steps: practise each point, combine it with earlier grammar, then the lesson test.
const STEP = { point: 4, mix: 8, pass: 0.8 };
function practiceSet(l, i) {
  const s = qSet(), n = drill(l.id).p.length, late = [];
  for (let p = 0; p < n; p++) { s.add(() => pointQ(l, p, 0, i)); s.add(() => pointQ(l, p, 0, i)); }
  const first = s.list.length; for (let r = 2; r < STEP.point; r++) for (let p = 0; p < n; p++) s.add(() => pointQ(l, p, 1, i));
  return s.list.slice(0, first).concat(shuffle(s.list.slice(first)));
}
function combineSet(l, i) {
  const s = qSet(); for (let k = 0; k < STEP.mix; k++) s.add(() => mixQ(l, k < 3 ? 0 : 1, i));
  const back = L.slice(0, i).filter(x => done.has(x.id)); // and two on older lessons, weakest first
  back.sort((a, b) => lessonLevel(a).p - lessonLevel(b).p).slice(0, 4).sort(() => Math.random() - 0.5).slice(0, 2).forEach(x => s.add(() => mixQ(x, 1)));
  return s.list;
}
function lessonTest(l, i) {
  const s = qSet(), n = drill(l.id).p.length, exs = l.ex.concat(drillSents(l)), pool = exs;
  for (let r = 0; r < 2; r++) for (let p = 0; p < n; p++) s.add(() => pointQ(l, p, 1, i));
  for (let k = 0; k < 5; k++) s.add(() => mixQ(l, k < 2 ? 1 : 2, i));
  const own = pickNeed(exs, 40), tag = q => ({ ...q, lid: l.id, key: 't:' + plain(q.jp) + q.kind });
  let at = 0; const next = ok => { while (at < own.length && ok && !ok(own[at])) at++; return own[at++] || own[0]; };
  s.add(() => tag(meaningQ(next(), pool))); for (let k = 0; k < 2; k++) s.add(() => tag({ ...meaningQ(next(), pool, 'listen'), audioOnly: true }));
  for (let k = 0; k < 3; k++) s.add(() => tag(writeQ(next(([jp]) => plain(jp).length <= 18), l)));
  if (S.speakQ !== false) pickNeed(speakable(exs), 2).forEach(([jp, en]) => s.add(() => tag({ kind: 'speak', q: en, jp, retry: true })));
  return s.list;
}
// ---------- groups ----------
// Lessons come in groups. The next group opens when enough lessons of this one are solid in reviews and its test is passed.
const GROUPS = [['The core sentence', 'だ, は and が, adjectives, verbs, negative and past'], ['Particles and describing', 'を に で, transitive pairs, relative clauses, adverbs, polite form'], ['Questions and the て-form', 'This and that, か, joining sentences, ている, can do'],
  ['Conditions, wishes and quotes', 'なる, if and when, must and may, want to, と言う'], ['Favours, requests and counting', 'てみる, あげる and くれる, ください, counters, casual speech, receptive'], ['Respect and certainty', 'Causative, 敬語, こと and もの, かもしれない, べき and はず, すぎる'],
  ['Comparing, seeming and timing', 'そう and らしい, より, やすい, ずに, ながら, まま'], ['Written style and nuance', 'である, さえ, がる, かねる, つつ, まい'], ['Advanced patterns', 'だらけ, 次第, からには, 気 expressions, double particles, もう and まだ'], ['Native reading', 'なんて, compound verbs, long sentences, news, a story']]
  .slice(0, CKPTS.length).map(([t, d], g) => ({ g, n: g + 1, t, d, from: g ? CKPTS[g - 1] : 0, to: CKPTS[g], ls: L.slice(g ? CKPTS[g - 1] : 0, CKPTS[g]) }));
const groupOf = i => GROUPS.find(G => i < G.to) || GROUPS[GROUPS.length - 1];
const SOLID = 5; // the review stage that counts as Solid
const cardIds = l => drill(l.id).p.map((_, k) => `g:${l.id}:${k}`).concat(`g:${l.id}:x`);
function lessonLevel(l) {
  const ids = cardIds(l), cs = ids.map(id => (gsrs[id] || {}).s || 0), ok = cs.filter(s => s >= SOLID).length, need = Math.ceil(ids.length * 0.75);
  return { ok, n: ids.length, solid: done.has(l.id) && ok >= need, p: done.has(l.id) ? cs.reduce((a, s) => a + Math.min(s, SOLID), 0) / (SOLID * ids.length) : 0 };
}
function gateOf(G) {
  const lv = G.ls.map(lessonLevel), solid = lv.filter(x => x.solid).length, need = Math.ceil(G.ls.length * 0.8), r = ckptRes()[G.to];
  return { solid, need, test: !!(r && r.passed), ok: solid >= need && !!(r && r.passed), done: G.ls.filter(l => done.has(l.id)).length };
}
// Open: the first group, a group already started or opened before, or one whose previous group has met its goal
const groupOpen = G => G.g === 0 || G.g <= LS.get('gopen', 0) || GROUPS.slice(G.g).some(X => X.ls.some(l => done.has(l.id))) || gateOf(GROUPS[G.g - 1]).ok;
const lessonOpen = l => groupOpen(groupOf(lessonIdx(l.id)));
// The group holding up the next one, once there's no open lesson left to learn
const waitGroup = () => nextLesson() || done.size >= L.length ? null : GROUPS.filter(groupOpen).pop();
function checkUnlock() {
  const was = LS.get('gopen', null), top = GROUPS.filter(groupOpen).pop().g;
  if (was == null || top > was) { LS.set('gopen', top); if (was != null) { const G = GROUPS[top]; toast(`Group ${G.n} unlocked: ${G.t}!`); return true; } }
  return false;
}
const gateLine = G => { const x = gateOf(G); return `<div class="meter"><i style="width:${Math.round((Math.min(x.solid, x.need) + (x.test ? 1 : 0)) / (x.need + 1) * 100)}%"></i></div><p class="small mute gate"><span>${x.solid} of ${x.need} lessons solid</span> <span>${x.test ? 'Group test passed' : 'Group test not passed yet'}</span></p>`; };
// how each point of a finished lesson is doing in reviews
const pointLevels = l => `<ul class="plv">${cardIds(l).map((id, k) => { const c = gsrs[id], s = c ? c.s : 0; return `<li><span class="sp">${k < drill(l.id).p.length ? ruby(drill(l.id).p[k][0]) : 'Combined with other grammar'}</span><span class="small mute">${s >= 9 ? 'Done' : s >= 7 ? 'Strong' : s >= SOLID ? 'Solid' : 'Learning'}</span><span class="dots" aria-hidden="true">${[1, 2, 3, 4, 5].map(n => `<i class="${s >= n ? 'on' : ''}"></i>`).join('')}</span></li>`; }).join('')}</ul>`;

routes.checkpoints = () => {
  main.innerHTML = `<h1>Group tests</h1><p class="mute">Each group of lessons ends with a longer test of everything so far: grammar, reading, listening, writing and speaking. Score 80% to pass. Passing it is half of what opens the next group; the other half is keeping the group's lessons solid in reviews.</p><ol class="lessons">${CKPTS.map(k => ckptRow(k)).join('')}</ol>`;
};
routes.checkpoint = arg => {
  const k = +arg; if (!CKPTS.includes(k)) return routes.checkpoints();
  if (!ckptOpen(k)) { const nl = nextLesson(); main.innerHTML = `<p class="small"><a href="#checkpoints">Group tests</a></p><h1>Group ${CKPTS.indexOf(k) + 1} test: lessons 1–${k}</h1><div class="card empty"><p>This test unlocks when lessons 1 to ${k} are done.</p>${nl ? `<a class="btn pri" href="#lesson-${nl.id}">Continue the course</a>` : ''}</div>`; return; }
  const r = ckptRes()[k];
  main.innerHTML = `<p class="small"><a href="#checkpoints">Group tests</a></p><h1>Group ${CKPTS.indexOf(k) + 1} test: lessons 1–${k}</h1><p class="mute">Everything so far, mixed together: grammar, reading, listening, writing${S.speakQ !== false ? ' and speaking' : ''}. Score 80% to pass.${r ? ` Your best: ${r.best}%.` : ''} You can leave and come back; it picks up where you stopped.</p><div id="quiz"></div>`;
  const key = 'quiz.ckpt.' + k, rq = resumable(key, () => ckptQuiz(k)), qs = rq.qs;
  const tally = LS.get(key + '.tally', {});
  runQuiz($('#quiz'), qs, (score, total = qs.length) => {
    const pct = Math.round(score / Math.max(1, total) * 100), pass = pct >= 80, res = ckptRes(), prev = res[k];
    res[k] = { best: Math.max(pct, prev ? prev.best : 0), passed: pass || !!(prev && prev.passed), last: pct, at: Date.now() }; LS.set('ckpt', res); LS.del(key + '.tally'); bump('ckpt'); const opened = checkUnlock(), G = GROUPS[CKPTS.indexOf(k)], gate = gateOf(G);
    const names = { grammar: 'Grammar', vocab: 'Vocabulary', read: 'Reading', listen: 'Listening', write: 'Writing', speak: 'Speaking' };
    const rows = Object.keys(names).filter(x => tally[x]).map(x => { const [rt, n] = tally[x], a = rt / n; return `<tr><td>${names[x]}</td><td><div class="meter" style="margin:0;min-width:120px"><i style="width:${a * 100}%;${a < 0.7 ? 'background:var(--bad)' : ''}"></i></div></td><td class="small">${rt} / ${n}</td></tr>`; }).join('');
    return `<div class="stamp">${pass ? '合' : '試'}</div><p><b>${pct}%</b> (${score} / ${total}). ${pass ? 'Passed. Well done!' : 'Not quite 80% yet. Review what you missed, then try again another day.'}</p>
      <table class="t" style="margin:10px 0">${rows}</table>${opened ? `<p><b>Group ${G.n + 1} is open.</b></p>` : pass && GROUPS[G.n] && !groupOpen(GROUPS[G.n]) ? `<p class="small mute">Group ${G.n + 1} opens when ${gate.need} of this group's lessons are solid in reviews. You have ${gate.solid} so far.</p>` : ''}
      <div class="row"><a class="btn${pass ? '' : ' pri'}" href="#focus">What to work on</a><button class="btn" data-act="again">Take it again</button></div>`;
  }, act => { if (act === 'again') { LS.del(key); go(); } }, { test: true, saveKey: key, state: rq.state, onAnswer: (q, right) => { const kk = q.kind === 'fill' || q.kind === 'order' ? 'grammar' : q.kind || 'grammar', t = LS.get(key + '.tally', {}); t[kk] = t[kk] || [0, 0]; t[kk][1]++; if (right) t[kk][0]++; LS.set(key + '.tally', t); Object.assign(tally, t); } });
};

routes.grammar = () => {
  seedCards(); checkUnlock();
  const nl = nextLesson(), wait = waitGroup(), due = dueCards().length;
  const row = l => { const i = L.indexOf(l), ok = done.has(l.id), v = ok ? lessonLevel(l) : null; return `<li class="${ok ? 'done' : nl && nl.id === l.id ? 'next' : ''}"><a href="#lesson-${l.id}"><span class="num">${ok ? '済' : i + 1}</span><span><b>${ruby(l.title)}</b><br><span class="small mute">${esc(l.short)}</span></span><span class="small mute">${v ? (v.solid ? 'Solid' : Math.round(v.p * 100) + '%') : ''}</span></a></li>`; };
  main.innerHTML = `<h1>Grammar</h1>
    <p class="mute">Lessons come in groups. The next group opens once most lessons in this one are solid and you've passed its test. A lesson turns solid as you get its questions right in grammar reviews, over about four days.</p>
    ${done.size ? `<div class="row" style="margin-top:16px"><a class="btn pri" href="#greview">${due ? `Grammar reviews (${due})` : 'Grammar reviews'}</a><a class="btn" href="#practice">Mixed practice</a></div>` : ''}
    ${GROUPS.map(G => { const open = groupOpen(G), x = gateOf(G), nextG = GROUPS[G.g + 1], cur = open && nextG && !groupOpen(nextG);
      if (!open) return `<section class="lgroup shut"><h2><span>Group ${G.n}</span> ${esc(G.t)}</h2><p class="small mute">${esc(G.d)}</p><details><summary class="small"><span>Locked.</span> <span>Lessons ${G.from + 1}–${G.to}</span></summary><ol class="lessons">${G.ls.map((l, k) => `<li><span class="locked"><span class="num">${G.from + k + 1}</span><span><b>${ruby(l.title)}</b><br><span class="small mute">${esc(l.short)}</span></span><span></span></span></li>`).join('')}</ol></details></section>`;
      return `<section class="lgroup"><h2><span>Group ${G.n}</span> ${esc(G.t)}</h2><p class="small mute">${esc(G.d)}</p>${cur ? `${gateLine(G)}` : ''}
      <ol class="lessons">${G.ls.map(row).join('')}${ckptRow(G.to)}</ol>${wait && wait.g === G.g ? `<div class="row" style="margin-top:10px"><a class="btn" href="#practice-g${G.n}">Practice this group</a></div>` : ''}</section>`; }).join('')}`;
};

routes.lesson = id => {
  const i = lessonIdx(id); if (i < 0) return routes.grammar();
  const l = L[i];
  if (!lessonOpen(l) && !done.has(id)) return lockedLesson(l, i);
  const tk = 'https://guidetojapanese.org/learn/grammar/' + l.tk;
  const yt = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(l.dolly);
  const prevDone = L.slice(0, i).every(x => done.has(x.id));
  const nw = newWords(l), guide = window.GUIDES && GUIDES[l.id];
  main.innerHTML = `<p class="small"><a href="#grammar">Grammar</a> · <span>Group ${groupOf(i).n}</span> · <span>Lesson ${i + 1} of ${L.length}</span></p>
    <h1>${ruby(l.title)}</h1>
    ${prevDone ? '' : `<p class="card small">Earlier lessons aren't marked done yet. You can still study this one; its examples use their grammar.</p>`}
    ${guide ? `<h2>The lesson</h2><div class="card guide">${guide.map(([h, ...ps]) => `<h3>${ruby(h)}</h3>${ps.map(p => `<p>${ruby(p)}</p>`).join('')}`).join('')}<p class="small faint guide-src">Written for this app. It blends the coverage of Tae Kim's grammar guide with Cure Dolly's way of explaining how Japanese works.</p></div>` : l.core ? `<div class="card core"><h3>Core idea</h3><p>${ruby(l.core)}</p></div>` : ''}
    <div class="row" style="margin-top:12px">${l.tk ? `<a class="btn" href="${tk}" target="_blank" rel="noopener">Tae Kim's chapter</a>` : ''}${l.dolly ? `<a class="btn" href="${yt}" target="_blank" rel="noopener">Related Cure Dolly videos</a>` : ''}</div>
    <h2>${guide ? 'Summary' : 'Key points'}</h2><ul class="pts">${l.points.map(p => `<li>${ruby(p)}</li>`).join('')}</ul>
    ${l.table ? `<div class="scroll"><table class="t">${l.table.map((r, ri) => `<tr>${r.map(c => ri ? `<td class="jp" style="font-size:17px;line-height:1.9">${ruby(c)}</td>` : `<th>${esc(c)}</th>`).join('')}</tr>`).join('')}</table></div>` : ''}
    ${nw.length ? `<h2>New words</h2><div class="card newwords"><p class="small mute" style="margin:0 0 10px">Words this lesson uses that you haven't learned yet. Have a quick look before the examples. Kanji words are underlined in sentences; tap one to see its meaning. Once you finish this lesson (or get one right in the drill), it counts as known everywhere in the app.</p>
      <div class="nw">${nw.map(w => `<${w.id ? `a href="#item-${w.id}"` : 'div'} class="nwi"><span class="jp" lang="ja">${esc(w.b)}</span>${w.r ? `<span class="r" lang="ja">${esc(w.r)}</span>` : ''}${pa(w.b, w.r || w.b)}<span class="m">${esc(w.m || '')}</span></${w.id ? 'a' : 'div'}>`).join('')}</div>
      ${nw.filter(w => w.m).length >= 2 ? '<div class="row" style="margin-top:12px"><button class="btn" id="nwdrill">Quick drill</button></div><div id="nwq" style="margin-top:10px"></div>' : ''}</div>` : ''}
    ${window.DIAGRAMS && DIAGRAMS[l.id] ? `<h2>See it</h2><div class="card diagram" id="diagram"></div>` : ''}
    <h2>Examples</h2><p class="small mute">Tap a sentence to show its furigana, tap the English to reveal it, and press the speaker to hear it.${spotRanges(l.ex.map(x => x[0]).join(''), l.id).length ? ' <mark class="gp">Highlighted</mark>: this lesson\'s grammar.' : ''}${wkOn() ? ' Sentences that use only kanji you know on WaniKani come first.' : ''}</p>
    <div class="row" style="margin-bottom:8px"><button class="btn" id="partsbtn" aria-pressed="${S.parts ? 'true' : 'false'}">Sentence parts</button><span class="small mute parts-key" ${S.parts ? '' : 'hidden'}><span class="pt pt-n">word</span> <span class="pt pt-p">particle</span> <span class="pt pt-v">verb / adjective</span> <span class="pt pt-a">ending</span></span></div>
    <div class="${S.parts ? 'showparts' : ''}" id="exwrap">${exList(byKnown(l.ex), l.id)}</div>
    ${(m => m.length >= 2 ? `<h2>With words you know</h2><p class="small mute">This lesson's grammar with words you've learned, new ones first. A fresh set appears whenever you learn a word, and the lesson's questions use them too.</p><div class="${S.parts ? 'showparts' : ''}" id="mywrap">${exList(m, l.id)}</div>` : '')(pickNeed(mySents(l).map(e => [unmarkQ(e[0]), e[1]]), 6))}
    <h2>Build it yourself</h2><p class="small mute">Put the pieces in order to make the Japanese for each English sentence.</p><div class="card" id="bg"></div>
    <h2>${wkOn() ? 'Your WaniKani sentences' : 'More example sentences'}</h2><div class="card" id="gen"></div>
    <h2>Reading: ${esc(l.read.title)}</h2>${l.read.note ? `<p class="small mute">${esc(l.read.note)}</p>` : ''}
    <div class="row" style="margin-bottom:8px"><button class="btn" id="playall">${icon.say} Play the whole passage</button><button class="btn" id="shadow">Shadow it</button>${Speech.can() ? '<button class="btn" id="shadowck">Shadow and check me</button>' : ''}</div>
    <div class="${S.parts ? 'showparts' : ''}" id="rdwrap">${exList(l.read.lines, l.id)}</div>
    <div id="finish"></div>`;
  if ($('#gen')) genBox(l, i);
  TTS.prefetch(l.ex.concat(l.read.lines).map(([jp]) => plain(jp)));
  const pb = $('#partsbtn'); if (pb) pb.onclick = () => { S.parts = !S.parts; saveS(); pb.setAttribute('aria-pressed', S.parts); $('.parts-key').hidden = !S.parts; ['#exwrap', '#mywrap', '#rdwrap'].forEach(x => $(x) && $(x).classList.toggle('showparts', S.parts)); };
  builderGame($('#bg'), preferKnown(l.ex.concat(l.read.lines, mySents(l).map(e => [unmarkQ(e[0]), e[1]])), 5));
  if ($('#diagram')) { try { DIAGRAMS[l.id]($('#diagram'), { ruby, esc, say: (t, b) => TTS.speak(t, b), sayBtn, plain }); } catch (e) { $('#diagram').closest('.card').previousElementSibling.remove(); $('#diagram').remove(); } }
  const dr = $('#nwdrill'); if (dr) dr.onclick = () => {
    const ws = nw.filter(w => w.m), extra = sample([...WK.subjects.values()].filter(x => x.object === 'vocabulary'), 12).map(x => x.data.meanings[0].meaning);
    const qs = sample(ws, 8).map(w => { const o = shuffle([w.m, ...sample([...new Set(ws.map(x => x.m).concat(extra))].filter(m => m !== w.m), 3)]); return { q: 'What does this mean?', jp: w.r ? `{${w.b}|${w.r}}` : w.b, o, a: o.indexOf(w.m), plainOpts: true, word: w.b, mean: wordMeanings(w.b, w.m) }; });
    dr.remove(); runQuiz($('#nwq'), qs, sc => `<p><b>${sc} / ${qs.length}</b> new words.</p>`, () => {}, { onAnswer: (q, right) => { if (right) teach([q.word]); } });
  };
  $('#shadow').onclick = e => shadowRun(l.read.lines, e.currentTarget, [...$('#playall').closest('.row').nextElementSibling.querySelectorAll('li')]);
  const sck = $('#shadowck'); if (sck) sck.onclick = e => shadowRun(l.read.lines, e.currentTarget, [...$('#playall').closest('.row').nextElementSibling.querySelectorAll('li')], true);
  $('#playall').onclick = async e => { for (const [jp] of l.read.lines) { if (!document.body.contains(e.target)) break; await TTS.speak(plain(jp), e.currentTarget); } };
  finishBox($('#finish'), l, i);
};
function lockedLesson(l, i) {
  const G = groupOf(i), P = GROUPS.filter(groupOpen).pop();
  main.innerHTML = `<p class="small"><a href="#grammar">Grammar</a> · <span>Group ${G.n}</span> · <span>Lesson ${i + 1} of ${L.length}</span></p><h1>${ruby(l.title)}</h1>
    <p class="mute">This lesson is in group ${G.n}, which isn't open yet. Group ${P.n + 1} opens next, once group ${P.n} is firm enough to build on.</p><h2><span>Group ${P.n}</span> ${esc(P.t)}</h2>${gateLine(P)}
    <div class="row"><a class="btn pri" href="#greview">Grammar reviews</a><a class="btn" href="#grammar">Back to lessons</a></div>`;
}
// The end of a lesson: 1 practise each point, 2 combine with earlier grammar, 3 the lesson test. LS 'lp' keeps the step.
function finishLesson(l) {
  if (done.has(l.id)) return; const before = STORIES.filter(storyOpen).length, words = newWords(l).map(w => w.b);
  done.add(l.id); saveDone(); teach(words); bump('lesson'); seedCards();
  const ns = STORIES.filter(storyOpen); toast(ns.length > before ? 'Lesson done. New story unlocked: ' + ns[ns.length - 1].en + '!' : 'Lesson passed. Its first reviews are in 4 hours.');
}
function finishBox(box, l, i) {
  const lp = LS.get('lp', {}), fin = done.has(l.id), at = fin ? 3 : Math.min(2, lp[l.id] || 0), n = drill(l.id).p.length;
  const steps = [['Practice each point', `${n * STEP.point} questions, more if you miss some`], ['Combine it', i ? 'Questions that mix in grammar you already know' : 'This lesson\'s points mixed together'], ['Lesson test', 'Everything at once. Score 80% to finish the lesson']];
  box.innerHTML = fin ? `<h2>How it's sticking</h2><p class="small mute">Each point comes back in grammar reviews with a different question every time. Five dots is solid.</p>${pointLevels(l)}<div class="row" style="margin-top:14px"><button class="btn pri" id="more">Practice this lesson</button><button class="btn" id="retest">Take the test again</button></div><div id="quiz" style="margin-top:14px"></div>`
    : `<h2>Finish the lesson</h2><ol class="lessons steps">${steps.map(([t, d], k) => `<li class="${k < at ? 'done' : k === at ? 'next' : ''}"><div class="mrow"><span class="num" lang="ja" aria-hidden="true">${k < at ? '済' : '一二三'[k]}</span><span><b>${t}</b><br><span class="small mute">${d}</span></span></div></li>`).join('')}</ol><div id="quiz"></div>`;
  LS.del('quiz.lesson.' + l.id); // the short quiz this replaced
  const q = $('#quiz', box), again = () => { finishBox(box, l, i); $('.steps,.plv', box).scrollIntoView({ block: 'start' }); };
  const setStep = k => { const x = LS.get('lp', {}); if (!done.has(l.id)) { x[l.id] = Math.max(k, x[l.id] || 0); LS.set('lp', x); } };
  // a missed question brings another one on the same point
  const retry = m => { let z = null; for (let t = 0; t < 8; t++) { z = m.pt === 'x' ? mixQ(L[lessonIdx(m.lid)] || l, 0, i) : pointQ(l, m.pt, 0, i); if (z && z.key !== m.key) break; } if (z) noteQ(z.key); return z; };
  const practise = () => { const key = 'quiz.lp1.' + l.id, rq = resumable(key, () => practiceSet(l, i)); runQuiz(q, rq.qs, () => { setStep(1); return `<p><b>Every point practiced.</b> ${fin ? '' : 'Next, use them together with what you already know.'}</p><div class="row"><button class="btn pri" data-act="go">${fin ? 'Done' : 'Go to step 2'}</button></div>`; }, again, { saveKey: key, state: rq.state, again: retry }); };
  const combine = () => { const key = 'quiz.lp2.' + l.id, rq = resumable(key, () => combineSet(l, i)); runQuiz(q, rq.qs, () => { setStep(2); return `<p><b>Combined.</b> The lesson test is next.</p><div class="row"><button class="btn pri" data-act="go">Go to the test</button></div>`; }, again, { saveKey: key, state: rq.state, again: retry }); };
  const test = () => {
    const key = 'quiz.lp3.' + l.id, rq = resumable(key, () => { LS.del(key + '.miss'); return lessonTest(l, i); });
    runQuiz(q, rq.qs, (score, total = rq.qs.length) => {
      const pass = score / Math.max(1, total) >= STEP.pass, was = done.has(l.id), miss = LS.get(key + '.miss', {}); LS.del(key + '.miss'); if (pass) finishLesson(l);
      const nx = nextLesson(), G = groupOf(i), left = G.ls.filter(x => !done.has(x.id)).length, weak = Object.keys(miss).filter(k => miss[k] && drill(l.id).p[k]).map(k => `<li>${ruby(drill(l.id).p[k][0])}</li>`).join('');
      return `<p><b>${Math.round(score / Math.max(1, total) * 100)}%</b> (${score} / ${total}). ${pass ? was ? 'Still solid.' : 'Passed. Its points now come back in grammar reviews.' : 'You need 80% to finish the lesson.'}</p>${weak ? `<p class="small mute" style="margin-bottom:0">Points to look at again:</p><ul class="pts">${weak}</ul>` : ''}
        <div class="row" style="margin-top:12px">${pass ? '' : '<button class="btn pri" data-act="weak">Practice what you missed</button><button class="btn" data-act="retest">Take the test again</button>'}${pass && nx && !was ? `<a class="btn pri" href="#lesson-${nx.id}">Next lesson</a>` : pass && !left && !gateOf(G).test ? `<a class="btn pri" href="#checkpoint-${G.to}">Take the group test</a>` : ''}${pass ? '<button class="btn" data-act="go">See how it\'s sticking</button>' : ''}</div>`;
    }, act => { if (act === 'weak') { const key2 = 'quiz.lp4.' + l.id; LS.del(key2); const s = qSet(), ps = Object.keys(lastMiss); (ps.length ? ps : ['x']).forEach(p => { for (let k = 0; k < Math.max(3, Math.ceil(8 / Math.max(1, ps.length))); k++) s.add(() => p === 'x' ? mixQ(l, k ? 1 : 0, i) : pointQ(l, +p, k < 2 ? 0 : 1, i)); }); runQuiz(q, s.list, () => `<p><b>Good.</b> Ready to try the test again?</p><div class="row"><button class="btn pri" data-act="go">Go to the test</button></div>`, again, { again: retry }); } else again(); if (act === 'retest' && fin) test(); },
    { test: true, saveKey: key, state: rq.state, onAnswer: (m, right) => { const x = LS.get(key + '.miss', {}), k = m.pt == null ? 'x' : m.pt; if (!right) x[k] = (x[k] || 0) + 1; else if (m.missed) { x[k] = Math.max(0, (x[k] || 1) - 1); if (!x[k]) delete x[k]; } LS.set(key + '.miss', x); lastMiss = x; } });
  };
  let lastMiss = LS.get('quiz.lp3.' + l.id + '.miss', {});
  if (fin) { $('#more', box).onclick = practise; $('#retest', box).onclick = test; if (LS.get('quiz.lp3.' + l.id, null)) test(); else if (LS.get('quiz.lp1.' + l.id, null)) practise(); }
  else [practise, combine, test][at]();
}

// More example sentences for a lesson, found on the device: WaniKani's example sentences for words you've started
// (given furigana from WaniKani's readings), stories and passages you've opened, and other lessons' sentences.
// Each one has this lesson's grammar, uses only grammar up to this lesson, and (with WaniKani) only words you know.
// With a Claude key there's also an optional button to have Claude write new ones.
const genFor = l => (LS.get('gen.' + l.id, null) || { list: [] }).list;
// Lessons with no rule in js/grammar.js: what a sentence needs to show the lesson's grammar
const LESSON_MARK = {
  'state-of-being': /だ|じゃない|じゃなかった/, 'particles-wa-mo-ga': /[はもが]/, 'adjectives': /[しいかく]い|な[{一-龯ぁ-ゖ]|くない/, 'verb-particles': /[をにでへ]/,
  'noun-particles': /[とやの]/, 'adverbs-endings': /[よね][。！？]|[よね]$|く[^な]|に[^はがを]/, 'kosoado': /[こそあど](?:れ|こ|の|んな|ちら)/,
  'addressing-people': /さん|くん|ちゃん|先生|あなた|君/, 'questions': /か[。？！]|か$|？|誰|だれ|何|なに|なん|どこ|いつ|どう|どれ|どの/,
  'numbers-counters': /[0-9０-９一二三四五六七八九十百千万]|ひとつ|ふたつ|いくつ|いくら|何[人本枚匹時]/, 'ki-expressions': /気/,
  'double-particles': /には|では|へは|とは|にも|でも|からは|までは|との|への|での|からの/, 'mou-mada': /もう|まだ/, 'nante-nanka': /なんて|なんか/
};
const hasLessonGrammar = (jp, l) => Grammar.RULES.some(r => r[0] === l.id) ? spotRanges(jp, l.id).length > 0 : LESSON_MARK[l.id] ? LESSON_MARK[l.id].test(plain(jp)) : true;
// Furigana for a WaniKani sentence from WaniKani's own readings: {kanji|reading} for every kanji word, or null if any is unclear
let wkRubyIdx = null;
function wkAnnotate(jp) {
  if (!WK.ready) return null;
  if (!wkRubyIdx || wkRubyIdx.sig !== WK.subjects.size) { const m = new Map(); for (const x of WK.subjects.values()) { const w = wkRuby(x); if (w) { const a = m.get(w.b) || []; a.push({ ...w, known: studyVocab.has(x.data.characters) }); m.set(w.b, a); } } wkRubyIdx = { sig: WK.subjects.size, m }; }
  const M = wkRubyIdx.m, K = /[一-龯々]/; let out = '', i = 0;
  while (i < jp.length) {
    if (!K.test(jp[i])) { out += jp[i++]; continue; }
    let j = i; while (j < jp.length && K.test(jp[j])) j++;
    let hit = null;
    for (let n = j - i; n >= 1 && !hit; n--) {
      const b = jp.slice(i, i + n), e = i + n;
      const ok = w => (!w.pre || jp.slice(i - w.pre.length, i) === w.pre) && (w.ok ? e === j && (w.ok.length === 1 ? /[ぁ-ゖ]/.test(jp[e] || '') : jp[e] === w.ok[0]) : true);
      const score = w => (w.ok && jp.startsWith(w.ok, e) ? 4 : 0) + (w.pre ? 2 : 0) + (w.known ? 1 : 0);
      const c = (M.get(b) || []).filter(ok).sort((p, q) => score(q) - score(p))[0];
      if (c) hit = [b, c.rs[0]];
    }
    if (!hit) return null;
    out += `{${hit[0]}|${hit[1]}}`; i += hit[0].length;
  }
  return out;
}
// WaniKani example sentences for words you've started, with furigana (worked out once per sync)
let wkAnn = null;
function wkAnnotated() {
  if (!WK.ready) return [];
  const sig = WK.subjects.size + '|' + WK.assignments.size + '|' + studyVocab.size;
  if (wkAnn && wkAnn.sig === sig) return wkAnn.list;
  const list = [];
  for (const x of WK.contextSentences(1)) { if (x.jp.length > 40) continue; const a = wkAnnotate(x.jp); if (a) list.push([a, x.en]); }
  wkAnn = { sig, list }; return list;
}
function foundSentences(l, i) {
  const allowed = new Set(L.slice(0, i + 1).map(x => x.id)), own = new Set(l.ex.map(([jp]) => plain(jp))), seen = new Set(), out = [];
  const add = (jp, en, src) => { const k = plain(jp); if (!jp || !en || own.has(k) || seen.has(k) || k.length > 40) return; seen.add(k); out.push([jp, en, src]); };
  wkAnnotated().forEach(([jp, en]) => add(jp, en, 'wk'));
  STORIES.filter(storyOpen).forEach(st => storyLines(st).forEach(([jp, en]) => add(jp, en, 'story')));
  L.forEach(x => (done.has(x.id) || x === l ? x.read.lines : []).concat(x !== l ? x.ex : []).forEach(([jp, en]) => add(jp, en, 'app')));
  return out.filter(([jp]) => Grammar.fits(jp, allowed) && hasLessonGrammar(jp, l) && unknownIn(jp).length <= (wkOn() ? 0 : 99));
}
function genBox(l, i) {
  const box = $('#gen'), key = aiKey(), list = genFor(l), pool = foundSentences(l, i), wkN = pool.filter(x => x[2] === 'wk').length;
  const intro = wkOn() ? `Sentences with this lesson's grammar from WaniKani's examples for words you've started, plus stories and other lessons. They only use grammar up to this lesson and words you know, and they're also used in this lesson's quiz.` : `Sentences with this lesson's grammar from stories and other lessons, using only grammar up to this lesson. They're also used in this lesson's quiz.${WK.ready ? '' : ' Connect WaniKani in Settings to get sentences built around your own vocabulary too.'}`;
  const body = list.length
    ? `<p class="small mute" style="margin:0 0 8px">${intro}</p>${exList(list)}<div class="row" style="margin-top:10px">${pool.length > list.length ? '<button class="btn" id="genb">Find a new set</button>' : ''}</div>`
    : pool.length ? `<p class="small mute" style="margin:0 0 10px">${pool.length} more sentence${pool.length === 1 ? '' : 's'} with this grammar${wkN ? `, ${wkN} from your WaniKani words` : ''}. Get up to 10 of them here.</p><button class="btn pri" id="genb">Find sentences for me</button>`
    : `<p class="small mute" style="margin:0">No other sentences with this grammar fit what you know yet. More turn up as you learn more ${wkOn() ? 'WaniKani vocabulary and ' : ''}lessons.</p>`;
  const aiRow = key && keyKind(key) === 'ok' ? `<div class="row" style="margin-top:8px"><button class="btn quiet" id="genai">Or have Claude write new ones</button></div>` : '';
  box.innerHTML = body + aiRow + '<p class="small" id="genmsg" style="margin:8px 0 0"></p>';
  const btn = $('#genb', box);
  if (btn) btn.onclick = () => {
    const prev = new Set(list.map(([jp]) => plain(jp))), fresh = pool.filter(([jp]) => !prev.has(plain(jp)));
    const pick = sample(fresh.length >= 10 ? fresh : pool, 10).map(([jp, en]) => [jp, en]);
    LS.set('gen.' + l.id, { at: Date.now(), list: pick }); genBox(l, i);
  };
  const ab = $('#genai', box);
  if (ab) ab.onclick = async () => {
    ab.disabled = true; ab.textContent = 'Writing sentences…'; $('#genmsg', box).textContent = '';
    try {
      const vocab = [...WK.assignments.values()].filter(a => a.data.srs_stage >= 1).map(a => WK.subjects.get(a.data.subject_id))
        .filter(x => x && x.object.includes('vocabulary') && !x.data.hidden_at).sort((x, y) => needOf(y.data.characters) - needOf(x.data.characters)).slice(0, 900).map(x => x.data.characters + ': ' + ((x.data.readings || []).find(r => r.primary) || { reading: '' }).reading).concat([...taught]).join(', ');
      const allowed = new Set(L.slice(0, i + 1).map(x => x.id));
      const mod = await import('./ai.js');
      const out = await mod.generateSentences({ key, lesson: plain(l.title) + ' (' + l.short + ')', points: l.points.map(plain), examples: l.ex.slice(0, 6).map(([jp]) => plain(jp)), grammarSoFar: L.slice(0, i + 1).map(x => plain(x.title) + ' (' + plain(x.short) + ')').join('; '), notYet: [...new Set(Grammar.RULES.filter(r => lessonIdx(r[0]) > i).map(r => r[1]))].join('; '), kanji: [...new Set([...studyKanji, ...taughtKanji()])].join(''), vocab });
      const ok = out.map(x => [String(x.jp || ''), String(x.en || '')]).filter(([jp, en]) => jp && en && !/[一-龯]/.test(jp.replace(/\{[^}]*\}/g, '')) && unknownIn(jp).length <= 1 && Grammar.fits(jp, allowed));
      if (!ok.length) throw new Error('None of the sentences fit your words and the grammar you know. Try again.');
      LS.set('gen.' + l.id, { at: Date.now(), list: ok }); genBox(l, i);
    } catch (err) { ab.disabled = false; ab.textContent = 'Or have Claude write new ones'; $('#genmsg', box).textContent = 'Could not write sentences: ' + (err.message || err); }
  };
}

function meaningQ([jp, en], pool, kind) {
  const wrong = sample([...new Set(pool.filter(p => p[1] !== en).map(p => p[1]))], 3);
  const o = shuffle([en, ...wrong]);
  return { kind: kind || 'read', q: 'What does this mean?', jp, o, a: o.indexOf(en), plainOpts: true, mean: enFor(jp, en) };
}
// every English translation the app has for this sentence, for typed meaning answers
let jpIdx = null;
function enFor(jp, en) {
  if (!jpIdx) {
    jpIdx = new Map(); const add = ([j, e]) => { if (!e) return; const k = plain(j), x = jpIdx.get(k) || []; if (!x.includes(e)) x.push(e); jpIdx.set(k, x); };
    L.forEach(l => writtenSents(l).forEach(add)); STORIES.forEach(st => storyLines(st).forEach(add));
  }
  return [en, ...(jpIdx.get(plain(jp)) || []).filter(x => x !== en)];
}
// every meaning a word has: the app's word list, the dictionary and WaniKani (with its accepted extra meanings)
function wordMeanings(w, m) {
  const out = Meaning.split(m), g = glossByWord.get(plain(w)), s = WK.ready ? subjectByChars(plain(w)) : null;
  if (g) out.push(...Meaning.split(g[2]));
  if (s && s.object !== 'kanji') for (const x of s.data.meanings.concat((s.data.auxiliary_meanings || []).filter(x => x.type === 'whitelist'))) out.push(x.meaning);
  return [...new Set(out)];
}
// Writing question: English prompt, learner types Japanese.
const writeQ = ([jp, en], lesson) => ({ kind: 'write', q: en, jp, lesson });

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

// ---------- built-in answer checking (js/grader.js): works with no account or key ----------
// Kanji the learner types are read with the model's readings first, then every reading in the app's lessons and stories
// and the learner's WaniKani vocabulary.
// A WaniKani word split into kana before, kanji, and okurigana after, with the reading of the kanji part (食べる → 食 た)
function wkRuby(x) {
  if (!x || x.object !== 'vocabulary' || x.data.hidden_at) return null;
  const m = (x.data.characters || '').match(/^([ぁ-ゖ]*)([一-龯々]+)([ぁ-ゖ]*)$/); if (!m) return null;
  const [, pre, b, ok] = m, out = [];
  for (const rd of (x.data.readings || []).filter(r => r.accepted_answer !== false)) { const r = Kana.kataToHira(rd.reading); if (r.startsWith(pre) && r.endsWith(ok) && r.length > pre.length + ok.length) out.push({ r: r.slice(pre.length, r.length - ok.length), primary: rd.primary }); }
  return out.length ? { pre, b, ok, rs: out.sort((p, q) => q.primary - p.primary).map(o => o.r) } : null;
}
let jpDict = null;
function readingDict() {
  const sig = WK.ready ? WK.subjects.size : 0;
  if (jpDict && jpDict.sig === sig) return jpDict.map;
  const map = new Map(), add = (b, r) => { const x = map.get(b) || []; if (!x.includes(r)) { x.push(r); map.set(b, x); } };
  const scan = jp => String(jp).replace(/\{([^|}]+)\|([^}]+)\}/g, (_, b, r) => { add(b, r); return ''; });
  L.forEach(l => writtenSents(l).concat(genFor(l)).forEach(([jp]) => scan(jp)));
  if (window.MyWords) MyWords.allWords().forEach((r, w) => scan(MyWords.mark(w, r)));
  STORIES.forEach(st => storyLines(st).forEach(([jp]) => scan(jp)));
  if (WK.ready) for (const x of WK.subjects.values()) { const w = wkRuby(x); if (w) w.rs.forEach(r => add(w.b, r)); }
  jpDict = { sig, map }; return map;
}
// Other sentences in the app with the same English count as right answers too
let enIdx = null;
const enKey = s => String(s).toLowerCase().replace(/[‘’]/g, "'").replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim();
function sameEnglish(en, jp) {
  if (!enIdx) {
    enIdx = new Map(); const add = ([j, e]) => { if (!e) return; const k = enKey(e), x = enIdx.get(k) || []; if (!x.includes(j)) x.push(j); enIdx.set(k, x); };
    L.forEach(l => writtenSents(l).forEach(add)); STORIES.forEach(st => storyLines(st).forEach(add));
  }
  return [...new Set((enIdx.get(enKey(en)) || []).concat((myMeta.get(plain(jp)) || {}).alts || []))].filter(x => x !== jp);
}
// ---------- typed answers shown in kanji (js/kanjify.js) ----------
// Romaji typing only makes kana, so an entered answer is shown with the kanji the learner meant: the model's spelling
// where the answer lines up with it, and otherwise words they know (WaniKani vocab they've started, words the app taught).
let kjWords = null;
function typedWords() {
  const sig = (WK.ready ? WK.subjects.size + ':' + studyVocab.size : 0) + ':' + taught.size;
  if (kjWords && kjWords.sig === sig) return kjWords.list;
  const list = [], ok = w => !wkOn() || wordKnown(w);
  GL.w.forEach(([w, r]) => { if (r && ok(w)) list.push([w, r]); });
  if (WK.ready) for (const x of WK.subjects.values()) if (x.object === 'vocabulary' && !x.data.hidden_at && studyVocab.has(x.data.characters)) (x.data.readings || []).filter(r => r.accepted_answer !== false).forEach(r => list.push([x.data.characters, r.reading]));
  kjWords = { sig, list }; return list;
}
// a plain sentence (e.g. Claude's suggestion) marked up with readings from the app, so it can be lined up with an answer
const asMarkup = jp => !jp || jp.includes('{') ? jp : jp.replace(/[一-龯々]+/g, b => { const r = (readingDict().get(b) || [])[0]; return r ? `{${b}|${r}}` : b; });
const kanjified = (ans, models = [], merge = false) => { try { return Kanjify.convert(ans, merge ? { models: models.filter(Boolean), merge } : { models: models.filter(Boolean), words: typedWords() }); } catch (e) { return ans; } };
// what the learner wrote, as shown: saved in kanji already, or converted now against the correction
const wroteAs = e => String(e.ans).includes('{') ? e.ans : kanjified(e.ans, [asMarkup(e.fix)]);
const localGrade = (q, ans) => Grader.check(ans, q.jp, { alts: sameEnglish(q.q, q.jp), parts: sentParts(q.jp), dict: readingDict(), esc, also: window.particleAlso });
const diffBox = d => d ? `<div class="diff"><div><span class="small mute">You wrote</span><span class="jp" lang="ja">${d.mine}</span></div><div><span class="small mute">Model, in kana</span><span class="jp" lang="ja">${d.model}</span></div></div>` : '';

// Optional second opinion from Claude, only for answers the built-in checker marks wrong, and only with a key.
async function aiGrade(q, answer) {
  const key = aiKey();
  if (!key) return null;
  const mod = await import('./ai.js');
  const known = (q.lesson ? unlocked(q.lesson.id) : unlocked()).map(x => plain(x.title)).join('; ');
  return mod.grade({ key, english: q.q, model: plain(q.jp), answer, lesson: q.lesson ? plain(q.lesson.title) : 'mixed review', known });
}

// Quiz runner: multiple choice (reading, listening, grammar) and written answers.
// Quizzes keep their place: progress is saved after every question, so leaving (Settings, another tab, closing the app) and coming back resumes it.
const qSer = q => { const o = { ...q }; if (o.lesson) { o.lessonId = o.lesson.id; delete o.lesson; } const k = plain(o.jp || ''), m = myMeta.get(k); if (m) o.my = { w: m.ws, f: m.fr, a: m.alts, p: SPARTS[k], s: SW[k] }; return o; };
// a saved question made from your words brings its word list along, since the sentence isn't in the app's own data
const qDe = q => { if (q.my) regMine(plain(q.jp), q.my); return deLesson(q); };
const deLesson = q => q.lessonId ? { ...q, lesson: L.find(l => l.id === q.lessonId) } : q;
function resumable(key, make) {
  const st = LS.get(key, null);
  if (st && Array.isArray(st.orig) && Array.isArray(st.queue) && st.i < st.queue.length) return { qs: st.orig.map(qDe), state: st };
  LS.del(key); return { qs: make(), state: null };
}
function runQuiz(box, qs0, endHtml, onAct, opts = {}) {
  let i = 0, score = 0, skipped = 0;
  let qs = qs0.slice(); // questions put off with "Retry later" are added to the end of this queue
  const st = opts.state;
  if (st) { qs = st.queue.map(qDe); i = st.i; score = st.score; skipped = st.skipped || 0; }
  const save = () => { if (opts.saveKey) LS.set(opts.saveKey, { orig: qs0.map(qSer), queue: qs.map(qSer), i, score, skipped }); };
  const label = { read: 'Reading', listen: 'Listening', write: 'Writing', speak: 'Speaking', vocab: 'Vocabulary', fill: 'Type it', order: 'Word order' };
  let miss = null; // the question just missed; with opts.again, another like it joins the end of the queue
  const step = () => { const m = miss; miss = null; if (m && opts.again && qs.length < qs0.length * 2.5) { const z = opts.again(m); if (z) qs.push(z); } delete box.dataset.locked; i++; show(); };
  const finish = right => { miss = right ? null : qs[i]; if (right) score++; markStudied(); track(qs[i], right); opts.onAnswer && opts.onAnswer(qs[i], right); };
  // after a wrong answer: "Mark as right" counts it as correct; "Retry later" takes the miss back and asks it again at the end
  const wrongActs = (q, onRight) => {
    const ov = $('#ovr', box), lt = $('#later', box);
    if (opts.test && lt) lt.remove(); // in a test a miss stays a miss
    const clear = () => { ov && ov.remove(); lt && lt.remove(); };
    if (ov) ov.onclick = () => { miss = null; score++; opts.onAnswer && opts.onAnswer({ ...q, missed: true }, true); clear(); onRight(); };
    if (lt) lt.onclick = () => { miss = null; qs.push(q); clear(); delete box.dataset.locked; i++; show(); };
  };
  box.addEventListener('click', e => { if (e.target.closest('[data-restart]')) { LS.del(opts.saveKey); go(); } });
  const nextBtn = () => { const b = $('#nx', box); b.onclick = step; b.focus(); keyHints(box); };
  const audioBtns = q => {
    const hb = $('#hear', box), play = r => TTS.speak(plain(q.jp), hb, r)
      .then(ok => { if (ok !== false || $('#nosound', box) || !document.body.contains(hb)) return; hb.closest('.row').insertAdjacentHTML('afterend', `<div id="nosound" class="card"><p class="small mute">The audio couldn't play here, so read it instead:</p><div class="jp">${ruby(q.jp)}</div></div>`); });
    hb.onclick = () => play(); $('#slow', box).onclick = () => play(0.65); play();
  };
  // Settings › Meaning questions › Type the meaning: the learner writes the English instead of picking it
  const typedMeaning = (q, head) => {
    box.innerHTML = `<div class="card">${head}
      ${q.audioOnly ? `<div class="row" style="margin:14px 0 4px"><button class="btn pri" id="hear">${icon.say} Play</button><button class="btn" id="slow">Slower</button></div>` : ''}
      <div class="q">${q.audioOnly ? (q.word ? 'What does the word you heard mean?' : 'What does what you heard mean?') : ruby(q.q)}</div>
      ${q.jp && !q.audioOnly ? `<div class="row"><div class="jp sp">${ruby(q.jp)}</div>${q.noSay ? '' : sayBtn(q.jp)}</div>` : ''}
      <form id="mf" class="ansrow" autocomplete="off"><input class="ans" id="ma" inputmode="text" enterkeyhint="go" placeholder="${q.word ? 'Its meaning in English' : 'What it means, in English'}" autocapitalize="off" spellcheck="true" aria-label="Your answer"><button class="btn pri go" aria-label="Submit"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>
      <p class="small faint" style="margin:8px 0 0">${q.word ? 'Any of its meanings counts.' : 'Your own words are fine. You can leave out "I", "it" and so on.'}</p><div class="why" id="why"></div></div>`;
    if (q.audioOnly) audioBtns(q);
    const inp = $('#ma', box), why = $('#why', box);
    const model = () => `${q.audioOnly ? `<div class="row"><div class="jp sp">${ruby(q.jp)}</div>${sayBtn(q.jp)}</div>` : ''}${q.whyHtml && q.lid ? `<p class="small mute" style="margin:8px 0 2px">Meaning in the lesson</p><p>${esc(q.mean[0])}</p>${q.why}` : q.why ? `<p>${q.whyHtml ? q.why : ruby(q.why)}</p>` : `<p class="small mute" style="margin:8px 0 2px">${q.word ? 'Meaning' : 'Meaning in the lesson'}</p><p>${esc(q.word ? q.mean.slice(0, 4).join(', ') : q.mean[0])}</p>`}`;
    $('#mf', box).onsubmit = async e => {
      e.preventDefault(); if (box.dataset.locked) return;
      const ans = inp.value.trim(); if (!ans) { inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake'); return; }
      box.dataset.locked = 1; inp.readOnly = true;
      let r = Meaning.check(ans, q.mean), g = null;
      if (!r.ok && aiKey() && keyKind(aiKey()) === 'ok') {
        why.innerHTML = `<p class="mute">Checking your answer…</p>`;
        try { const mod = await import('./ai.js'); g = await mod.gradeMeaning({ key: aiKey(), japanese: plain(q.jp), reference: q.mean.join(' / '), answer: ans, word: !!q.word }); } catch (err) { g = null; }
      }
      const right = r.ok || !!(g && g.acceptable);
      const note = g && g.note ? esc(g.note) : !right && r.why ? esc(r.why) : r.ok && r.typo && r.typo.length ? `Watch the spelling: ${r.typo.map(([a, b]) => `${esc(a)} → <b>${esc(b)}</b>`).join(', ')}.` : '';
      inp.classList.add(right ? 'ok' : 'bad'); if (!right) { inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake'); }
      finish(right);
      why.innerHTML = `<p><b>${right ? 'Correct.' : 'Not quite.'}</b>${note ? ' <span>' + note + '</span>' : ''}</p>${model()}<div class="row">${right ? '' : '<button class="btn" id="ovr">Mark as right</button><button class="btn" id="later">Retry later</button>'}<span class="sp"></span><button class="btn pri" id="nx">Next</button></div>`;
      if (!right) wrongActs(q, () => inp.classList.replace('bad', 'ok'));
      nextBtn();
    };
    inp.focus();
  };
  // the English to express, or the word to change and the form it should take
  const task = q => q.form ? `<div class="task"><span class="jp" lang="ja">${ruby(q.word)}</span> <span class="mute">${esc(q.wen)}</span><p><b data-raw>${esc(q.form)}</b></p></div>` : q.en ? `<p class="task en">${esc(q.en)}</p>` : '';
  const verdict = (right, note, q) => { $('#why', box).innerHTML = `<p><b>${right ? 'Correct.' : 'Not quite.'}</b>${note ? ' <span>' + note + '</span>' : ''}</p>${q.why || ''}<div class="row">${right ? '' : '<button class="btn" id="ovr">Mark as right</button><button class="btn" id="later">Retry later</button>'}<span class="sp"></span><button class="btn pri" id="nx">Next</button></div>`; };
  // type the missing part of a sentence, or a word in a given form
  const fillIn = (q, head) => {
    box.innerHTML = `<div class="card">${head}<div class="q">${esc(q.q)}</div>${task(q)}${q.jp ? `<div class="jp">${ruby(q.jp)}</div>` : ''}${q.hint ? `<p class="small mute" style="margin:6px 0 0"><span>Use</span> <span class="jp" lang="ja">${ruby(q.hint)}</span></p>` : ''}
      <form id="ff" class="ansrow" autocomplete="off" style="margin-top:12px"><input class="ans jpin" id="fa" inputmode="text" enterkeyhint="go" placeholder="日本語で (romaji turns into kana)" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Your answer"><button class="btn pri go" aria-label="Submit"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form><div class="why" id="why"></div></div>`;
    const inp = $('#fa', box); inp.oninput = () => kanaInput(inp);
    $('#ff', box).onsubmit = e => {
      e.preventDefault(); if (box.dataset.locked) return;
      inp.value = Kana.toKana(inp.value, true); const ans = inp.value.trim();
      if (!ans) { inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake'); return; }
      box.dataset.locked = 1; inp.readOnly = true;
      const flat = x => normJp(x).replace(/ではな/g, 'じゃな').replace(/ではあ/g, 'じゃあ');
      let right = q.ok.some(o => [plain(o), kanaOf(o)].some(x => flat(x) === flat(ans))) || q.ok.some(o => writeMatches(ans, o)), note = '';
      // the whole sentence typed in, or a different answer the checker accepts for this English
      if (!right && q.full) { const whole = writeMatches(ans, q.full); if (whole) right = true; else if (!/\(polite\)|\(casual\)|\(rough\)|\(formal\)|\(humble\)|\(respectful\)/.test(q.en)) { const g = localGrade({ q: q.en, jp: q.full }, q.jp.replace(BLANK, ans).replace(/\{([^|}]+)\|([^}]+)\}/g, '$2')); if (g.ok && g.kind !== 'typo') { right = true; note = esc(g.note || ''); } else if (!g.ok && g.note) note = esc(g.note); } }
      if (right && !note) inp.value = plain(kanjified(ans, q.ok)); inp.classList.add(right ? 'ok' : 'bad'); if (!right) { void inp.offsetWidth; inp.classList.add('shake'); }
      finish(right); verdict(right, note, right ? q : { ...q, why: `<p class="small mute" style="margin:8px 0 2px">Answer</p><p class="jp" lang="ja">${ruby(q.ok[0])}</p>${q.why || ''}` });
      if (!right) wrongActs(q, () => inp.classList.replace('bad', 'ok')); nextBtn();
    };
    inp.focus();
  };
  // tap the pieces of a sentence into order
  const putInOrder = (q, head) => {
    const ch = sentChunks(q.jp), lone = !/[。、？！].+/.test(plain(q.jp)); if (lone) ch.forEach(c => c.html = c.html.replace(/。$/, '')); // the full stop would give the last piece away
    let order = shuffle(ch.map(c => c.k)); if (order.every((k, n) => k === n)) order = order.reverse(); let placed = [];
    box.innerHTML = `<div class="card">${head}<div class="q">${esc(q.q)}</div>${task(q)}<div class="bg-line jp" lang="ja" aria-label="Your sentence"></div><div class="bg-pool jp" lang="ja"></div><div class="row" id="ordrow" style="margin-top:12px"><button class="btn quiet" id="ordclr">Clear</button><span class="sp"></span><button class="btn pri" id="ordchk" disabled>Check</button></div><div class="why" id="why"></div></div>`;
    const line = $('.bg-line', box), pool = $('.bg-pool', box);
    const draw = () => {
      line.innerHTML = placed.map(k => `<button class="bgt on" data-k="${k}">${ch[k].html}</button>`).join('') || '<span class="small faint">Tap the pieces below in order.</span>';
      pool.innerHTML = order.filter(k => !placed.includes(k)).map(k => `<button class="bgt" data-k="${k}">${ch[k].html}</button>`).join('');
      $('#ordchk', box).disabled = placed.length !== ch.length;
      line.querySelectorAll('.bgt').forEach(t => t.onclick = () => { placed = placed.filter(k => k !== +t.dataset.k); draw(); });
      pool.querySelectorAll('.bgt').forEach(t => t.onclick = () => { placed.push(+t.dataset.k); draw(); });
    };
    draw(); $('#ordclr', box).onclick = () => { placed = []; draw(); };
    $('#ordchk', box).onclick = () => {
      if (box.dataset.locked) return; box.dataset.locked = 1;
      const mine = placed.map(k => ch[k].text).join(''), right = normJp(mine) === normJp(plain(q.jp)) || localGrade({ q: q.en, jp: q.jp }, mine).ok;
      line.classList.add(right ? 'ok' : 'bad'); line.querySelectorAll('.bgt').forEach(t => t.onclick = null); $('#ordrow', box).remove();
      finish(right); verdict(right, '', { why: `<div class="row"><div class="jp sp">${ruby(q.jp)}</div>${sayBtn(q.jp)}</div>${q.why || ''}` });
      if (!right) wrongActs(q, () => line.classList.replace('bad', 'ok')); nextBtn();
    };
  };
  const show = () => {
    if (i >= qs.length) { if (opts.saveKey) LS.del(opts.saveKey); box.innerHTML = `<div class="card">${endHtml(score, qs0.length - skipped)}${nextPlanHtml()}</div>`; box.querySelectorAll('[data-act]').forEach(b => b.onclick = () => onAct(b.dataset.act)); return; }
    const q = qs[i];
    save();
    const hc = opts.hideCount ? ' class="cnt"' : ''; // reviews only: tests and practice always show where you are
    const head = `<div class="row small mute${opts.hideCount ? ' sesstop' : ''}"><span${hc}>Question ${i + 1} of ${qs.length}${q.kind ? ' · ' + label[q.kind] : ''}</span>${opts.hideCount ? `${q.kind ? `<span class="cnt-off">${label[q.kind]}</span>` : ''}${countBtn()}` : ''}<span class="sp"></span><span${hc}>${score} correct</span>${opts.saveKey && (st || i) ? '<button class="btn quiet" data-restart style="min-height:30px;padding:0 10px">Start over</button>' : ''}</div><div class="prog${opts.hideCount ? ' cnt' : ''}" style="margin-top:6px"><i style="width:${i / qs.length * 100}%"></i></div>`;
    if (q.kind === 'speak') {
      box.innerHTML = `<div class="card">${head}<div class="q">${q.shadow ? 'Repeat what you hear:' : 'Say this out loud:'}</div><div id="spk"></div>${opts.noSkip ? '' : '<div class="row" style="margin-top:12px"><button class="btn quiet" id="nospk">Can\'t talk right now: skip speaking</button></div>'}<div class="why" id="why"></div></div>`;
      const ns = $('#nospk', box); if (ns) ns.onclick = () => { const rest = qs.slice(i).filter(x => x.kind !== 'speak'); skipped += qs.length - i - rest.length; qs = qs.slice(0, i).concat(rest); show(); };
      speakCard($('#spk', box), q.jp, q.q, { shadow: q.shadow, retry: q.retry, onResult: right => {
        const ns2 = $('#nospk', box); if (ns2) ns2.remove();
        if (box.dataset.locked) return; box.dataset.locked = 1;
        finish(right);
        $('#why', box).innerHTML = `<div class="row">${right ? '' : '<button class="btn" id="ovr">Mark as right</button><button class="btn" id="later">Retry later</button>'}<span class="sp"></span><button class="btn pri" id="nx">Next</button></div>`;
        if (!right) wrongActs(q, () => {}); nextBtn();
      } });
      return;
    }
    if (q.kind === 'write') {
      box.innerHTML = `<div class="card">${head}<div class="q">Write this in Japanese:</div><p style="font-size:1.1em">“${esc(q.q)}”</p>
        <form id="wf" class="ansrow" autocomplete="off"><input class="ans jpin" id="wa" inputmode="text" enterkeyhint="go" placeholder="日本語で (romaji turns into kana)" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Your answer"><button class="btn pri go" aria-label="Submit"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>
        <p class="small faint" style="margin:8px 0 0">Kanji or kana are both fine. You can leave out 私は.</p><div class="why" id="why"></div></div>`;
      const inp = $('#wa', box);
      inp.oninput = () => kanaInput(inp);
      $('#wf', box).onsubmit = async e => {
        e.preventDefault(); if (box.dataset.locked) return;
        inp.value = Kana.toKana(inp.value, true);
        const ans = inp.value.trim(); if (!ans) { inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake'); return; }
        box.dataset.locked = 1; inp.readOnly = true;
        const mk = kanjified(ans, [q.jp, ...sameEnglish(q.q, q.jp)]); inp.value = plain(mk);
        const why = $('#why', box);
        const model = `<p class="small mute" style="margin:8px 0 2px">Model answer</p><div class="row"><div class="jp sp">${ruby(q.jp)}</div>${sayBtn(q.jp)}</div>`;
        if (writeMatches(ans, q.jp)) { inp.classList.add('ok'); finish(true); why.innerHTML = `<p><b>Correct.</b></p>${model}<button class="btn pri" id="nx">Next</button>`; nextBtn(); return; }
        const r = localGrade(q, ans);
        if (r.ok) {
          inp.classList.add('ok'); finish(true);
          why.innerHTML = `<p><b>Correct.</b>${r.kind === 'typo' ? '' : r.note ? ' <span>' + esc(r.note) + '</span>' : ''}</p>${r.kind === 'typo' ? `<p class="small">${esc(r.note)}</p>${diffBox(r.typo)}` : ''}${r.kind === 'alt' ? `<div class="row"><div class="jp sp">${ruby(r.src || q.jp)}</div></div>` : ''}${model}<button class="btn pri" id="nx">Next</button>`;
          nextBtn(); return;
        }
        // a particle swapped or left out, or the wrong tense or form at the end: note the habit
        const ptag = r.particle ? (r.particle.used ? pairTag(r.particle.want, r.particle.used) || 'particle_other' : 'particle_other') : null;
        const tag = ptag || (r.issue && r.issue !== 'other' ? r.issue : null);
        let g = null;
        if (aiKey() && keyKind(aiKey()) === 'ok' && !ptag) { why.innerHTML = `<p class="mute">Checking your answer…</p>`; try { g = await aiGrade(q, ans); } catch (err) { g = null; } }
        if (g && g.acceptable) {
          inp.classList.add('ok'); finish(true);
          why.innerHTML = `<p><b>Correct.</b>${g.natural ? '' : ' It works, but a native speaker would more likely say:'}</p>${!g.natural && g.better ? `<div class="row"><div class="jp sp" lang="ja">${esc(g.better)}</div><button class="say" data-say="${esc(g.better)}" aria-label="Listen">${icon.say}</button></div>` : ''}${g.note ? `<p class="small">${esc(g.note)}</p>` : ''}${model}<button class="btn pri" id="nx">Next</button>`;
          nextBtn(); return;
        }
        const issues = g && Array.isArray(g.issues) ? g.issues : [];
        if (issues.length) issues.forEach(it => recordHabit(it.tag, { ans: mk, fix: g.better || plain(q.jp), note: it.note, en: q.q }));
        else if (tag) recordHabit(tag, { ans: mk, fix: q.jp, note: r.note || '', en: q.q });
        const pnote = r.particle ? `<span>You used</span> ${r.particle.used ? `<b class="jp">${esc(r.particle.used)}</b>` : '<span>no particle</span>'} <span>where</span> <b class="jp">${esc(r.particle.want)}</b> <span>fits.</span> ${ptag && HABITS[ptag] ? `<span class="small">${ruby(HABITS[ptag][3])}</span>` : ''}` : `<span>${esc(r.note || '')}</span>`;
        inp.classList.add('bad'); inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake');
        why.innerHTML = `<p><b>Not quite.</b> ${g && g.note ? esc(g.note) : pnote}</p>${g && g.better ? `<div class="row"><div class="jp sp" lang="ja">${esc(g.better)}</div><button class="say" data-say="${esc(g.better)}" aria-label="Listen">${icon.say}</button></div>` : ''}${r.particle ? '' : diffBox(r.typo)}${model}
          <div class="row"><button class="btn" id="ovr">Mark as right</button><button class="btn" id="later">Retry later</button><span class="sp"></span><button class="btn pri" id="nx">Next</button></div>`;
        finish(false); wrongActs(q, () => inp.classList.replace('bad', 'ok')); nextBtn();
      };
      inp.focus();
      return;
    }
    if (q.kind === 'fill') { fillIn(q, head); return; }
    if (q.kind === 'order') { putInOrder(q, head); return; }
    if (S.meanQ === 'type' && Array.isArray(q.mean) && q.mean.length) { typedMeaning(q, head); return; }
    box.innerHTML = `<div class="card">${head}
      ${q.audioOnly ? `<div class="row" style="margin:14px 0 4px"><button class="btn pri" id="hear">${icon.say} Play</button><button class="btn" id="slow">Slower</button></div>` : ''}
      <div class="q">${q.audioOnly ? 'What did you hear?' : ruby(q.q)}</div>${task(q)}
      ${q.jp && !q.audioOnly ? `<div class="row"><div class="jp sp">${ruby(q.jp)}</div>${q.noSay ? '' : sayBtn(q.jp)}</div>` : ''}
      <div class="opts">${(() => { // choices that look the same in kanji (来ない/来ない) are shown in kana so they can be told apart
        const pl = q.o.map(o => plain(o)), clash = pl.some((x, k) => pl.indexOf(x) !== k);
        return q.o.map((o, k) => `<button class="opt" data-k="${k}">${q.plainOpts ? esc(o) : `<span class="jp" style="font-size:1.1em;line-height:1.8">${clash ? esc(kanaOf(o)) : ruby(o)}</span>`}</button>`).join(''); })()}</div><div class="why" id="why"></div></div>`;
    if (q.audioOnly) audioBtns(q);
    box.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      if (box.dataset.locked) return; box.dataset.locked = 1;
      const k = +b.dataset.k, right = k === q.a;
      finish(right);
      box.querySelectorAll('.opt').forEach((x, j) => { if (j === q.a) x.classList.add('right'); else if (j === k) x.classList.add('wrong'); });
      $('#why', box).innerHTML = `${q.audioOnly ? `<div class="row"><div class="jp sp">${ruby(q.jp)}</div>${sayBtn(q.jp)}</div>` : ''}${q.why && !q.whyHtml ? `<p>${right ? '' : '<b>Not quite.</b> '}${ruby(q.why)}</p>` : `<p>${right ? '<b>Correct.</b>' : '<b>Not quite.</b>'}</p>${q.why || ''}`}<div class="row">${right ? '' : '<button class="btn" id="ovr">Mark as right</button><button class="btn" id="later">Retry later</button>'}<span class="sp"></span><button class="btn pri" id="nx">Next</button></div>`;
      if (!right) wrongActs(q, () => { b.classList.replace('wrong', 'right'); });
      nextBtn();
    });
  };
  show();
}

// ---------- mixed practice (cumulative) ----------
routes.practice = arg => {
  seedCards();
  const weak = arg === 'weak' ? weakLessons().map(x => x.l).filter(l => done.has(l.id)) : null, G = /^g\d+$/.test(arg || '') ? GROUPS[+arg.slice(1) - 1] : null;
  const inG = G ? G.ls.filter(l => done.has(l.id)) : [], pool = weak && weak.length ? weak : inG.length ? inG : unlocked();
  if (!pool.length) { main.innerHTML = `<h1>Mixed practice</h1><div class="card empty"><p>Finish your first grammar lesson to unlock practice.</p><a class="btn pri" href="#lesson-${L[0].id}">Start lesson 1</a></div>`; return; }
  // grammar points you miss, and ones still early in reviews, come up more often
  const w = id => { const c = gsrs[id] || { s: 0 }; return Math.random() * (1 + (c.miss || 0) * 0.8 + Math.max(0, SOLID - c.s) * 0.4 + (id.endsWith(':x') ? 1 : 0)); };
  const pkey = weak ? 'quiz.practice.weak' : inG.length ? 'quiz.practice.g' + G.n : 'quiz.practice';
  const make = () => { const s = qSet(), ids = pool.flatMap(cardIds).map(id => [id, w(id)]).sort((a, b) => b[1] - a[1]).map(x => x[0]); for (let k = 0; k < 15; k++) s.add(() => { const { cid, ...q } = cardQ(ids[k % ids.length]); return q; }); return s.list; };
  const rq = resumable(pkey, make), qs = rq.qs;
  main.innerHTML = `<h1>${weak ? 'Weak grammar' : inG.length ? `Group ${G.n} practice` : 'Mixed practice'}</h1><p class="mute">${weak ? (weak.length ? `15 questions from the ${weak.length} lesson${weak.length === 1 ? '' : 's'} you've been missing most: ${weak.map(l => esc(plain(l.title))).join(', ')}.` : 'No weak lessons right now, so here is a mixed round.') : inG.length ? '15 questions from this group, alone and combined. A miss brings that point back in reviews within 4 hours.' : `15 questions drawn from all ${pool.length} lessons you've finished. Ones you miss come back more often.`}</p><div id="quiz"></div>`;
  runQuiz($('#quiz'), qs, (s, total = qs.length) => `<p><b>${s} / ${total}</b></p><div class="row"><button class="btn pri" data-act="again">Another round</button><a class="btn" href="#grammar">Back to lessons</a></div>`, () => go(), { saveKey: pkey, state: rq.state, onAnswer: () => bump(weak ? 'weak' : 'gprac') });
};

// ---------- reading ----------
function wkSentences() {
  if (!WK.ready) return [];
  // only sentences whose grammar you've finished in the grammar course; more unlock as you go
  return WK.contextSentences(1).filter(x => Grammar.fits(x.jp, done) && !unknownIn(x.jp).length);
}
routes.reading = () => {
  const pool = unlocked();
  const wkN = wkSentences().length;
  main.innerHTML = `<h1>Reading</h1><p class="mute">Passages unlock as you finish lessons. Each one only uses grammar you've already covered.</p>
    <div class="row"><h2 class="sp">Stories</h2><a class="small" href="#stories">All stories</a></div>${storiesList()}
    <h2>Lesson passages</h2>
    ${pool.length ? `<ol class="lessons">${pool.map(l => `<li class="done"><a href="#read-${l.id}"><span class="num">読</span><span><b>${esc(l.read.title)}</b><br><span class="small mute">After: ${esc(l.title)}</span></span><span class="small mute">${passagesRead.has(l.id) ? '✓ read' : l.read.lines.length + ' lines'}</span></a></li>`).join('')}</ol>` : `<div class="card">Finish lesson 1 to unlock your first passage.</div>`}
    <h2>From your WaniKani vocabulary</h2>
    ${WK.ready ? `<div class="card"><p>${wkN} example sentences from words you've started on WaniKani. Only sentences that use grammar you've finished are shown, so more unlock as you complete lessons.</p><a class="btn pri" href="#read-wk" ${wkN ? '' : 'aria-disabled="true"'}>Read 10 sentences</a></div>` : `<div class="card"><p class="mute">Connect WaniKani in Settings to read sentences built around the vocabulary you've learned.</p></div>`}`;
};
routes.read = id => {
  if (id === 'wk') {
    const list = pickNeed(wkSentences(), 10, x => x.jp);
    main.innerHTML = `<p class="small"><a href="#reading">Reading</a></p><h1>WaniKani sentences</h1><p class="mute">Each sentence comes from a vocabulary word you know. The word is shown on the right.</p>
      <ul class="ex ${S.hideEn ? 'hide-en' : ''}">${list.map(s => `<li><button class="say" data-say="${esc(s.jp)}" aria-label="Listen">${icon.say}</button><div><div class="row"><div class="jp sp">${esc(s.jp)}</div><span class="pill">${esc(s.word)}</span></div><div class="en">${esc(s.en)}</div></div>${mineBtn(s.jp, s.en)}</li>`).join('')}</ul>
      <div class="row" style="margin-top:14px"><button class="btn pri" id="rdone">I've read them</button><button class="btn" id="more10">10 more</button></div><div id="rnext"></div>`;
    $('#more10').onclick = () => go();
    $('#rdone').onclick = e => { e.currentTarget.disabled = true; bump('wkread'); bump('read', list.length); toast('Reading done.'); $('#rnext').innerHTML = nextPlanHtml(); };
    return;
  }
  const l = L.find(x => x.id === id); if (!l) return routes.reading();
  main.innerHTML = `<p class="small"><a href="#reading">Reading</a></p><h1>${esc(l.read.title)}</h1>${l.read.note ? `<p class="small mute">${esc(l.read.note)}</p>` : ''}
    <div class="row" style="margin-bottom:10px"><button class="btn pri" id="playall">${icon.say} Play all</button><span class="small mute">Tap a line for furigana, tap the English to reveal it.</span></div>${exList(l.read.lines)}
    <div class="row" style="margin-top:14px"><button class="btn pri" id="rdone">${passagesRead.has(l.id) ? 'Read it again: done' : 'I\'ve read it'}</button>${(() => { const nx = unlocked().find(x => x.id !== l.id && !passagesRead.has(x.id)); return nx ? `<a class="btn" href="#read-${nx.id}">Next passage</a>` : ''; })()}</div><div id="rnext"></div>`;
  $('#rdone').onclick = e => { e.currentTarget.disabled = true; const first = !passagesRead.has(l.id); passagesRead.add(l.id); LS.set('passages.read', [...passagesRead]); bump('passage'); bump('read', l.read.lines.length); toast(first ? 'Passage marked as read.' : 'Nice, read again.'); $('#rnext').innerHTML = nextPlanHtml(); };
  $('#playall').onclick = async e => { const b = e.currentTarget; for (const [jp] of l.read.lines) { if (!document.body.contains(b)) break; await TTS.speak(plain(jp), b); } };
};

// ---------- listening ----------
routes.listen = () => {
  const pool = unlocked();
  const useWk = LS.get('listen.wk', true) && WK.ready;
  let sents = pool.flatMap(lessonSents);
  if (useWk) sents = sents.concat(sample(wkSentences(), 40).map(s => [s.jp, s.en]));
  main.innerHTML = `<h1>Listening</h1><p class="mute">Press play, listen, then ${S.meanQ === 'type' ? 'type' : 'pick'} what it means. The Japanese appears after you answer.${TTS.ok() ? '' : ' <b>This browser has no speech support.</b>'}</p>
    ${WK.ready ? `<label class="row small" style="margin-bottom:10px"><input type="checkbox" id="wkmix" ${useWk ? 'checked' : ''} style="width:22px;height:22px"> Mix in sentences from my WaniKani vocabulary</label>` : ''}
    <div id="quiz"></div>`;
  const cb = $('#wkmix'); if (cb) cb.onchange = () => { LS.set('listen.wk', cb.checked); go(); };
  if (wkOn()) sents = sents.filter(x => !unknownIn(x[0]).length);
  if (sents.length < 4 && wkOn()) { $('#quiz').innerHTML = `<div class="card empty">Not enough sentences use only words you know yet. Finish more lessons here or learn more on WaniKani, and listening practice fills up.</div>`; return; }
  if (sents.length < 4) { $('#quiz').innerHTML = `<div class="card empty">Finish lesson 1 to unlock listening practice.</div>`; return; }
  const rq = resumable('quiz.listen', () => pickNeed(sents, 10).map(ex => ({ ...meaningQ(ex, sents, 'listen'), audioOnly: true }))), qs = rq.qs;
  runQuiz($('#quiz'), qs, s => `<p><b>${s} / ${qs.length}</b> understood by ear.</p><button class="btn pri" data-act="again">Another round</button>`, () => go(), { saveKey: 'quiz.listen', state: rq.state });
};

// ---------- stories ----------
const STORIES = window.STORIES || [];
const storyLines = st => st.paras.flat();
const storyOpen = st => L.slice(0, lessonIdx(st.after) + 1).every(l => done.has(l.id));
const storyLeft = st => L.slice(0, lessonIdx(st.after) + 1).filter(l => !done.has(l.id)).length;
let storiesRead = new Set(LS.get('stories.read', []));
let passagesRead = new Set(LS.get('passages.read', []));
function storyWords(st) {
  const kw = kanaWords('story:' + st.id);
  if (!wkOn()) return kw;
  const seen = new Map(kw.map(w => [w.b, w]));
  addWordsFrom(seen, storyLines(st).map(x => x[0]).concat(st.q.flatMap(q => [q.q, ...q.o])));
  for (const [jp] of storyLines(st)) jp.replace(/\{([^|}]+)\|([^}]+)\}/g, (_, b, r) => { if (!seen.has(b) && isNewWord(b)) seen.set(b, { b, r, ...wordMeaning(b) }); return ''; });
  return [...seen.values()];
}
// grammar a story uses, as lesson titles (from the grammar checker)
const storyGrammar = st => { const ids = new Set(); storyLines(st).forEach(([jp]) => Grammar.needs(jp).forEach(n => ids.add(n.id))); return L.filter(l => ids.has(l.id)); };
const storiesList = () => `<ol class="lessons">${STORIES.map(st => { const open = storyOpen(st), left = storyLeft(st), gate = L[lessonIdx(st.after)];
  return `<li class="${storiesRead.has(st.id) ? 'done' : ''}">${open ? `<a href="#story-${st.id}">` : '<div class="locked" aria-disabled="true">'}<span class="num">${open ? (storiesRead.has(st.id) ? '済' : '話') : '未'}</span><span><b class="jp">${ruby(st.title)}</b> <span class="small mute">${esc(st.en)}</span><br><span class="small mute">${open ? esc(st.blurb) : `Unlocks after lesson ${lessonIdx(st.after) + 1}: ${esc(plain(gate.title))}. ${left} lesson${left === 1 ? '' : 's'} to go.`}</span></span><span class="small mute">${storyLines(st).length} lines</span>${open ? '</a>' : '</div>'}</li>`; }).join('')}</ol>`;
routes.stories = () => {
  const n = STORIES.filter(storyOpen).length;
  main.innerHTML = `<p class="small"><a href="#reading">Reading</a></p><h1>Stories</h1><p class="mute">Longer stories to read and listen to. Each one unlocks when you finish the lessons it needs, and uses only grammar you've learned by then. ${n} of ${STORIES.length} unlocked.</p>${storiesList()}`;
};
routes.story = id => {
  const st = STORIES.find(x => x.id === id); if (!st) return routes.stories();
  if (!storyOpen(st)) { const gate = L[lessonIdx(st.after)]; main.innerHTML = `<p class="small"><a href="#stories">Stories</a></p><h1>${ruby(st.title)}</h1><div class="card empty"><p>This story unlocks after lesson ${lessonIdx(st.after) + 1}, ${ruby(gate.title)}. ${storyLeft(st)} lessons to go.</p><a class="btn pri" href="#lesson-${(nextLesson() || gate).id}">Continue the course</a></div>`; return; }
  const lines = storyLines(st), nw = storyWords(st), gr = storyGrammar(st);
  const listenOnly = sessionStorage.getItem('storyEar') === '1';
  main.innerHTML = `<p class="small"><a href="#stories">Stories</a></p><h1 class="jp">${ruby(st.title)}</h1><p class="mute" style="margin-top:-6px">${esc(st.en)}. ${esc(st.blurb)}</p>
    ${gr.length ? `<p class="small"><span class="mute">Grammar in this story:</span> ${gr.map(l => `<a class="pill" href="#lesson-${l.id}">${esc(plain(l.short || l.title))}</a>`).join(' ')}</p>` : ''}
    ${nw.length ? `<div class="card newwords"><h3>New words</h3><p class="small mute" style="margin:0 0 10px">Words in this story you haven't learned yet. Kanji words are underlined in the story; tap one for its meaning. They count as known once you finish the story.</p><div class="nw">${nw.map(w => `<${w.id ? `a href="#item-${w.id}"` : 'div'} class="nwi"><span class="jp" lang="ja">${esc(w.b)}</span>${w.r ? `<span class="r" lang="ja">${esc(w.r)}</span>` : ''}${pa(w.b, w.r || w.b)}<span class="m">${esc(w.m || '')}</span></${w.id ? 'a' : 'div'}>`).join('')}</div></div>` : ''}
    <div class="row stickyplay" style="margin:12px 0"><button class="btn pri" id="playall">${icon.say} Play the story</button><button class="btn" id="ear" aria-pressed="${listenOnly}">${listenOnly ? 'Show the text' : 'Listen only'}</button><button class="btn" id="sten">Show English</button><button class="btn" id="shadow">Shadow it</button>${Speech.can() ? '<button class="btn" id="shadowck">Shadow and check me</button>' : ''}</div>
    <p class="small mute">Tap a word to look it up, or the space around words to hear the sentence and see its English.</p>
    <div id="storytext" class="${listenOnly ? 'earonly' : ''}">${(() => { let n = 0; return st.paras.map(p => `<div class="card para"><p class="jp storyp" lang="ja">${p.map(([jp]) => `<span class="sent" data-i="${n++}">${glossJp(jp)}</span>`).join('')}</p><p class="tr small" hidden></p><p class="enp small mute" hidden>${esc(p.map(x => x[1]).join(' '))}</p></div>`).join(''); })()}</div>
    <h2>Check your understanding</h2><p class="small mute">Questions about the story, plus a couple of lines to catch by ear.</p><div id="quiz"></div>`;
  TTS.prefetch(lines.map(([jp]) => plain(jp)));
  $('#ear').onclick = () => { sessionStorage.setItem('storyEar', listenOnly ? '0' : '1'); go(); };
  const lis = [...main.querySelectorAll('#storytext .sent')];
  $('#shadow').onclick = e => shadowRun(lines, e.currentTarget, lis);
  const sck = $('#shadowck'); if (sck) sck.onclick = e => shadowRun(lines, e.currentTarget, lis, true);
  $('#sten').onclick = e => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', on); e.currentTarget.textContent = on ? 'Hide English' : 'Show English'; main.querySelectorAll('.enp').forEach(x => x.hidden = !on); };
  lis.forEach(sp => sp.onclick = e => { const k = +sp.dataset.i, tr = sp.closest('.para').querySelector('.tr'), w = e.target.closest('.w'); lis.forEach(x => x.classList.toggle('now', x === sp)); tr.hidden = false; tr.innerHTML = `<span class="sp">${esc(lines[k][1])}</span>${sayBtn(lines[k][0])}${mineBtn(lines[k][0], lines[k][1])}`;
    if (w && !listenOnly) { showLookup(w, lines[k][0]); return; }
    TTS.speak(plain(lines[k][0])).then(() => sp.classList.remove('now')); });
  $('#playall').onclick = async e => {
    const b = e.currentTarget;
    if (b.dataset.on) { delete b.dataset.on; TTS.stop(); b.innerHTML = icon.say + ' Play the story'; return; }
    b.dataset.on = 1; b.innerHTML = '■ Stop';
    for (let k = 0; k < lines.length; k++) {
      if (!b.dataset.on || !document.body.contains(b)) break;
      lis.forEach(x => x.classList.toggle('now', x === lis[k])); if (!listenOnly) lis[k].scrollIntoView({ block: 'center', behavior: 'smooth' });
      await TTS.speak(plain(lines[k][0]));
      await new Promise(r => setTimeout(r, k + 1 < lines.length && lis[k + 1].parentElement !== lis[k].parentElement ? 700 : 250));
    }
    lis.forEach(x => x.classList.remove('now')); delete b.dataset.on; if (document.body.contains(b)) b.innerHTML = icon.say + ' Play the story';
  };
  const qkey = 'quiz.story.' + st.id;
  const rq = resumable(qkey, () => {
    const [a1, a2] = sample(lines.filter(([jp]) => plain(jp).length <= 30), 2);
    return [...st.q.map(q => { const o = shuffle(q.o); return { q: q.q, o, a: o.indexOf(q.o[q.a]), plainOpts: true, kind: 'read' }; }),
      { ...meaningQ(a1, lines, 'listen'), audioOnly: true }, { ...meaningQ(a2, lines, 'listen'), audioOnly: true }];
  }), qs = rq.qs;
  runQuiz($('#quiz'), qs, (score, total = qs.length) => {
    const next = STORIES.find(x => !storyOpen(x));
    if (!storiesRead.has(st.id)) { storiesRead.add(st.id); LS.set('stories.read', [...storiesRead]); bump('story'); teach(nw.map(w => w.b)); }
    return `<p><b>${score} / ${total}</b> ${score / total >= 0.7 ? 'Nicely understood.' : 'Try reading it once more with the English showing.'}</p>
      <div class="row"><button class="btn ${storiesRead.has(st.id) ? '' : 'shu'}" data-act="read">${storiesRead.has(st.id) ? 'Finished ✓' : 'Mark story finished'}</button><a class="btn" href="#stories">All stories</a></div>${next ? `<p class="small mute">Next story unlocks in ${storyLeft(next)} lessons.</p>` : ''}`;
  }, act => { if (act === 'read') { storiesRead.add(st.id); LS.set('stories.read', [...storiesRead]); bump('story'); teach(nw.map(w => w.b)); toast('Story finished. Its new words now count as known.'); go(); } }, { saveKey: qkey, state: rq.state });
};

// ---------- speaking ----------
// Speech recognition (Chrome, Edge, Safari) checks what you said; where it isn't available, you record yourself,
// compare with the model, and mark it.
const Speech = {
  // The Windows desktop app has no speech service behind recognition; it uses the built-in checker instead
  SR: window.jhubDesktop ? null : window.SpeechRecognition || window.webkitSpeechRecognition,
  broken: false,
  // the built-in checker (js/whisper.js, on this device), once it's set up, is used before the browser's
  local: () => !!(window.Whisper && Whisper.installed()),
  can: () => Speech.local() || (!!Speech.SR && !Speech.broken),
  canRecord: () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder),
  // jp (optional): the sentence the learner was asked to say, so the checker can test it directly
  listen(jp) {
    if (Speech.local()) return Whisper.listen(jp ? speechTargets(jp) : null);
    return new Promise((res, rej) => {
      let r; try { r = new Speech.SR(); } catch (e) { return rej(e); }
      r.lang = 'ja-JP'; r.interimResults = false; r.maxAlternatives = 5; r.continuous = false;
      let got = false, started = false; Speech.cur = r;
      // Some browsers (Edge, Brave, some Chrome setups) never start or never answer: give up instead of listening forever
      const fail = code => { if (got) return; got = true; clearTimeout(t1); clearTimeout(t2); try { r.abort(); } catch {} rej(new Error(code)); };
      const t1 = setTimeout(() => { if (!started) fail('no-start'); }, 5000);
      const t2 = setTimeout(() => { try { r.stop(); } catch {} setTimeout(() => fail('timeout'), 3000); }, 15000);
      r.onstart = () => { started = true; };
      r.onresult = e => { if (got) return; got = true; clearTimeout(t1); clearTimeout(t2); res([...e.results[0]].map(a => a.transcript)); };
      r.onerror = e => fail(e.error || 'error');
      r.onend = () => fail('no-speech');
      try { r.start(); } catch (e) { fail(e.name === 'InvalidStateError' ? 'busy' : 'no-start'); }
    });
  },
  stop() { if (Speech.local()) return Whisper.stop(); try { Speech.cur && Speech.cur.stop(); } catch {} },
  async record() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const rec = new MediaRecorder(stream), chunks = [];
    rec.ondataavailable = e => e.data.size && chunks.push(e.data);
    rec.start();
    return { stop: () => new Promise(res => { rec.onstop = () => { stream.getTracks().forEach(t => t.stop()); res(URL.createObjectURL(new Blob(chunks, { type: rec.mimeType || 'audio/mp4' }))); }; rec.stop(); }) };
  }
};
const kanaOf = jp => jp.replace(/\{([^|}]+)\|([^}]+)\}/g, '$2');
const normS = s => Kana.kataToHira(String(s).normalize('NFKC')).replace(/[\s。、．，,.!！?？「」『』〜~ー・…]/g, '');
function lcs(a, b) { let prev = new Array(b.length + 1).fill(0); for (let i = 1; i <= a.length; i++) { const cur = [0]; for (let j = 1; j <= b.length; j++) cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]); prev = cur; } return prev[b.length]; }
// The ways the sentence could be written down: kanji, kana, each word in kana on its own, with and without commas.
// The checker writes a question mark in the middle as "?" (never "？"), a comma or nothing, and ううん as うーん:
// scored against a spelling it never uses, a perfectly said 象？ううん、猫だ。 always failed.
function speechTargets(jp) {
  const parts = [];
  jp.replace(/\{([^|}]+)\|([^}]+)\}|([^{]+)/g, (m, k, r, t) => { parts.push(t != null ? [t] : [k, r]); return m; });
  const words = parts.map((p, i) => p.length > 1 ? i : -1).filter(i => i >= 0);
  const make = kana => parts.map((p, i) => p.length > 1 && kana(i) ? p[1] : p[0]).join('');
  const forms = [make(() => false), make(() => true)];
  if (words.length > 1) words.slice(0, 6).forEach(w => forms.push(make(i => i === w)));
  const out = new Set();
  for (const f of forms) { const a = f.replace(/[「」『』]/g, '').replace(/[。！？!?]+$/, '').trim(); 
    // after a word ending in う (ぞう？ううん) the sounds run together, and it writes ぞううん, ぞうーん or ぞうん
    const ran = /う[、，,！？!?。]*ううん/g, says = a.includes('ううん') ? [a, a.replace(/ううん/g, 'うーん')] : [a];
    if (ran.test(a)) says.push(a.replace(ran, 'ううん'), a.replace(ran, 'うーん'), a.replace(ran, 'うん'));
    for (const b of says) {
      for (const m of /[。！？!?]/.test(b) ? [b.replace(/！/g, '!').replace(/？/g, '?'), b.replace(/[！？!?]/g, '、'), b.replace(/[。！？!?]/g, '')] : [b]) { out.add(m); out.add(m.replace(/[、，,]/g, '')); }
    }
  }
  return [...out].filter(Boolean).slice(0, 40);
}
// What was heard, in kana where it uses the sentence's own kanji words (so 祖母 heard for そぼ, or そぼ for 祖母, match)
function heardKana(heard, jp) {
  let h = String(heard).normalize('NFKC');
  const words = [...jp.matchAll(/\{([^|}]+)\|([^}]+)\}/g)].sort((a, b) => b[1].length - a[1].length);
  for (const [, k, r] of words) h = h.split(k).join(r);
  return h;
}
// How close what was heard is to the sentence.
// With the built-in checker, alts.check says how likely the sentence itself is for the recording, next to the
// checker's own best guess: that's the score, because a learner's clear sentence is often written down as a
// different word that sounds alike, while a wrong particle still costs it. alts.check.tokens point at the
// weakest part. The browser's checker only gives text: compared in kana and as written.
const CHECK_PASS = 1.2; // gap per √token at which a sentence counts as said (75%); tuned on recorded sentences
function speechScore(alts, jp) {
  const targets = [normS(plain(jp)), normS(kanaOf(jp))];
  let best = 0, heard = alts[0] || '', weak = '';
  for (const a of alts) {
    for (const x of [normS(a), normS(heardKana(a, jp))]) for (const t of targets) {
      const s = x === t ? 1 : 2 * lcs(x, t) / ((x.length + t.length) || 1);
      if (s > best) { best = s; heard = a; }
    }
  }
  const c = alts.check;
  if (c && best < 1) {
    const score = Math.pow(0.75, c.gap / Math.sqrt(c.n) / CHECK_PASS);
    best = score;
    if (score >= 0.75) heard = c.s;
    else {
      const w = c.tokens.reduce((m, q) => q[2] < m[2] ? q : m, [0, 0, 0]);
      if (w[2] < -2.5) weak = c.s.slice(w[0], w[1]).trim();
    }
  }
  return { score: best, heard, weak };
}
// Plain-language reason for a speech or microphone error, and whether to switch to record-and-compare
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isEdge = /Edg\//.test(navigator.userAgent);
function speechWhy(code) {
  const site = 'Click the lock (or tune) icon left of the web address, set Microphone to Allow, then reload the page.';
  if (/^local/.test(code)) { if (window.Whisper) Whisper.failed = true; return { fallback: true, msg: 'The built-in speech checker couldn\'t run on this device (' + esc(code.slice(7)) + ').' }; }
  switch (code) {
    case 'not-allowed': return { msg: isIOS ? 'The microphone is blocked for this site. In Settings › Safari › Microphone (or Settings › Chrome), allow it, then reload.' : 'The microphone is blocked for this site. ' + site };
    case 'service-not-allowed': return { fallback: true, msg: isIOS ? 'Speech checking needs Siri and Dictation turned on (Settings › General › Keyboard › Enable Dictation).' : 'This browser won\'t let the site use its speech checker.' };
    case 'audio-capture': return { msg: 'No microphone was found. Plug one in or pick it in your system sound settings, then try again.' };
    case 'network': return { fallback: true, msg: isEdge ? 'Edge\'s speech checker couldn\'t reach its server (this often happens in Edge). Chrome on a computer works more reliably.' : 'The speech checker couldn\'t reach its server.' };
    case 'language-not-supported': return { fallback: true, msg: 'This browser can\'t check Japanese speech.' };
    case 'no-start': case 'timeout': return { fallback: true, msg: 'This browser\'s speech checker didn\'t respond.' + (isEdge ? ' Chrome on a computer works more reliably.' : '') };
    case 'no-speech': return { msg: 'Didn\'t hear anything. Check that the right microphone is selected and try again, a little louder.' };
    case 'stopped': return { msg: 'Stopped before anything was heard. Tap and try again.' };
    case 'aborted': case 'busy': return { msg: 'Listening was interrupted. Tap and try again.' };
    default: return { msg: 'Speech checking failed (' + esc(code) + '). Tap and try again.' };
  }
}
const micIcon = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
// One sentence to say: shows it (or hides it for shadowing), plays the model, listens, and reports right or wrong.
function speakCard(box, jp, en, { shadow = false, retry = false, onResult } = {}) {
  let tries = 0, settled = false;
  const sentence = `<div class="row"><div class="jp sp" style="font-size:1.25em">${ruby(jp)}</div>${sayBtn(jp)}</div><div class="small mute">${esc(en)}</div>`;
  box.innerHTML = `${shadow ? `<p class="small mute">Listen, then say it back. The sentence appears after you try.</p><div id="sent" hidden>${sentence}</div>` : sentence}
    <div class="row" style="margin-top:12px">${shadow ? `<button class="btn" id="hear">${icon.say} Play</button>` : ''}<button class="btn pri" id="mic">${micIcon} ${Speech.can() ? 'Tap and speak' : Speech.canRecord() ? 'Record' : 'Say it, then mark it'}</button></div>
    <div id="heard" style="margin-top:10px"></div>`;
  const mic = $('#mic', box), out = $('#heard', box);
  if (shadow) { $('#hear', box).onclick = e => TTS.speak(plain(jp), e.currentTarget); TTS.speak(plain(jp), $('#hear', box)); }
  const reveal = () => { const s = $('#sent', box); if (s) s.hidden = false; };
  const settle = right => { if (settled && !retry) return; settled = true; reveal(); onResult && onResult(right); };
  const selfMark = (url) => {
    out.innerHTML = `${url ? `<div class="row"><button class="btn" id="mine">▶ Play mine</button><button class="btn" id="model">${icon.say} Play model</button></div>` : ''}<p class="small mute" style="margin:8px 0">${url ? 'Compare the two. ' : ''}How did it go?</p><div class="row"><button class="btn shu" id="sok">I said it right</button><button class="btn" id="sno">Not yet</button></div>`;
    reveal();
    if (url) { $('#mine', box).onclick = e => TTS.playUrl(url, e.currentTarget, 1); $('#model', box).onclick = e => TTS.speak(plain(jp), e.currentTarget); }
    $('#sok', box).onclick = () => { out.querySelectorAll('button').forEach(b => b.disabled = true); settle(true); };
    $('#sno', box).onclick = () => { out.querySelectorAll('button').forEach(b => b.disabled = true); settle(false); };
  };
  let recording = null;
  let stopped = false;
  mic.onclick = async () => {
    // tapping while listening means "I'm done": stop and grade what was heard
    if (Speech.can() && mic.classList.contains('on')) { stopped = true; mic.innerHTML = micIcon + ' Checking…'; Speech.stop(); return; }
    TTS.stop();
    if (!Speech.can()) {
      if (!Speech.canRecord()) return selfMark(null);
      if (recording) { const r = recording; recording = null; mic.innerHTML = micIcon + ' Record again'; mic.classList.remove('on'); selfMark(await r.stop()); return; }
      try { recording = await Speech.record(); mic.innerHTML = '■ Stop'; mic.classList.add('on'); } catch (e) { selfMark(null); out.insertAdjacentHTML('afterbegin', `<p class="small warnline">${speechWhy(e.name === 'NotFoundError' ? 'audio-capture' : 'not-allowed').msg}</p>`); }
      return;
    }
    stopped = false; mic.classList.add('on'); mic.innerHTML = micIcon + ' Listening… (tap when done)'; out.innerHTML = '';
    try {
      const alts = await Speech.listen(jp);
      const { score, heard, weak } = speechScore(alts, jp), pct = Math.round(score * 100);
      const right = score >= 0.75;
      // stopped before finishing the sentence: don't count it as a try
      if (!right && stopped && score < 0.5) { out.innerHTML = `<p class="small mute" style="margin:0">Stopped early${heard ? ` (heard <span class="jp" lang="ja">${esc(heard)}</span>)` : ''}. Tap and say the whole sentence.</p>`; return; }
      tries++;
      out.innerHTML = `<p style="margin:0"><b>${right ? (score >= 0.9 ? 'Great.' : 'Good, close enough.') : 'Not quite.'}</b> <span class="small mute">${pct}% match</span></p><p class="small" style="margin:4px 0">Heard: <span class="jp" lang="ja">${esc(heard)}</span></p>${weak ? `<p class="small" style="margin:4px 0">Listen to this part: <b class="jp" lang="ja">${esc(weak)}</b></p>` : ''}`;
      reveal();
      if (right || !retry || tries >= 3) settle(right);
      else if (!right) out.insertAdjacentHTML('beforeend', `<p class="small mute" style="margin:0">Listen to the model and try again${tries < 2 ? '' : ' (last try)'}.</p>`);
    } catch (err) {
      const m = err.message, why = speechWhy(stopped && (m === 'no-speech' || m === 'aborted') ? 'stopped' : m);
      // the browser's speech checker can't work here: switch to record-and-compare for the rest of this visit
      if (why.fallback) { Speech.broken = true; Speech.lastWhy = why.msg; speakCard(box, jp, en, { shadow, retry, onResult }); $('#heard', box).innerHTML = `<p class="small warnline">${why.msg} You can record yourself and compare with the model instead.</p>`; return; }
      out.innerHTML = `<p class="small warnline">${why.msg}</p><button class="btn" id="selfm">Mark it myself</button>`;
      $('#selfm', box).onclick = () => selfMark(null);
    } finally { mic.classList.remove('on'); mic.innerHTML = micIcon + (settled && !retry ? ' Done' : ' Tap and speak'); if (settled && !retry) mic.disabled = true; }
  };
}
const speakable = list => list.filter(([jp]) => { const p = plain(jp); return p.length >= 4 && p.length <= 28 && !/[A-Za-z]/.test(p); });
routes.speak = () => {
  const pool = unlocked();
  const mode = sessionStorage.getItem('speakMode') || 'read';
  let sents = speakable(pool.flatMap(lessonSents));
  if (wkOn()) sents = sents.filter(x => !unknownIn(x[0]).length);
  main.innerHTML = `<h1>Speaking</h1><p class="mute">Say sentences out loud. Read aloud shows the sentence; shadowing plays it first and you repeat it. ${Speech.can() ? 'Your browser listens and checks how close you were.' : Speech.canRecord() ? 'Record yourself, then compare with the natural voice.' : 'Say it, then mark yourself.'} Sentences come from lessons you've finished.</p>
    <div class="seg" role="group" aria-label="Mode" style="margin-bottom:12px"><button data-m="read" aria-pressed="${mode === 'read'}">Read aloud</button><button data-m="shadow" aria-pressed="${mode === 'shadow'}">Shadowing</button></div>
    ${Speech.lastWhy ? `<p class="small warnline">${Speech.lastWhy} For now you record yourself and compare.</p>` : ''}
    ${!Speech.local() && window.Whisper && Whisper.supported() && !Offline.auto() ? `<div class="notice"><span class="sp">For more accurate checking, set up the built-in speech checker. It checks the exact sentence you're saying instead of guessing what you said, and points at the part that was off.</span><a class="btn" href="#settings">Set it up</a></div>` : ''}
    <div id="quiz"></div>
    <details class="card" style="margin-top:14px"><summary>Speaking not working? Check your microphone</summary><p class="small mute">Tests the microphone first, then the browser's Japanese speech checker, and says what's wrong.</p><button class="btn" id="mictest">${micIcon} Run the check</button><div id="micres" class="small" style="margin-top:10px"></div></details>`;
  main.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { sessionStorage.setItem('speakMode', b.dataset.m); LS.del('quiz.speak'); go(); });
  $('#mictest').onclick = async e => {
    const btn = e.currentTarget, res = $('#micres'), line = (ok, t) => res.insertAdjacentHTML('beforeend', `<p style="margin:4px 0">${ok === null ? '…' : ok ? '✓' : '✗'} ${t}</p>`);
    btn.disabled = true; res.innerHTML = ''; TTS.stop();
    if (!Speech.canRecord()) line(false, 'This browser can\'t use a microphone on this page.');
    else {
      let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); line(true, 'Microphone allowed' + (stream.getAudioTracks()[0] ? ': ' + esc(stream.getAudioTracks()[0].label || 'default') : '') + '.'); }
      catch (err) { line(false, speechWhy(err.name === 'NotFoundError' ? 'audio-capture' : 'not-allowed').msg); btn.disabled = false; return; }
      line(null, 'Say something for three seconds…');
      try {
        const ac = new (window.AudioContext || window.webkitAudioContext)(), an = ac.createAnalyser(); ac.createMediaStreamSource(stream).connect(an);
        const buf = new Uint8Array(an.fftSize); let peak = 0; const end = Date.now() + 3000;
        while (Date.now() < end) { an.getByteTimeDomainData(buf); for (const v of buf) peak = Math.max(peak, Math.abs(v - 128)); await new Promise(r => setTimeout(r, 50)); }
        ac.close(); line(peak > 6, peak > 6 ? 'Heard your voice.' : 'The microphone is silent. Check it isn\'t muted and that the right one is selected in your system sound settings.');
      } catch { line(null, 'Couldn\'t measure the sound level.'); }
      stream.getTracks().forEach(t => t.stop());
    }
    if (!Speech.SR && !Speech.local()) line(false, 'This browser has no speech checker, so speaking uses record-and-compare. ' + (isIOS ? 'On iPhone, Safari with Siri and Dictation on supports it.' : 'Chrome on a computer supports it.'));
    else {
      line(null, 'Now say 「こんにちは」…');
      try { const alts = await Speech.listen();  line(true, (Speech.local() ? 'Built-in speech checker' : 'Speech checker') + ' works. Heard: <span lang="ja">' + esc(alts[0] || '') + '</span>'); Speech.broken = false; Speech.lastWhy = ''; }
      catch (err) { const w = speechWhy(err.message); line(false, w.msg); if (w.fallback) { Speech.broken = true; Speech.lastWhy = w.msg; } }
    }
    btn.disabled = false;
  };
  if (sents.length < 3) { $('#quiz').innerHTML = `<div class="card empty">${pool.length ? 'Not enough sentences use only words you know yet. Finish more lessons or learn more on WaniKani.' : 'Finish lesson 1 to unlock speaking practice.'}</div>`; return; }
  const rq = resumable('quiz.speak', () => pickNeed(sents, 10).map(([jp, en]) => ({ kind: 'speak', q: en, jp, shadow: mode === 'shadow', retry: true }))), qs = rq.qs;
  runQuiz($('#quiz'), qs, (s, total = qs.length) => `<p><b>${s} / ${total}</b> said clearly.</p><button class="btn pri" data-act="again">Another round</button>`, () => go(), { saveKey: 'quiz.speak', state: rq.state, noSkip: true });
};

// ---------- what to work on ----------
const SKILL = { vocab: ['Vocabulary', '#drill'], grammar: ['Grammar', '#practice'], read: ['Reading', '#reading'], listen: ['Listening', '#listen'], write: ['Writing', '#practice'], speak: ['Speaking', '#speak'] };
// Your pace: seconds per answer for each kind of practice (gaps over 3 minutes are breaks and ignored)
function pace(k, ms) { const p = LS.get('pace', {}), now = Date.now(), last = (p._t || {})[k]; p._t = { ...(p._t || {}), [k]: now }; const gap = ms != null ? ms : last ? now - last : null; if (gap && gap > 1500 && gap < 180000) p[k] = (p[k] || []).concat(Math.round(gap / 1000)).slice(-30); LS.set('pace', p); }
const secsPer = (k, dflt) => { const a = (LS.get('pace', {})[k] || []).slice().sort((x, y) => x - y); return a.length >= 5 ? a[Math.floor(a.length / 2)] : dflt; };
function track(q, right) {
  const k = q.kind === 'fill' || q.kind === 'order' ? 'grammar' : q.kind || 'grammar'; if (!SKILL[k]) return; pace(k);
  usedWords(q.ws || wordsOf(q.full || q.jp || ''));
  const sk = LS.get('skill', {}), s = sk[k] || (sk[k] = { log: [] });
  s.log = (s.log || []).concat(right ? 1 : 0).slice(-50); LS.set('skill', sk); bump(k);
  const lid = q.lid || (q.key && q.key.split(':')[0]) || q.lessonId || (q.lesson && q.lesson.id);
  if (lid && lessonIdx(lid) >= 0 && !right && !q.cid && done.has(lid)) gNudge(lid, q.pt);
  if (lid && lessonIdx(lid) >= 0) { const lm = LS.get('lessonmiss', {}), m = lm[lid] || (lm[lid] = { log: [] }); m.log = (m.log || []).concat(right ? 1 : 0).slice(-20); LS.set('lessonmiss', lm); }
}
const acc = log => log && log.length ? log.reduce((a, b) => a + b, 0) / log.length : null;
function weakLessons() {
  const lm = LS.get('lessonmiss', {});
  return Object.entries(lm).map(([id, m]) => ({ l: L[lessonIdx(id)], a: acc(m.log), n: (m.log || []).length })).filter(x => x.l && x.n >= 4 && x.a < 0.75).sort((p, q) => p.a - q.a);
}
function focusItems() {
  const out = [];
  const sk = LS.get('skill', {});
  const skills = Object.keys(SKILL).map(k => ({ k, a: acc((sk[k] || {}).log), n: ((sk[k] || {}).log || []).length })).filter(x => x.n >= 5).sort((p, q) => p.a - q.a);
  if (skills.length >= 2 && skills[0].a < 0.8) out.push({ t: `${SKILL[skills[0].k][0]} is your weakest skill`, d: `${Math.round(skills[0].a * 100)}% right lately, against ${Math.round(skills[skills.length - 1].a * 100)}% for ${SKILL[skills[skills.length - 1].k][0].toLowerCase()}.`, href: SKILL[skills[0].k][1], b: 'Practice ' + SKILL[skills[0].k][0].toLowerCase() });
  const ah = activeHabits(); if (ah.length) out.push({ t: `Habit to fix: ${HABITS[ah[0].tag][0]}`, d: `Came up ${ah[0].n} times in your answers.${ah.length > 1 ? ` ${ah.length - 1} more habit${ah.length > 2 ? 's' : ''} below.` : ''}`, href: '#habit-' + ah[0].tag, b: 'Drill it' });
  const gl = gLeeches(); if (gl.length) { const ids = [...new Set(gl.filter(x => x.id.startsWith('g:')).map(x => x.id.split(':')[1]))]; out.push({ t: `${gl.length} grammar review card${gl.length === 1 ? '' : 's'} keep slipping`, d: ids.length ? 'Missed again and again in reviews: ' + ids.slice(0, 3).map(id => plain(L[lessonIdx(id)].title)).join(', ') + '. Rereading the lesson usually fixes it.' : 'Saved sentences you keep missing in reviews. Look at them again in My saved sentences.', href: ids.length ? '#lesson-' + ids[0] : '#mined', b: ids.length ? 'Reread the lesson' : 'See them' }); }
  const wl = weakLessons();
  if (wl.length) out.push({ t: `Grammar to review: ${plain(wl[0].l.title)}`, d: `${Math.round(wl[0].a * 100)}% right in recent questions.${wl.length > 1 ? ` ${wl.length - 1} more lesson${wl.length > 2 ? 's' : ''} below 75%.` : ''}`, href: '#practice-weak', b: 'Practice weak grammar' });
  const dw = Drills.weakest(); if (dw) out.push({ t: `Drill to repeat: ${dw.t}`, d: `Still slipping: ${dw.names}`, href: '#drill-' + dw.id, b: 'Drill it' });
  if (WK.ready) { const le = WK.leeches(30); if (le.length >= 3) out.push({ t: `${le.length} WaniKani leeches`, d: 'Items you keep getting wrong: ' + le.slice(0, 5).map(x => x.s.data.characters || x.s.data.slug).join('、'), href: '#extra-leeches', b: 'Drill leeches' }); }
  const rev = WK.ready ? WK.reviewQueue().length : 0; if (rev >= 50) out.push({ t: `${rev} reviews waiting`, d: 'Clearing reviews keeps new items from piling up.', href: '#review', b: 'Do reviews' });
  const st = STORIES.find(x => storyOpen(x) && !storiesRead.has(x.id)); if (st) out.push({ t: `Unread story: ${plain(st.title)}`, d: st.en + '. Reading longer text builds speed.', href: '#story-' + st.id, b: 'Read it' });
  const wg = waitGroup(); if (wg) { const x = gateOf(wg); out.push({ t: `Firm up group ${wg.n} to open the next one`, d: `${x.solid} of ${x.need} lessons solid. ${x.test ? 'Group test passed.' : 'Group test not passed yet.'}`, href: '#practice-g' + wg.n, b: 'Practice this group' }); }
  const nl = nextLesson(); if (nl) out.push({ t: `Next lesson: ${plain(nl.title)}`, d: nl.short || '', href: '#lesson-' + nl.id, b: 'Continue' });
  return { out, skills, wl };
}
routes.focus = () => {
  const { out, skills, wl } = focusItems();
  const sk = LS.get('skill', {});
  main.innerHTML = `<h1>What to work on</h1><p class="mute">Built from your answers in quizzes and practice, and your WaniKani accuracy. It gets sharper the more you study.</p>
    ${out.length ? out.map(x => `<div class="card"><div class="row"><div class="sp"><h3 style="margin:0 0 4px">${esc(x.t)}</h3><span class="small mute">${esc(x.d)}</span></div><a class="btn pri" href="${x.href}">${esc(x.b)}</a></div></div>`).join('') : '<div class="card empty">Nothing stands out yet. Do a few quizzes and it will fill in.</div>'}
    <h2>Skills</h2><div class="card">${Object.keys(SKILL).map(k => { const log = (sk[k] || {}).log || [], a = acc(log); return `<div class="row" style="margin:6px 0"><span style="width:90px">${SKILL[k][0]}</span><div class="meter sp" style="margin:0"><i style="width:${a == null ? 0 : a * 100}%"></i></div><span class="small mute" style="width:92px;text-align:right">${a == null ? 'no data yet' : Math.round(a * 100) + '% of ' + log.length}</span></div>`; }).join('')}</div>
    ${(() => { const h = LS.get('habits', {}), list = Object.entries(h).filter(([, x]) => x.n).sort((p, q) => q[1].n - p[1].n); return list.length ? `<h2>Habits</h2><p class="small mute">Unnatural choices noticed in your writing and conversations. Three or more and it gets a drill; 8 right in a row retires it.</p><ol class="lessons">${list.map(([tag, x]) => `<li class="${x.right >= 8 ? 'done' : ''}"><a href="#habit-${tag}"><span class="num">${x.right >= 8 ? '✓' : x.n}</span><span><b>${esc((HABITS[tag] || [tag])[0])}</b><br><span class="small mute">${x.right >= 8 ? 'Retired' : x.n >= 3 ? 'Needs work' : 'Watching'}</span></span><span class="small mute">${x.right ? 'run ' + x.right + '/8' : ''}</span></a></li>`).join('')}</ol>` : ''; })()}
    ${wl.length ? `<h2>Grammar below 75%</h2><ol class="lessons">${wl.map(x => `<li><a href="#lesson-${x.l.id}"><span class="num">${lessonIdx(x.l.id) + 1}</span><span><b>${ruby(x.l.title)}</b></span><span class="small mute">${Math.round(x.a * 100)}%</span></a></li>`).join('')}</ol>` : ''}
    ${WK.ready ? (() => { const le = WK.leeches(20); return le.length ? `<h2>WaniKani leeches</h2><p class="small mute">Missed often and still not sticking. Tap one to study it.</p><div class="nw">${le.map(x => `<a href="#item-${x.s.id}" class="nwi"><span class="jp" lang="ja">${esc(x.s.data.characters || x.s.data.slug)}</span><span class="m">${esc(x.s.data.meanings[0].meaning)}</span><span class="r">${x.pc}% right</span></a>`).join('')}</div>` : ''; })() : ''}`;
};

// ---------- daily log (what you did today, for the daily plan) ----------
function daylog() { const d = LS.get('daylog', {}); if (d.d !== today()) return { d: today() }; return d; }
function bump(k, n = 1) { const d = daylog(); d[k] = (d[k] || 0) + n; LS.set('daylog', d); setTimeout(maybeCelebrate, 1200); setTimeout(() => {
  if (!planTick()) return; backBar();
  // keep the box being typed in (a chat) clear of the strip that just appeared
  const b = document.querySelector('.backbar'), f = document.activeElement; if (b && main.contains(f)) scrollBy(0, Math.max(0, f.getBoundingClientRect().bottom + 12 - b.getBoundingClientRect().top));
}); }
// Finished the last task of today's plan: show the "done for today" screen once, when no question is on screen
function maybeCelebrate() {
  if (LS.get('celebrated', '') === today() || location.hash === '#done-today') return;
  if (document.querySelector('#quiz .q, .sess #ans, .sess #fans, .chat textarea:focus')) return;
  const p = plan(); if (!p.tasks.length || !p.tasks.every(taskDone)) return;
  LS.set('celebrated', today()); location.hash = '#done-today';
}
routes['done-today'] = () => {
  const { p, all } = planStatus(), d = daylog(), n = goalStreak(), mins = p.tasks.reduce((a, t) => a + (t.mins || 0), 0);
  if (all) LS.set('celebrated', today());
  const bits = [[d.greview, 'grammar reviews'], [d.lesson, 'lesson'], [d.story, 'story'], [d.passage, 'passage'], [d.listen, 'listening answers'], [d.speak, 'sentences spoken'], [d.write, 'sentences written'], [d.chat, 'chat messages'], [d.draw, 'characters written by hand'], [d.weak, 'weak-spot answers'], [d.habit, 'habit drills']].filter(x => x[0]);
  main.innerHTML = `<div class="card empty donecard"><div class="stamp">済</div><h1>Done for today</h1><p class="jp" lang="ja" style="font-size:1.2em;margin:0">お疲れさまでした！</p>
    <p class="mute">You finished all ${p.tasks.length} tasks in today's plan${n > 1 ? `, and that's <b>${n} days</b> in a row` : n === 1 ? '. Day one of a new streak' : ''}.</p>
    ${bits.length ? `<p class="small">${bits.map(([v, t]) => `<span class="pill">${v} ${t}</span>`).join(' ')}</p>` : ''}
    <ol class="lessons plan-list" style="text-align:left;margin:14px 0">${p.tasks.map(x => `<li class="done"><a href="${x.href}"><span class="num">✓</span><span>${esc(x.t)}</span></a></li>`).join('')}</ol>
    <p class="small mute">A new plan is ready tomorrow. Anything extra you do now still counts toward your progress.</p>
    <div class="row" style="justify-content:center"><a class="btn pri" href="#home">Back to dashboard</a><a class="btn" href="#today">See the plan</a></div></div>`;
};

// ---------- grammar reviews (spaced repetition) ----------
// Every grammar point of a finished lesson is a card (g:<lesson>:<point>), plus one for that lesson's grammar combined
// with the rest (g:<lesson>:x). Each review asks a different question. Sentences you save are cards too.
// Stages work like WaniKani: 4 h, 8 h, 1 day, 2 days, 1 week, 2 weeks, 1 month, 4 months, then done.
const GINT = [0, 4, 8, 24, 48, 168, 336, 720, 2880];
// Vacation mode (Settings › Lessons and reviews) pauses grammar and handwriting reviews. Their schedule runs on its own
// clock, srsNow(), which stops while paused and stays behind by the time spent paused, so every card keeps its place and
// nothing piles up. Card due times are in that clock: compare them with srsNow(), never Date.now(), and show srsReal(due).
// LS 'vac' = { on: when the current pause began (0 = not paused), off: ms spent paused so far, in whole hours }.
// WaniKani reviews are not affected; WaniKani has its own vacation mode.
const vac = () => LS.get('vac', { on: 0, off: 0 });
const paused = () => !!vac().on;
const srsNow = () => { const v = vac(); return (v.on || Date.now()) - v.off; };
const srsReal = due => due + vac().off;
function setVac(on) {
  const v = vac(); if (!!v.on === on) return;
  if (on) { LS.set('vac', { on: Date.now(), off: v.off }); toast('Vacation mode is on. Enjoy the break!'); return; }
  const away = Math.max(0, Math.round((Date.now() - v.on) / 3600000)), days = Math.round(away / 24);
  LS.set('vac', { on: 0, off: v.off + away * 3600000 });
  toast(days ? `Welcome back. Your reviews moved ${days} day${days === 1 ? '' : 's'} later.` : 'Your reviews are running again.');
}
document.addEventListener('click', e => { const b = e.target.closest('[data-vac]'); if (b) { setVac(b.dataset.vac === 'on'); go(); } });
const vacNote = () => !paused() ? '' : `<div class="notice" style="margin-top:22px"><span class="sp"><b>Vacation mode is on.</b> <span>Grammar and handwriting reviews have been paused since ${new Date(vac().on).toLocaleDateString(JA ? 'ja' : [], { month: 'short', day: 'numeric' })}.</span></span><button class="btn" data-vac="off" type="button">Resume reviews</button></div>`;
let gsrs = LS.get('gsrs', {});
const saveG = () => LS.set('gsrs', gsrs);
let mined = LS.get('mined', []);
const saveMined = () => LS.set('mined', mined);
function seedCards() {
  gsrs = LS.get('gsrs', {}); let ch = false;
  for (const l of L) if (done.has(l.id)) {
    // cards from before points existed (q:<lesson>:<question>) hand their progress over; combining starts a little lower
    const old = l.quiz.map((q, k) => 'q:' + l.id + ':' + k).filter(id => gsrs[id]), avg = old.length ? Math.round(old.reduce((a, id) => a + gsrs[id].s, 0) / old.length) : 0;
    for (const id of cardIds(l)) if (!gsrs[id]) { gsrs[id] = avg ? { s: Math.max(1, Math.min(8, id.endsWith(':x') ? Math.min(3, avg) : avg)), due: Math.max(gDue(1), Math.min(...old.map(o => gsrs[o].due))) } : { s: 1, due: gDue(1) }; ch = true; }
    if (old.length) { old.forEach(id => delete gsrs[id]); ch = true; }
  }
  for (const m of mined) if (!gsrs[m.id]) { gsrs[m.id] = { s: 0, due: srsNow() }; ch = true; }
  if (ch) saveG();
}
// Word cards: meaning from the app's kana word list, the dictionary, or WaniKani
const KVM = new Map(); for (const list of Object.values(window.KANA_VOCAB || {})) for (const [w, m] of list) if (!KVM.has(w)) KVM.set(w, m);
for (const [w, r, m] of (window.MEDIA_WORDS || { w: [] }).w) if (!glossByWord.has(w)) glossByWord.set(w, [w, r, m]); // words taught for Media checkpoints
// How well a word is known, given its spellings: 'ok', 'wk' (on WaniKani, not Guru yet) or '' (new)
let guru = null;
function wordState(forms) {
  if (!guru || Date.now() - guru.at > 3000) guru = { at: Date.now(), v: WK.ready ? WK.known(5).vocab : new Set() };
  if (forms.some(w => guru.v.has(w) || metWord(w, -1))) return 'ok';
  const t = forms.filter(w => taught.has(w));
  if (t.length) return 'ok';
  return forms.some(w => studyVocab.has(w)) ? 'wk' : '';
}
const dueCards = (now = srsNow()) => paused() ? [] : Object.entries(gsrs).filter(([id, c]) => c.s < 9 && c.due <= now && cardOk(id)).map(([id]) => id);
// (v: cards, from when lesson words were quizzed here, are left alone and never come up)
const cardOk = id => id.startsWith('m:') ? mined.some(m => m.id === id) : id.startsWith('g:') && (([, lid, k]) => done.has(lid) && (k === 'x' || !!drill(lid).p[k]))(id.split(':'));
// ---------- fresh versions of grammar questions ----------
// Same kind of question, a different sentence each time: the lesson's grammar is blanked out of a sentence you can read
// (lesson examples, stories you've opened, your WaniKani sentences, Claude sentences), and you pick the piece that fits.
let vpoolCache = null;
function variantSentences() {
  if (vpoolCache && vpoolCache.sig === done.size + '|' + myVer + '|' + (WK.ready ? 1 : 0)) return vpoolCache.list;
  const seen = new Set(), list = [];
  const add = (jp, en) => { const k = plain(jp); if (!en || seen.has(k) || k.length > 40) return; seen.add(k); list.push([jp, en]); };
  unlocked().forEach(l => { lessonSents(l).concat(genFor(l)).forEach(([jp, en]) => add(jp, en)); });
  STORIES.filter(storyOpen).forEach(st => storyLines(st).forEach(([jp, en]) => add(jp, en)));
  wkSentences().forEach(x => add(x.jp, x.en));
  const ok = list.filter(([jp]) => Grammar.fits(jp, done) && !unknownIn(jp).length);
  vpoolCache = { sig: done.size + '|' + myVer + '|' + (WK.ready ? 1 : 0), list: ok };
  return ok;
}
// Cut plain-text range [a, b) out of a marked-up sentence (whole {kanji|reading} groups only)
function blankOut(jp, a, b) {
  const us = units(jp); let out = '', put = false;
  for (const u of us) { if (u.at >= a && u.at < b) { if (!put) { out += '（　）'; put = true; } } else out += u.m; }
  return out;
}
const PARTICLE_LESSONS = new Set(['state-of-being', 'particles-wa-mo-ga', 'verb-particles', 'transitive', 'noun-particles', 'double-particles', 'relative-clauses', 'questions']);
// The grammar match widened to whole word parts: the particles and endings around it, never the verb or noun itself
function grammarPiece(jp, a, b) {
  const ps = sentParts(jp); if (!ps) return null;
  const inside = ps.filter(p => p.e > a && p.s < b); if (!inside.length || inside.some(p => p.tag === 'n' || p.tag === 'v' || p.tag === 's')) return null;
  let i0 = ps.indexOf(inside[0]), i1 = ps.indexOf(inside[inside.length - 1]);
  while (i1 + 1 < ps.length && ps[i1 + 1].tag === 'a' && !ps[i1 + 1].chunk) i1++;
  const s0 = ps[i0].s, e0 = ps[i1].e, t = plain(jp).slice(s0, e0);
  return t.length <= 7 ? { a: s0, b: e0, t } : null;
}
function variantQ(l) {
  const pool = variantSentences().filter(([jp]) => sentParts(jp)); if (!pool.length) return null;
  const tryN = 30;
  if (Grammar.RULES.some(r => r[0] === l.id)) {
    // the same kind of piece from other finished lessons' grammar, as wrong options
    const others = [], seenP = new Set();
    for (const [jp] of sample(pool, 150)) for (const r of Grammar.RULES) if (r[0] !== l.id && done.has(r[0])) for (const [a, b] of spotRanges(jp, r[0])) { const g = grammarPiece(jp, a, b); if (g && !seenP.has(g.t)) { seenP.add(g.t); others.push(g.t); } }
    for (let t = 0; t < tryN; t++) {
      const [jp, en] = pool[Math.floor(Math.random() * pool.length)], rs = spotRanges(jp, l.id); if (!rs.length) continue;
      const g = grammarPiece(jp, ...rs[Math.floor(Math.random() * rs.length)]); if (!g) continue;
      const { a, b, t: piece } = g;
      const wrong = sample(others.filter(x => x !== piece && !x.includes(piece) && !piece.includes(x)), 3); if (wrong.length < 2) continue;
      const o = shuffle([piece, ...wrong]);
      return { q: `"${en}"  Which fits?`, jp: blankOut(jp, a, b), o, a: o.indexOf(piece), plainOpts: false, lid: l.id, why: `<span class="jp" lang="ja">${ruby(jp)}</span> ${sayBtn(jp)}`, whyHtml: true, variant: true };
    }
  }
  if (PARTICLE_LESSONS.has(l.id)) {
    const set = ['は', 'が', 'を', 'に', 'で', 'へ', 'と', 'も', 'の', 'から', 'まで', 'や'];
    for (let t = 0; t < tryN; t++) {
      const [jp, en] = pool[Math.floor(Math.random() * pool.length)], ps = sentParts(jp); if (!ps) continue;
      const cands = ps.filter(p => p.tag === 'p' && set.includes(plain(jp).slice(p.s, p.e)) && p.s > 0); if (!cands.length) continue;
      const p = cands[Math.floor(Math.random() * cands.length)], piece = plain(jp).slice(p.s, p.e);
      // leave out particles that could also be right in the blank, and sentences known to work with either of a pair
      const near = window.PARTICLE_NEAR[piece].split(' '), both = x => { const t = pairTag(piece, x); return t && window.PARTICLE_FIT.both[t] && !window.particleFair(t, plain(jp), p.s); };
      const wrong = sample(set.filter(x => x !== piece && !near.includes(x) && !both(x)), 3); if (wrong.length < 2) continue;
      const o = shuffle([piece, ...wrong]);
      return { q: `"${en}"  Which particle fits?`, jp: blankOut(jp, p.s, p.e), o, a: o.indexOf(piece), plainOpts: false, lid: l.id, why: `<span class="jp" lang="ja">${ruby(jp)}</span> ${sayBtn(jp)}`, whyHtml: true, variant: true };
    }
  }
  return null;
}
// A review card as a question. Saved sentences: reading, then listening from stage 3, then writing it yourself from
// stage 5. Grammar points: a question from the bank that you haven't had lately.
function cardQ(id) {
  const c = gsrs[id] || { s: 0 };
  if (id.startsWith('m:')) {
    const m = mined.find(x => x.id === id), pool = mined.map(x => [x.jp, x.en]).concat(unlocked().flatMap(l => l.ex));
    const r = Math.random();
    if (c.s >= 5 && r < 0.35 && plain(m.jp).length <= 24) return { ...writeQ([m.jp, m.en], null), cid: id };
    const listen = c.s >= 3 && r < 0.65;
    return { ...meaningQ([m.jp, m.en], pool, listen ? 'listen' : 'read'), audioOnly: listen, cid: id };
  }
  // the further along the card, the more you produce yourself; one that keeps slipping goes back to picking
  const [, lid, k] = id.split(':'), l = L[lessonIdx(lid)], lv = isLeech(c) || c.s <= 2 ? 0 : c.s <= 4 ? 1 : 2;
  const q = k === 'x' ? mixQ(l, lv, -1, true) : pointQ(l, +k, lv, -1, true); noteQ(q.key);
  return { ...q, lid, cid: id };
}
// Due times are rounded down to the hour, like WaniKani, so reviews arrive in batches instead of one at a time.
const gDue = s => { const t = srsNow() + GINT[Math.min(8, s)] * 3600000; return t - t % 3600000; };
// Right: one stage up. Wrong: down one stage, or two from Solid and above, never below 1. Misses are counted, and
// a card missed 4 or more times after it reached Solid is a leech: What to work on lists it and reviews go back to easier questions.
function gAnswer(id, right) {
  const c = gsrs[id] || { s: 0 };
  const s = right ? Math.min(9, c.s + 1) : Math.max(1, c.s - (c.s >= 5 ? 2 : 1));
  const x = { ...c, s, due: gDue(s), last: Date.now() };
  if (!right) { x.miss = (c.miss || 0) + 1; if (c.s >= 5) x.lapse = (c.lapse || 0) + 1; }
  gsrs[id] = x; saveG();
}
const isLeech = c => c && c.s < 9 && ((c.lapse || 0) >= 2 || (c.miss || 0) >= 4);
const gLeeches = () => Object.entries(gsrs).filter(([id, c]) => isLeech(c) && cardOk(id)).map(([id, c]) => ({ id, c }));
// A miss on a finished lesson anywhere in the app (mixed practice, writing, checkpoints) brings one of that
// lesson's grammar cards back within 4 hours, without changing its stage.
function gNudge(lid, pt) {
  const soon = srsNow() + 4 * 3600000, cands = Object.entries(gsrs).filter(([id, c]) => id.startsWith('g:' + lid + ':') && c.s < 9 && c.due > soon).sort((p, q) => (q[0].endsWith(':' + pt) - p[0].endsWith(':' + pt)) || p[1].s - q[1].s);
  if (cands.length) { cands[0][1].due = soon - soon % 3600000; saveG(); }
}
const gForecast = () => { const now = srsNow(); return paused() ? 0 : Object.entries(gsrs).filter(([id, c]) => c.s < 9 && c.due > now && c.due - now < 86400000 && cardOk(id)).length; };
routes.greview = () => {
  seedCards();
  const due = dueCards();
  const counts = [0, 0, 0, 0, 0]; Object.entries(gsrs).filter(([id]) => cardOk(id)).forEach(([, c]) => counts[c.s === 0 ? 0 : c.s <= 4 ? 1 : c.s <= 6 ? 2 : c.s <= 8 ? 3 : 4]++);
  main.innerHTML = `<h1>Grammar reviews</h1><p class="mute">Every grammar point you've learned comes back on a spaced schedule, with a different question each time, in sentences built from words you know. The questions are only about grammar; words and kanji are quizzed in your WaniKani reviews. Sentences you saved are in here too.</p>
    <div class="stages card" style="margin-bottom:12px">${[['New'], ['Learning'], ['Solid'], ['Strong'], ['Done']].map(([n], k) => `<div><b>${counts[k]}</b><span>${n}</span></div>`).join('')}</div>
    <div class="row small mute" style="margin-bottom:10px"><span class="sp">${paused() ? 'Reviews paused' : `<span class="cnt">${due.length} due now · ${gForecast()} more in the next 24 h</span>`}</span><a href="#mined">My saved sentences (${mined.length})</a></div><div id="quiz"></div>`;
  if (paused()) { $('#quiz').innerHTML = vacNote(); return; }
  if (!due.length && !LS.get('quiz.greview', null)) { $('#quiz').innerHTML = `<div class="card empty">${Object.keys(gsrs).length ? 'All caught up. Come back later.' : 'Finish a grammar lesson, or save a sentence, to get your first cards.'}</div>`; return; }
  const answered = new Map();
  const rq = resumable('quiz.greview', () => shuffle(due.sort((a, b) => gsrs[a].due - gsrs[b].due).slice(0, 20)).map(cardQ)), qs = rq.qs;
  runQuiz($('#quiz'), qs, (s, total = qs.length) => `<p><b>${s} / ${total}</b> right.</p>${checkUnlock() ? '<p><b>You opened the next group of lessons.</b></p>' : ''}<div class="row">${dueCards().length ? '<button class="btn pri" data-act="again">Next batch</button>' : ''}<a class="btn" href="#today">Back to today's plan</a></div>`, () => go(),
    { saveKey: 'quiz.greview', hideCount: true, state: rq.state, onAnswer: (q, right) => {
      if (!q.cid) return;
      if (!answered.has(q.cid)) { answered.set(q.cid, { prev: { ...(gsrs[q.cid] || { s: 0 }) }, right }); gAnswer(q.cid, right); bump('greview'); }
      else if (right && !answered.get(q.cid).right) { const a = answered.get(q.cid); gsrs[q.cid] = a.prev; a.right = true; gAnswer(q.cid, true); } // "Mark as right"
    } });
};

// ---------- sentence mining ----------
const mineId = jp => 'm:' + TTS.fnv(plain(jp));
const mineBtn = (jp, en) => `<button class="mine${mined.some(m => m.id === mineId(jp)) ? ' on' : ''}" data-mjp="${esc(jp)}" data-men="${esc(en)}" aria-label="Save to my review deck" title="Save to my review deck">＋</button>`;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-mjp]'); if (!b) return;
  e.stopPropagation();
  const jp = b.dataset.mjp, id = mineId(jp);
  if (mined.some(m => m.id === id)) { mined = mined.filter(m => m.id !== id); delete gsrs[id]; saveG(); toast('Removed from your review deck.'); }
  else { mined.unshift({ id, jp, en: b.dataset.men, t: Date.now() }); gsrs[id] = { s: 0, due: srsNow() }; saveG(); toast('Saved. It will come up in your grammar reviews.'); }
  saveMined(); document.querySelectorAll(`[data-mjp]`).forEach(x => { if (mineId(x.dataset.mjp) === id) x.classList.toggle('on', mined.some(m => m.id === id)); });
}, true);
routes.mined = () => {
  main.innerHTML = `<p class="small"><a href="#greview">Grammar reviews</a></p><h1>My saved sentences</h1><p class="mute">Tap ＋ next to any sentence in a lesson, story, reading or conversation to save it here. Saved sentences come back in your grammar reviews.</p>
    ${mined.length ? `<ul class="ex ${S.hideEn ? 'hide-en' : ''}">${mined.map(m => `<li>${sayBtn(m.jp)}<div><div class="jp">${ruby(m.jp)}</div><div class="en">${esc(m.en)}</div><div class="small faint">${(gsrs[m.id] || {}).s >= 9 ? 'Done' : paused() ? 'Paused' : 'Next review ' + new Date(srsReal((gsrs[m.id] || {}).due || srsNow())).toLocaleDateString([], { month: 'short', day: 'numeric' })}</div></div>${mineBtn(m.jp, m.en)}</li>`).join('')}</ul>` : '<div class="card empty">Nothing saved yet.</div>'}`;
};

// ---------- writing practice ----------
routes.write = () => {
  const pool = unlocked();
  let exs = pool.flatMap(l => l.ex.concat(drillSents(l)).map(ex => [ex, l]));
  if (wkOn()) exs = exs.filter(([ex]) => !unknownIn(ex[0]).length);
  exs = exs.filter(([[jp]]) => plain(jp).length <= 18 && !/[ァ-ヴ]{3,}/.test(plain(jp)));
  main.innerHTML = `<h1>Writing</h1><p class="small"><a class="btn" href="#draw">筆 Handwriting practice: draw kana and kanji</a></p><p class="mute">Turn English into Japanese. Type in romaji and it becomes kana. Any correct phrasing counts: kana or kanji, polite or plain style, a different word order, and small typos are forgiven.</p><div id="quiz"></div>`;
  if (exs.length < 4) { $('#quiz').innerHTML = `<div class="card empty">Finish lesson 1 to unlock writing practice.</div>`; return; }
  const rq = resumable('quiz.write', () => pickNeed(exs, 8, x => x[0][0]).map(([ex, l]) => ({ ...writeQ(ex, l), lid: l.id }))), qs = rq.qs;
  runQuiz($('#quiz'), qs, (s, total = qs.length) => `<p><b>${s} / ${total}</b> written correctly.</p><button class="btn pri" data-act="again">Another round</button>`, () => go(), { saveKey: 'quiz.write', state: rq.state });
};

// ---------- handwriting ----------
// Kana by romaji, kanji by meaning and reading (WaniKani) or by a word it's in. Strokes are checked one at a time
// for shape, place, direction and order (js/draw.js). A character starts in trace mode until you've written it cleanly once.
const HIRA = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんがぎぐげござじずぜぞだでどばびぶべぼぱぴぷぺぽ';
const ROMA = 'a i u e o ka ki ku ke ko sa shi su se so ta chi tsu te to na ni nu ne no ha hi fu he ho ma mi mu me mo ya yu yo ra ri ru re ro wa wo n ga gi gu ge go za ji zu ze zo da de do ba bi bu be bo pa pi pu pe po'.split(' ');
const toKata = t => t.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));
let drawStats = LS.get('draw.stats', {});
// a word the kanji is in, with the kanji blanked out: "□べる (たべる, to eat)"
const kanjiWord = c => { const ws = GL.w.filter(([w]) => w.includes(c) && w.length > 1); const best = ws.find(([w]) => taught.has(w) || studyVocab.has(w)) || ws[0]; return best ? { w: best[0], r: best[1], m: best[2] } : null; };
function drawPool(kind) {
  if (kind === 'hira' || kind === 'kata') return [...HIRA].map((c, i) => ({ c: kind === 'kata' ? toKata(c) : c, p: ROMA[i], sub: kind === 'kata' ? 'katakana' : 'hiragana' }));
  const out = [], seen = new Set();
  const add = (c, x) => { if (seen.has(c)) return; seen.add(c); out.push(x); };
  if (WK.ready) {
    const ks = [...WK.subjects.values()].filter(x => x.object === 'kanji' && !x.data.hidden_at && studyKanji.has(x.data.characters));
    // learning (not yet Guru) first, then the rest
    ks.sort((a, b) => (knownKanji.has(a.data.characters) ? 1 : 0) - (knownKanji.has(b.data.characters) ? 1 : 0));
    for (const x of ks) add(x.data.characters, { c: x.data.characters, p: x.data.meanings[0].meaning, r: (x.data.readings || []).filter(r => r.primary).map(r => r.reading).join('、'), sub: 'kanji', learning: !knownKanji.has(x.data.characters) });
  }
  for (const c of taughtKanji()) if (isKanji(c)) { const w = kanjiWord(c); if (w) add(c, { c, word: w, sub: 'kanji' }); }
  return out;
}
function drawPick(pool, n) {
  // never written, then most missed, then longest ago; learning kanji count as never written until clean once
  const now = Date.now(), score = x => { const st = drawStats[x.c]; if (!st) return 1000 + (x.learning ? 500 : 0) + Math.random() * 100; return (st.miss || 0) * 30 / (1 + (st.ok || 0)) + Math.min(300, (now - (st.t || 0)) / 86400000 * 10) + Math.random() * 40; };
  return pool.map(x => [x, score(x)]).sort((a, b) => b[1] - a[1]).slice(0, Math.max(n * 3, 12)).map(x => x[0]).sort(() => Math.random() - 0.5).slice(0, n);
}
routes.draw = () => {
  const kanjiOk = drawPool('kanji').length >= 3, kind = sessionStorage.getItem('drawSet') || (kanjiOk ? 'kanji' : 'hira');
  const pool = drawPool(kind === 'kanji' && !kanjiOk ? 'hira' : kind), items = drawPick(pool, 5);
  main.innerHTML = `<p class="small"><a href="#write">Writing</a>${WK.ready ? ' · <a href="#hw">Handwriting reviews (WaniKani)</a>' : ''}</p><h1>Handwriting</h1><p class="mute">Write each character with your finger, a pen or the mouse. Every stroke is checked as you go: its shape, where it starts, its direction and its order. New characters start as tracing; once you've written one cleanly, you write it from memory.</p>
    <div class="seg" role="group" aria-label="Characters" style="margin-bottom:12px"><button data-ds="hira" aria-pressed="${kind === 'hira'}">Hiragana</button><button data-ds="kata" aria-pressed="${kind === 'kata'}">Katakana</button><button data-ds="kanji" aria-pressed="${kind === 'kanji'}"${kanjiOk ? '' : ' disabled title="Finish a lesson or connect WaniKani first"'}>Kanji</button></div>
    <label class="row small" style="margin-bottom:10px"><input type="checkbox" id="dtrace" ${S.drawTrace ? 'checked' : ''}> Always show the outline to trace</label>
    <div class="card" id="dbox"></div>`;
  main.querySelectorAll('[data-ds]').forEach(b => b.onclick = () => { sessionStorage.setItem('drawSet', b.dataset.ds); go(); });
  $('#dtrace').onchange = e => { S.drawTrace = e.target.checked; saveS(); go(); };
  const box = $('#dbox'); let i = 0, clean = 0;
  const show = async () => {
    if (i >= items.length) {
      box.innerHTML = `<p><b>${clean} / ${items.length}</b> written cleanly.</p><div class="row"><button class="btn pri" id="dagain">Another five</button><a class="btn" href="#write">Sentence writing</a></div>${nextPlanHtml()}`;
      $('#dagain').onclick = () => go(); return;
    }
    const x = items[i], st = drawStats[x.c] || {}, mode = S.drawTrace || !st.ok ? 'trace' : 'memory';
    const prompt = x.sub !== 'kanji' ? `<div class="big">${esc(x.p)}</div><div class="small mute">${x.sub === 'katakana' ? 'in katakana' : 'in hiragana'}</div>`
      : x.p ? `<div class="big">${esc(x.p)}</div><div class="small mute" lang="ja">${esc(x.r || '')}${(() => { const w = kanjiWord(x.c); return w ? ` · as in <span class="jp">${esc(w.w.replaceAll(x.c, '□'))}</span> (${esc(w.r || w.w)})` : ''; })()}</div>`
      : `<div class="big jp" lang="ja">${esc(x.word.w.replaceAll(x.c, '□'))}</div><div class="small mute">${esc(x.word.r)} · ${esc(x.word.m)}</div>`;
    box.innerHTML = `<div class="row small mute"><span>Character ${i + 1} of ${items.length} · ${mode === 'trace' ? 'Trace' : 'From memory'}</span><span class="sp"></span><span>${clean} clean</span></div><div class="prog" style="margin-top:6px"><i style="width:${i / items.length * 100}%"></i></div>
      <div class="drawq" style="margin:12px 0">${prompt}</div><div id="dpad"></div>
      <div class="row" style="margin-top:10px;justify-content:center"><button class="btn" id="ddemo">Show me</button><button class="btn" id="dhint">Hint</button><button class="btn" id="dredo">Start over</button><button class="btn quiet" id="dskip">Skip</button></div><div id="dres"></div>`;
    const b = await Draw.board($('#dpad'), x.c, { mode, onDone: r => {
      $('#ddemo').closest('.row').hidden = true;
      if (!r) { $('#dres').innerHTML = '<button class="btn pri" id="dnx">Next</button>'; $('#dnx').onclick = () => { i++; show(); }; return; }
      const ok = r.misses <= Math.max(1, Math.floor(r.strokes / 4)); if (ok) clean++;
      const s0 = drawStats[x.c] || {}; drawStats[x.c] = { ok: (s0.ok || 0) + (ok ? 1 : 0), miss: (s0.miss || 0) + (ok ? 0 : 1), t: Date.now() }; LS.set('draw.stats', drawStats);
      bump('draw'); markStudied();
      $('#dres').innerHTML = `<div class="row" style="margin-top:12px"><span class="drawans" lang="ja">${esc(x.c)}</span><span class="sp"><b>${ok ? (r.misses ? 'Good.' : 'Clean.') : 'Keep practising this one.'}</b><br><span class="small mute"><span>${r.strokes} stroke${r.strokes === 1 ? '' : 's'}${r.misses ? `, ${r.misses} slip${r.misses === 1 ? '' : 's'}` : ''}.</span> <span>${ok ? (mode === 'trace' ? 'Next time, from memory.' : '') : 'It will come up again soon.'}</span></span></span>${x.sub === 'kanji' ? '' : sayBtn(x.c)}<button class="btn pri" id="dnx">Next</button></div>`;
      $('#dnx').onclick = () => { i++; show(); }; $('#dnx').focus();
    } });
    $('#ddemo').onclick = () => b.demo && b.demo();
    $('#dhint').onclick = () => b.hint && b.hint();
    $('#dredo').onclick = () => show();
    $('#dskip').onclick = () => { i++; show(); };
  };
  show();
};

// ---------- handwriting SRS: your WaniKani kanji and vocabulary ----------
// Every kanji and word you've started on WaniKani, in WaniKani's own order (level, then kanji before vocabulary,
// then WaniKani's lesson position). New items are learned in batches: trace each one, then write the batch from
// memory until every item is right once; only then do they go into reviews. Reviews use WaniKani's stages.
// Only kanji are drawn; kana in a word is filled in for you. LS 'hw' = { subjectId: { s, due, miss } }.
let hw = LS.get('hw', {});
const saveHw = () => LS.set('hw', hw);
const hwAt = s => { const t = srsNow() + GINT[s] * 3600000; return t - t % 3600000; };
const HW_BATCH = [3, 5, 10, 15, 20];
const hwBatch = () => +S.hwBatch || 5;
function hwDeck() {
  if (!WK.ready) return [];
  const order = { kanji: 1, vocabulary: 2 };
  return [...WK.assignments.values()].filter(a => a.data.started_at && WK.visible(a))
    .map(a => WK.subjects.get(a.data.subject_id))
    .filter(s => s && order[s.object] && /[一-龯]/.test(s.data.characters || ''))
    .sort((x, y) => x.data.level - y.data.level || order[x.object] - order[y.object] || x.data.lesson_position - y.data.lesson_position);
}
const hwNew = () => { hw = LS.get('hw', {}); return hwDeck().filter(s => !hw[s.id]); };
const hwDueList = (now = srsNow()) => { if (paused()) return []; hw = LS.get('hw', {}); return hwDeck().filter(s => { const c = hw[s.id]; return c && c.s < 9 && c.due <= now; }); };
const hwPrimary = (s, k) => (s.data[k] || []).filter(x => x.primary).map(x => x[k === 'meanings' ? 'meaning' : 'reading']);
// The prompt: meaning and reading, with the word's kanji as blanks (or shown faintly when tracing)
function hwPrompt(s) {
  const kind = s.object === 'kanji' ? 'Kanji' : 'Vocabulary';
  const r = hwPrimary(s, 'readings').join('、'), m = [s.data.meanings[0].meaning, ...s.data.meanings.slice(1).filter(x => x.accepted_answer).slice(0, 2).map(x => x.meaning)];
  return `<div class="small mute"><span>${kind}</span> · <span class="pill">Level ${s.data.level}</span></div><div class="big">${esc(m.join(', '))}</div><div class="jp" lang="ja" style="font-size:20px">${esc(r)}</div>`;
}
// Write one item: draws each kanji of it in turn. done({ ok, misses, strokes, gave }) once all are written or given up.
function hwWrite(box, s, mode, done) {
  const chars = [...s.data.characters], idx = chars.map((c, i) => isKanji(c) ? i : -1).filter(i => i >= 0);
  let j = 0, misses = 0, strokes = 0, helped = false, finished = false;
  box.innerHTML = `<div class="hwword jp" lang="ja" aria-live="polite"></div><div id="hwpad"></div>
    <div class="row" style="margin-top:10px;justify-content:center"><button class="btn" id="hwdemo">Show me</button><button class="btn" id="hwhint">Hint</button><button class="btn" id="hwredo">Start over</button>${mode === 'memory' ? '<button class="btn quiet" id="hwgive">I don\'t know</button>' : ''}</div>`;
  const word = box.querySelector('.hwword'), pad = box.querySelector('#hwpad'); let b = {};
  const paint = () => { word.innerHTML = chars.map((c, i) => { const k = idx.indexOf(i); if (k < 0) return `<span>${esc(c)}</span>`; if (k < j || finished) return `<span class="ok">${esc(c)}</span>`; return `<span class="slot${k === j ? ' cur' : ''}">${mode === 'trace' ? esc(c) : '□'}</span>`; }).join(''); };
  const finish = gave => {
    finished = true; paint(); box.querySelector('.row').style.display = 'none';
    const ok = !gave && !helped && misses <= Math.max(1, Math.floor(strokes / 4));
    done({ ok, misses, strokes, gave });
  };
  const next = async () => {
    paint();
    if (j >= idx.length) return finish(false);
    const c = chars[idx[j]];
    b = await Draw.board(pad, c, { mode, onDone: r => { if (r) { misses += r.misses; strokes += r.strokes; } j++; setTimeout(next, r ? 350 : 0); } });
  };
  box.querySelector('#hwdemo').onclick = () => { if (mode === 'memory') helped = true; b.demo && b.demo(); };
  box.querySelector('#hwhint').onclick = () => { misses += 1; b.hint && b.hint(); };
  box.querySelector('#hwredo').onclick = () => next();
  const g = box.querySelector('#hwgive'); if (g) g.onclick = () => { pad.innerHTML = ''; finish(true); };
  next();
}
const hwAnswer = s => `<span class="drawans" lang="ja">${esc(s.data.characters)}</span>`;
const hwStage = c => !c ? 'New' : c.s >= 9 ? 'Burned' : STG[c.s] || '';
routes.hw = () => {
  if (!WK.ready) { main.innerHTML = `<p class="small"><a href="#draw">Handwriting</a></p><h1>Handwriting reviews</h1><div class="card empty">Connect WaniKani in Settings to write your WaniKani kanji and vocabulary by hand.</div>`; return; }
  const deck = hwDeck(), due = hwDueList().length, fresh = hwNew(), now = srsNow();
  const cards = deck.map(s => hw[s.id]).filter(Boolean), cnt = { a: 0, g: 0, m: 0, e: 0, b: 0 };
  cards.forEach(c => { if (c.s <= 4) cnt.a++; else if (c.s <= 6) cnt.g++; else if (c.s === 7) cnt.m++; else if (c.s === 8) cnt.e++; else cnt.b++; });
  const nextDue = cards.filter(c => c.s < 9 && c.due > now).reduce((m, c) => Math.min(m, c.due), Infinity);
  const nx = fresh.slice(0, hwBatch());
  main.innerHTML = `<p class="small"><a href="#draw">Character practice</a></p><h1>Handwriting reviews</h1>
    <p class="mute">Your WaniKani kanji and vocabulary, written by hand from memory on a WaniKani-style schedule. New ones come in batches, in the same order WaniKani teaches them: trace each one, then write the batch from memory. Only kanji are drawn; any kana in a word is filled in for you.</p>
    ${vacNote()}
    <div class="acts">
      <a class="act" href="#hw-review"${due ? '' : ' aria-disabled="true"'}><span class="ic">復</span><span><b>Reviews</b><span>${paused() ? 'Paused' : due ? due + ' due now' : nextDue < Infinity ? 'Next ' + new Date(srsReal(nextDue)).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' }) : 'None yet'}</span></span></a>
      <a class="act" href="#hw-learn"${fresh.length ? '' : ' aria-disabled="true"'}><span class="ic">新</span><span><b>Learn a batch</b><span>${fresh.length ? `${nx.length} new · ${fresh.length} waiting` : 'All caught up with WaniKani'}</span></span></a>
      <a class="act" href="#hw-pick"${fresh.length ? '' : ' aria-disabled="true"'}><span class="ic">選</span><span><b>Pick what to learn</b><span>Choose items, like WaniKani's Lesson Picker</span></span></a>
    </div>
    ${nx.length ? `<p class="small mute" style="margin-top:10px">Next batch: <span class="jp" lang="ja">${nx.map(s => esc(s.data.characters)).join('、')}</span></p>` : ''}
    <label class="row small" style="margin:12px 0">Batch size <select id="hwb">${HW_BATCH.map(n => `<option${n === hwBatch() ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
    <div class="card"><div class="row small"><span class="pill">Apprentice ${cnt.a}</span><span class="pill">Guru ${cnt.g}</span><span class="pill">Master ${cnt.m}</span><span class="pill">Enlightened ${cnt.e}</span><span class="pill">Burned ${cnt.b}</span></div><p class="small mute" style="margin:8px 0 0">${cards.length} of ${deck.length} WaniKani kanji and words learned by hand.</p></div>`;
  $('#hwb').onchange = e => { S.hwBatch = +e.target.value; saveS(); go(); };
};
// A batch: trace each item, then a from-memory quiz of the batch; misses come back until each is right once.
routes['hw-learn'] = () => {
  const pick = JSON.parse(sessionStorage.getItem('hwPick') || 'null'); sessionStorage.removeItem('hwPick');
  const batch = pick ? hwNew().filter(x => pick.includes(x.id)) : hwNew().slice(0, hwBatch());
  main.innerHTML = `<p class="small"><a href="#hw">Handwriting reviews</a></p><h1>Learn a batch</h1><div class="card" id="hwbox"></div>`;
  const box = $('#hwbox');
  if (!batch.length) { box.innerHTML = `<div class="empty">Nothing new to learn. Start more lessons on WaniKani and they'll show up here, in the same order.</div>`; return; }
  let i = 0, phase = 'teach', queue = [], passed = 0;
  const head = (lbl, n, of) => `<div class="row small mute"><span>${lbl}</span><span class="sp"></span><span>${n} / ${of}</span></div><div class="prog" style="margin-top:6px"><i style="width:${n / of * 100}%"></i></div>`;
  const show = () => {
    if (phase === 'teach' && i >= batch.length) { phase = 'quiz'; queue = batch.slice().sort(() => Math.random() - 0.5); box.innerHTML = `<p><b>Now from memory.</b></p><p class="mute">Write each one without the outline. Any you miss come back at the end of the batch.</p><button class="btn pri" id="hwgo">Start</button>`; $('#hwgo').onclick = show; $('#hwgo').focus(); return; }
    if (phase === 'quiz' && !queue.length) {
      box.innerHTML = `<p><b>${batch.length} learned.</b> <span>${paused() ? 'Their first review comes after you resume reviews.' : 'Your first review of them is in 4 hours.'}</span></p><div class="row">${hwNew().length ? '<button class="btn pri" id="hwmore">Learn another batch</button>' : ''}<a class="btn" href="#hw">Done</a></div>${nextPlanHtml()}`;
      const m = $('#hwmore'); if (m) m.onclick = () => go(); return;
    }
    const s = phase === 'teach' ? batch[i] : queue[0];
    box.innerHTML = (phase === 'teach' ? head('Trace', i + 1, batch.length) : head('From memory', passed, batch.length)) + `<div class="drawq" style="margin:12px 0">${hwPrompt(s)}</div><div id="hww"></div><div id="hwres"></div>`;
    hwWrite($('#hww'), s, phase === 'teach' ? 'trace' : 'memory', r => {
      bump('draw'); markStudied();
      let msg;
      if (phase === 'teach') msg = r.misses ? 'Traced. You\'ll write it from memory in a moment.' : 'Clean. You\'ll write it from memory in a moment.';
      else if (r.ok) { queue.shift(); passed++; hw[s.id] = { s: 1, due: hwAt(1), miss: 0 }; saveHw(); bump('hwles'); msg = 'Right. Into your reviews it goes.'; }
      else { queue.push(queue.shift()); msg = 'Not yet. It comes back at the end of the batch.'; }
      $('#hwres').innerHTML = `<div class="row" style="margin-top:12px">${hwAnswer(s)}<span class="sp"><b>${msg}</b></span><button class="btn pri" id="hwnx">Next</button></div>`;
      $('#hwnx').onclick = () => { if (phase === 'teach') i++; show(); }; $('#hwnx').focus(); keyHints(box);
    });
  };
  show();
};
// Reviews: up to 20 a session. Right moves an item up a stage; wrong moves it down (two stages from Guru and up).
routes['hw-review'] = () => {
  const all = hwDueList().sort(() => Math.random() - 0.5), items = all.slice(0, 20);
  main.innerHTML = `<p class="small"><a href="#hw">Handwriting reviews</a></p><h1>Handwriting reviews</h1><div class="card" id="hwbox"></div>`;
  const box = $('#hwbox');
  if (paused()) { box.innerHTML = vacNote(); return; }
  if (!items.length) { box.innerHTML = `<div class="empty">No handwriting reviews due right now.</div><div class="row" style="margin-top:10px"><a class="btn" href="#hw">Back</a></div>`; return; }
  let i = 0, right = 0;
  const show = () => {
    if (i >= items.length) {
      const left = hwDueList().length;
      box.innerHTML = `<p><b>${right} / ${items.length}</b> <span>right.</span></p><div class="row">${left ? `<button class="btn pri" id="hwmore">${S.hideCount ? 'Keep going' : `Keep going (${left} left)`}</button>` : ''}<a class="btn" href="#hw">Done</a></div>${nextPlanHtml()}`;
      const m = $('#hwmore'); if (m) m.onclick = () => go(); return;
    }
    const s = items[i], c = hw[s.id];
    box.innerHTML = `<div class="row small mute"><span class="cnt">Review ${i + 1} of ${items.length}</span>${countBtn()}<span class="sp"></span><span class="pill">${hwStage(c)}</span></div><div class="prog cnt" style="margin-top:6px"><i style="width:${i / items.length * 100}%"></i></div>
      <div class="drawq" style="margin:12px 0">${hwPrompt(s)}</div><div id="hww"></div><div id="hwres"></div>`;
    hwWrite($('#hww'), s, S.drawTrace ? 'trace' : 'memory', r => {
      bump('draw'); markStudied();
      let ok = r.ok;
      const res = () => {
        $('#hwres').innerHTML = `<div class="row" style="margin-top:12px">${hwAnswer(s)}<span class="sp"><b>${ok ? 'Right.' : r.gave ? 'Here it is.' : 'Not quite.'}</b><br><span class="small mute">${r.strokes ? `<span>${r.strokes} stroke${r.strokes === 1 ? '' : 's'}${r.misses ? `, ${r.misses} slip${r.misses === 1 ? '' : 's'}` : ''}.</span> ` : ''}<span>${ok ? (c.s + 1 >= 9 ? 'Burned.' : 'Up to ' + STG[c.s + 1] + '.') : 'Down to ' + STG[Math.max(1, c.s - (c.s >= 5 ? 2 : 1))] + '.'}</span></span></span>${!ok && !r.gave ? '<button class="btn quiet" id="hwmark">Mark as right</button>' : ''}<button class="btn pri" id="hwnx">Next</button></div>`;
        const mk = $('#hwmark'); if (mk) mk.onclick = () => { ok = true; res(); };
        $('#hwnx').onclick = () => {
          const ns = ok ? c.s + 1 : Math.max(1, c.s - (c.s >= 5 ? 2 : 1));
          hw[s.id] = { s: ns, due: ns >= 9 ? 0 : hwAt(ns), miss: (c.miss || 0) + (ok ? 0 : 1) }; saveHw();
          if (ok) right++; bump('hwrev'); i++; show();
        };
        $('#hwnx').focus(); keyHints(box);
      };
      res();
    });
  };
  show();
};
// From an item page (Search): write any WaniKani kanji or word, tracing first, then from memory. No schedule change.
routes.hwone = id => {
  const s = WK.subjects.get(+id);
  if (!s || !/[一-龯]/.test(s.data.characters || '')) { main.innerHTML = `<p class="small"><a href="#search">Search</a></p><div class="card empty">Nothing to write for this item.</div>`; return; }
  let mode = sessionStorage.getItem('hwOneMode') || 'trace';
  main.innerHTML = `<p class="small"><a href="#item-${s.id}">Back to ${esc(s.data.characters)}</a></p><h1>Practice writing</h1>
    <div class="seg" role="group" aria-label="Mode" style="margin-bottom:12px"><button data-m="trace" aria-pressed="${mode === 'trace'}">Trace</button><button data-m="memory" aria-pressed="${mode === 'memory'}">From memory</button></div>
    <div class="card"><div class="drawq" style="margin:0 0 12px">${hwPrompt(s)}</div><div id="hww"></div><div id="hwres"></div></div>`;
  main.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { sessionStorage.setItem('hwOneMode', b.dataset.m); go(); });
  const run = () => hwWrite($('#hww'), s, mode, r => {
    bump('draw'); markStudied();
    $('#hwres').innerHTML = `<div class="row" style="margin-top:12px">${hwAnswer(s)}<span class="sp"><b>${r.gave ? 'Here it is.' : r.ok ? 'Clean.' : 'Keep practising this one.'}</b></span><button class="btn" id="hwagain">Again</button>${mode === 'trace' ? '<button class="btn pri" id="hwmem">Now from memory</button>' : ''}</div>`;
    $('#hwagain').onclick = () => { $('#hwres').innerHTML = ''; run(); };
    const mm = $('#hwmem'); if (mm) mm.onclick = () => { sessionStorage.setItem('hwOneMode', 'memory'); go(); };
  });
  run();
};

// ---------- lesson picker (like WaniKani's): tick the items you want, grouped by level and type ----------
// opts: { title, intro, back, items: [subject], start(ids) }. Items arrive in their default order.
function lessonPicker(opts) {
  const sel = new Set(), byId = new Map(opts.items.map(s => [s.id, s]));
  const groups = []; for (const s of opts.items) { const k = s.data.level + '|' + typeName(s.object); let g = groups.find(x => x.k === k); if (!g) groups.push(g = { k, level: s.data.level, type: typeName(s.object), items: [] }); g.items.push(s); }
  const glyph = s => s.data.characters ? esc(s.data.characters) : (() => { const img = (s.data.character_images || []).find(i => i.content_type === 'image/svg+xml'); return img && /^https:\/\//.test(img.url) ? `<img src="${esc(img.url)}" alt="">` : '?'; })();
  main.innerHTML = `<p class="small"><a href="${opts.back}">Back</a></p><h1>${opts.title}</h1><p class="mute">${opts.intro}</p>
    <div class="row" style="margin-bottom:10px"><button class="btn" id="pkall">Select all</button><button class="btn" id="pknone">Clear</button></div>
    ${groups.map((g, gi) => `<div class="pkgroup"><div class="row"><h3 class="sp" style="margin:0">Level ${g.level} · <span>${g.type}</span></h3><button class="btn quiet" data-pg="${gi}">All in group</button></div>
      <div class="pkgrid">${g.items.map(s => `<button class="pk ${s.object}" data-pk="${s.id}" aria-pressed="false" title="${esc(s.data.meanings[0].meaning)}"><span class="g${(s.data.characters || '').length > 2 ? ' long' : ''}" lang="ja">${glyph(s)}</span><span class="m">${esc(s.data.meanings[0].meaning)}</span></button>`).join('')}</div></div>`).join('')}
    <div class="pkbar"><span class="sp" id="pkn"></span><button class="btn pri" id="pkgo" disabled>Start</button></div>`;
  const paint = () => { main.querySelectorAll('[data-pk]').forEach(b => b.setAttribute('aria-pressed', sel.has(+b.dataset.pk))); $('#pkn').textContent = sel.size ? `${sel.size} selected` : 'Tap items to select them'; $('#pkgo').disabled = !sel.size; };
  main.querySelectorAll('[data-pk]').forEach(b => b.onclick = () => { const id = +b.dataset.pk; sel.has(id) ? sel.delete(id) : sel.add(id); paint(); });
  main.querySelectorAll('[data-pg]').forEach(b => b.onclick = () => { const its = groups[+b.dataset.pg].items, all = its.every(s => sel.has(s.id)); its.forEach(s => all ? sel.delete(s.id) : sel.add(s.id)); paint(); });
  $('#pkall').onclick = () => { opts.items.forEach(s => sel.add(s.id)); paint(); };
  $('#pknone').onclick = () => { sel.clear(); paint(); };
  // start them in the default order, not the order they were tapped
  $('#pkgo').onclick = () => opts.start(opts.items.filter(s => sel.has(s.id)).map(s => s.id));
  paint();
}
routes['lessons-pick'] = () => {
  if (!WK.ready) { main.innerHTML = `<div class="card empty">Connect WaniKani in <a href="#settings">Settings</a> first.</div>`; return; }
  const q = WK.lessonQueue().map(x => x.s);
  if (!q.length) { main.innerHTML = `<div class="empty"><div class="stamp">済</div><h1>No lessons available</h1><a class="btn pri" href="#home">Dashboard</a></div>`; return; }
  lessonPicker({ title: 'Pick your lessons', back: '#home', intro: 'Choose exactly which WaniKani lessons to do, like the Lesson Picker on the WaniKani website. They\'re taught and quizzed together, then sent to WaniKani as started.', items: q,
    start: ids => { sessionStorage.setItem('lessonPick', JSON.stringify(ids)); location.hash = '#lessons'; } });
};
routes['hw-pick'] = () => {
  const q = WK.ready ? hwNew() : [];
  if (!q.length) { location.replace('#hw'); return; }
  lessonPicker({ title: 'Pick what to learn', back: '#hw', intro: 'Choose which of your WaniKani kanji and words to learn to write next. You trace each one, then write them all from memory.', items: q,
    start: ids => { sessionStorage.setItem('hwPick', JSON.stringify(ids)); location.hash = '#hw-learn'; } });
};

// ---------- daily goal, study time and streak ----------
// Study time: counted while the app is open and you've touched it in the last 90 seconds (or audio is playing).
let lastInput = Date.now(), secAcc = 0;
['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(ev => addEventListener(ev, () => { lastInput = Date.now(); }, { passive: true, capture: true }));
setInterval(() => {
  if (document.visibilityState !== 'visible' || (Date.now() - lastInput > 90000 && !(window.speechSynthesis && speechSynthesis.speaking))) return;
  secAcc += 15;
  if (secAcc >= 60) { const d = daylog(); d.sec = (d.sec || 0) + secAcc; secAcc = 0; LS.set('daylog', d); goalCheck(); }
}, 15000);
const studyMin = () => Math.floor(((daylog().sec || 0) + secAcc) / 60);
const DGOAL_OPTS = [10, 15, 20, 30, 45, 60, 90];
const goalMins = () => +S.dgoal || 0;   // 0 = the goal is finishing today's plan
const goalMet = () => goalMins() ? studyMin() >= goalMins() : planStatus().all;
function goalCheck() { if (!goalMins() || studyMin() < goalMins()) return; const g = LS.get('goaldays', []); if (!g.includes(today())) { g.push(today()); LS.set('goaldays', g.slice(-400)); toast(`Daily goal reached: ${goalMins()} minutes. お疲れさま！`); } }
const dgoalSelect = id => `<select id="${id}"><option value="">Finish today's plan</option>${DGOAL_OPTS.map(n => `<option value="${n}"${goalMins() === n ? ' selected' : ''}>${n} minutes of study</option>`).join('')}</select>`;
const dayKey = d => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
// Streak: days in a row you studied. One missed day a week is forgiven as a rest day, as long as you studied the day before it.
function streakInfo() {
  const days = new Set(LS.get('days', [])), rests = new Set(); let n = 0, idx = 0, lastRest = -99; const d = new Date();
  if (!days.has(today())) { d.setDate(d.getDate() - 1); idx = 1; }
  for (;;) {
    const k = dayKey(d);
    if (days.has(k)) n++;
    else { const prev = new Date(d); prev.setDate(prev.getDate() - 1); if (days.has(dayKey(prev)) && idx - lastRest >= 7 && (n || idx <= 1)) { rests.add(k); lastRest = idx; } else break; }
    d.setDate(d.getDate() - 1); idx++;
  }
  const len = n ? n + rests.size : 0;
  const best = Math.max(len, LS.get('beststreak', 0)); if (best > LS.get('beststreak', 0)) LS.set('beststreak', best);
  return { len, studied: n, rests: n ? rests : new Set(), best };
}
function streakCard(home) {
  const si = streakInfo(), days = new Set(LS.get('days', [])), goals = new Set(LS.get('goaldays', [])), gm = goalMins(), mins = studyMin();
  // five weeks, Monday first, ending this week
  const end = new Date(); end.setHours(0, 0, 0, 0); const start = new Date(end); start.setDate(end.getDate() - ((end.getDay() + 6) % 7) - 28);
  const cells = []; for (let d = new Date(start); cells.length < 35; d.setDate(d.getDate() + 1)) { const k = dayKey(d), fut = d > end; cells.push(`<i class="${goals.has(k) ? 'g' : days.has(k) ? 's' : si.rests.has(k) ? 'r' : ''}${k === today() ? ' t' : ''}${fut ? ' f' : ''}" title="${d.toLocaleDateString([], { month: 'short', day: 'numeric' })}${goals.has(k) ? ': goal met' : days.has(k) ? ': studied' : si.rests.has(k) ? ': rest day' : ''}"></i>`); }
  const met = goalMet();
  const title = si.len ? `${si.len}-day streak` : 'Start a streak today';
  return `${home ? `<h2>${title}</h2>` : ''}<div class="card"><div class="row"><div class="sp"><span class="small mute">Daily goal · ${gm ? gm + ' minutes' : 'finish today\'s plan'}</span>${home ? '<br>' : `<h3 style="margin:2px 0 0">${title}</h3>`}<span class="small mute">${si.best > si.len ? `<span>Best: ${si.best} days.</span> ` : si.len > 1 ? '<span>Your best yet.</span> ' : ''}${si.rests.size ? '<span>A rest day kept it going.</span> ' : ''}${days.has(today()) ? '' : si.len ? '<span>Study today to keep it.</span>' : ''}</span></div>
    <div style="text-align:right"><b class="serif" style="font-size:30px;line-height:1">${mins}</b> <span class="small mute">min today</span><br><span class="small ${met ? '' : 'mute'}">${met ? 'Goal met' : gm ? `${Math.max(0, gm - mins)} min to go` : 'Plan not finished yet'}</span></div></div>
    ${gm ? `<div class="meter"><i style="width:${Math.min(100, mins / gm * 100)}%"></i></div>` : ''}
    <div class="cal" aria-label="The last five weeks">${(document.documentElement.lang === 'ja' ? ['月', '火', '水', '木', '金', '土', '日'] : ['M', 'T', 'W', 'T', 'F', 'S', 'S']).map(x => `<b>${x}</b>`).join('')}${cells.join('')}</div>
    <div class="row small mute" style="margin-top:8px"><span><i class="calkey g"></i> goal met</span><span><i class="calkey s"></i> studied</span><span><i class="calkey r"></i> rest day</span><span class="sp"></span><a href="#today">Change goal</a></div></div>`;
}

// ---------- today's plan ----------
// A plan made once a day: every skill gets a task, your weakest skill gets extra, and weak grammar and leeches get targeted work.
const GOALS = { light: ['Light', 0.5], normal: ['Normal', 1], heavy: ['Heavy', 1.6] };
// New grammar lessons a day: your own number (Settings or Today's plan), or Auto = 1 a day (none on Light).
const LPD_OPTS = [0, 1, 2, 3, 4, 5];
const lessonsPerDay = () => S.lpd != null && S.lpd !== '' ? +S.lpd : GOALS[S.goal || 'heavy'][1] >= 1 ? 1 : 0;
// New WaniKani items a day: your own number, or Auto = your lesson batch size.
const WKPD_OPTS = [0, 3, 5, 10, 15, 20, 30];
const wkPerDay = () => S.wkpd != null && S.wkpd !== '' ? +S.wkpd : +S.batch;
const wkpdSelect = id => `<select id="${id}"><option value="">Auto (${+S.batch})</option>${WKPD_OPTS.map(n => `<option value="${n}"${S.wkpd != null && S.wkpd !== '' && +S.wkpd === n ? ' selected' : ''}>${n}</option>`).join('')}</select>`;
const lpdSelect = id => `<select id="${id}"><option value="">Auto (${GOALS[S.goal || 'heavy'][1] >= 1 ? 1 : 0})</option>${LPD_OPTS.map(n => `<option value="${n}"${S.lpd != null && S.lpd !== '' && +S.lpd === n ? ' selected' : ''}>${n}</option>`).join('')}</select>`;
function buildPlan() {
  seedCards();
  const k = GOALS[S.goal || 'heavy'][1], n = x => Math.max(3, Math.round(x * k));
  const { skills } = focusItems(), weakSkill = skills.length >= 2 && skills[0].a < 0.85 ? skills[0].k : null;
  const t = [];
  if (WK.ready) {
    const rev = WK.reviewQueue().length; if (rev) t.push({ id: 'wkrev', icon: '復', t: `Clear your WaniKani reviews (${rev})`, why: 'Reviews first keeps everything else easy.', href: '#review' });
    if (WK.lessonQueue().length && wkPerDay()) t.push({ id: 'wkles', icon: '新', t: `Learn ${wkPerDay()} new WaniKani items`, why: 'New kanji and words feed every other part of the app.', href: '#lessons', need: wkPerDay() });
    if (hwDeck().length) {
      const hd = hwDueList().length; if (hd) t.push({ id: 'hwrev', icon: '筆', t: `Handwriting reviews (${Math.min(hd, 20)})`, why: 'Writing your WaniKani kanji and words from memory makes them stick.', href: '#hw-review', need: Math.min(hd, 20) });
      if (k >= 1 && hwNew().length && !paused()) t.push({ id: 'hwles', icon: '筆', t: `Handwriting: learn ${Math.min(hwBatch(), hwNew().length)} new`, why: 'The next batch of your WaniKani kanji and words, in WaniKani order.', href: '#hw-learn', need: Math.min(hwBatch(), hwNew().length) });
    }
  }
  const cp = dueCheckpoint(); if (cp) t.push({ id: 'ckpt', icon: '試', t: `Group ${CKPTS.indexOf(cp.k) + 1} test: lessons 1–${cp.k}`, why: 'Checks everything so far: grammar, reading, listening and speaking.', href: '#checkpoint-' + cp.k, need: 1, focus: true });
  const gd = dueCards().length; if (gd) t.push({ id: 'greview', icon: '文', t: `Grammar reviews (${Math.min(gd, k > 1 ? 40 : 20)})`, why: 'Every point comes back with a new question before it fades.', href: '#greview', need: Math.min(gd, k > 1 ? 40 : 20) });
  const nl = nextLesson(), nlp = Math.min(lessonsPerDay(), L.filter(l => !done.has(l.id) && lessonOpen(l)).length + (daylog().lesson || 0)), wg = waitGroup(), gx = wg && gateOf(wg);
  if (nl && nlp) t.push({ id: 'lesson', icon: '課', t: nlp > 1 ? `New lessons (${nlp}), next: ${plain(nl.title)}` : `New lesson: ${plain(nl.title)}`, why: nl.short || '', href: '#lesson-' + nl.id, need: nlp });
  if (wg) t.push({ id: 'gprac', icon: '固', t: `Firm up group ${wg.n}`, why: `${gx.solid} of ${gx.need} lessons solid. The next group opens when they are${gx.test ? '' : ' and you pass the group test'}.`, href: '#practice-g' + wg.n, need: 15, focus: true });
  else if (k >= 1 && done.size > 1) t.push({ id: 'gprac', icon: '練', t: 'Mixed grammar practice', why: 'New grammar and old grammar in the same questions.', href: '#practice', need: 15 });
  const wl = weakLessons().filter(x => done.has(x.l.id)); if (wl.length) t.push({ id: 'weak', icon: '弱', t: `Weak grammar: ${plain(wl[0].l.title)}${wl.length > 1 ? ` and ${wl.length - 1} more` : ''}`, why: `You've been getting ${Math.round(wl[0].a * 100)}% right on it lately.`, href: '#practice-weak', need: 15, focus: true });
  const ah = activeHabits(); if (ah.length) t.push({ id: 'habit', icon: '癖', t: `Fix a habit: ${HABITS[ah[0].tag][0]}`, why: `It has come up ${ah[0].n} times in your answers.`, href: '#habit-' + ah[0].tag, need: 10, focus: true });
  const dw = Drills.weakest(); if (dw) t.push({ id: 'drill', icon: '型', t: `Drill: ${dw.t}`, why: `Still slipping: ${dw.names}`, href: '#drill-' + dw.id, need: 10, focus: true });
  if (WK.ready && WK.leeches(10).length >= 3) t.push({ id: 'leech', icon: '蛭', t: 'Drill your WaniKani leeches', why: 'The items you keep missing, with no SRS change.', href: '#extra-leeches', need: 1, focus: true });
  if (done.size) {
    const st = STORIES.find(x => storyOpen(x) && !storiesRead.has(x.id));
    const skill = (key, icon, title, href, need, why) => t.push({ id: key, icon, t: title, why: weakSkill === key ? `Your weakest skill lately (${Math.round(skills[0].a * 100)}% right), so a longer set today.` : why, href, need: weakSkill === key && need > 1 ? need * 2 : need, focus: weakSkill === key });
    // reading: an unread story, else an unread lesson passage, else WaniKani sentences; nothing if there's nothing to read
    const ps = unlocked().find(l => !passagesRead.has(l.id)), wkr = WK.ready && wkSentences().length >= 10;
    if (st) skill('read', '読', `Read a story: ${st.en}`, '#story-' + st.id, 1, 'Longer text builds reading speed.');
    else if (ps) skill('read', '読', `Read: ${ps.read.title}`, '#read-' + ps.id, 1, 'A short passage that uses the grammar of a lesson you\'ve finished.');
    else if (wkr) skill('read', '読', 'Read 10 WaniKani sentences', '#read-wk', 1, 'Example sentences from words you know.');
    skill('listen', '聴', 'Listening practice', '#listen', 10, 'Catch sentences by ear.');
    skill('speak', '話', 'Speaking practice', '#speak', 10, 'Say sentences out loud; shadowing builds rhythm.');
    skill('write', '書', 'Writing practice', '#write', 8, 'Build sentences yourself.');
    if (k >= 1 && !(WK.ready && hwDeck().length)) t.push({ id: 'draw', icon: '筆', t: 'Handwriting: 5 characters', why: 'Writing kanji and kana by hand, stroke by stroke, makes them stick.', href: '#draw', need: 5 });
    const mt = k >= 1 && Media.task();
    if (mt && mt.words != null) t.push({ id: 'mediaw', icon: '漫', t: mt.words ? `Learn ${mt.words} words for ${mt.m.name}` : `Learn the expressions in ${mt.m.name}`, why: 'You\'re at the level for this piece. Once you know every word in it, it joins your plan.', href: '#media-words-' + mt.m.id, need: 1 });
    else if (mt) t.push({ id: 'media', icon: '漫', t: `Media checkpoint: ${mt.m.name}`, why: 'You know every word and all the grammar in it. There\'s a test at the end.', href: '#media-' + mt.m.id, need: 1 });
    if (LS.get('ai.key', '') && k >= 1) t.push({ id: 'chat', icon: '会', t: 'Conversation with Claude', why: 'A short chat using only grammar and words you know.', href: '#chat', need: k > 1 ? 8 : 5 });
  }
  t.sort((a, b) => (b.focus ? 1 : 0) - (a.focus ? 1 : 0));
  return { d: today(), v: 4, goal: S.goal || 'heavy', tasks: t };
}
// The plan is rebuilt when the day changes, and also when what it was built from changes (lessons finished on
// another device, WaniKani data arriving after it was made): tasks already finished stay ticked.
const planSig = () => lessonsPerDay() + '|' + wkPerDay() + '|' + done.size + '|' + (WK.ready ? 1 : 0) + '|' + LS.get('gopen', 0) + '|' + (LS.get('ai.key', '') ? 1 : 0) + '|' + activeHabits().map(h => h.tag).join(',') + (paused() ? '|vac' : '');
function rebuildPlan(old) {
  const keep = new Set(old ? old.tasks.filter(taskDone).map(t => t.id) : []);
  const fresh = buildPlan(); fresh.sig = planSig();
  if (keep.size) { const d = daylog(); d.manual = [...new Set([...(d.manual || []), ...fresh.tasks.filter(t => keep.has(t.id)).map(t => t.id)])]; LS.set('daylog', d); }
  LS.set('plan', fresh); return fresh;
}
function plan() {
  let p = LS.get('plan', null);
  if (!p || p.d !== today() || p.goal !== (S.goal || 'heavy')) p = rebuildPlan(null);
  else if (p.v !== 4) p = rebuildPlan(p);
  else if (p.sig !== planSig()) p = rebuildPlan(p);
  return p;
}
function taskDone(task) {
  const d = daylog();
  if ((d.manual || []).includes(task.id)) return true;
  switch (task.id) {
    case 'wkrev': return WK.ready && !WK.reviewQueue().length;
    case 'wkles': { const t0 = new Date(); t0.setHours(0, 0, 0, 0); const n = [...WK.assignments.values()].filter(a => a.data.started_at && Date.parse(a.data.started_at) >= t0).length; return n >= task.need || !WK.lessonQueue().length; }
    case 'greview': return (d.greview || 0) >= task.need || !dueCards().length;
    case 'hwrev': return (d.hwrev || 0) >= task.need || !hwDueList().length;
    case 'hwles': return (d.hwles || 0) >= task.need || !hwNew().length;
    case 'lesson': return (d.lesson || 0) >= (task.need || 1) || !nextLesson();
    case 'weak': return (d.weak || 0) >= task.need;
    case 'leech': return (d.leech || 0) >= 1;
    case 'read': return task.href.startsWith('#story') ? (d.story || 0) >= 1 || storiesRead.has(task.href.slice(7)) : task.href === '#read-wk' ? (d.wkread || 0) >= 1 : task.href.startsWith('#read-') ? passagesRead.has(task.href.slice(6)) || (d.passage || 0) >= 1 : (d.read || 0) >= task.need;
    default: return (d[task.id] || 0) >= task.need;
  }
}
// Minutes left on a task, from your measured pace (or sensible defaults until there's enough data)
function taskMins(task) {
  if (taskDone(task)) return 0;
  const d = daylog(), left = n => Math.max(0, n - (d[task.id] || 0));
  let sec;
  switch (task.id) {
    case 'wkrev': sec = (WK.ready ? WK.reviewQueue().length : 0) * 2 * secsPer('wk', 9); break;
    case 'wkles': sec = task.need * (60 + 2 * secsPer('wk', 9)); break;
    case 'greview': sec = left(task.need) * secsPer('grammar', 15); break;
    case 'lesson': sec = left(task.need || 1) * 35 * 60; break;
    case 'gprac': sec = left(task.need) * secsPer('grammar', 15); break;
    case 'weak': sec = left(task.need) * secsPer('grammar', 15); break;
    case 'habit': sec = left(task.need) * secsPer('grammar', 15); break;
    case 'leech': sec = Math.min(20, WK.ready ? WK.leeches(20).length : 10) * 2 * secsPer('wk', 9); break;
    case 'read': sec = task.href === '#read-wk' ? 10 * 15 : task.href.startsWith('#read-') ? (() => { const l = L.find(x => '#read-' + x.id === task.href); return l ? l.read.lines.length * 15 + 30 : 180; })() : task.href.startsWith('#story') ? (() => { const st = STORIES.find(x => '#story-' + x.id === task.href); return st ? storyLines(st).length * 12 + 6 * secsPer('read', 20) : 600; })() : left(task.need) * secsPer('read', 20); break;
    case 'listen': sec = left(task.need) * secsPer('listen', 20); break;
    case 'speak': sec = left(task.need) * secsPer('speak', 35); break;
    case 'write': sec = left(task.need) * secsPer('write', 45); break;
    case 'draw': sec = left(task.need) * 40; break;
    case 'drill': sec = left(task.need) * 15; break;
    case 'hwrev': sec = left(task.need) * 45; break;
    case 'hwles': sec = left(task.need) * 120; break;
    case 'chat': sec = left(task.need) * 50; break;
    case 'ckpt': sec = 38 * 22; break;
    case 'mediaw': sec = 8 * 60; break;
    case 'media': { const m = Media.LIST.find(x => '#media-' + x.id === task.href); sec = (m ? Media.mins(m) : 20) * 60; break; }
    default: sec = 300;
  }
  return Math.max(1, Math.round(sec / 60));
}
const fmtMin = m => m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60 ? m % 60 + ' min' : '') : m + ' min';
const taskProg = task => { if (taskDone(task)) return ''; const d = daylog(), v = { lesson: d.lesson, habit: d.habit, greview: d.greview, gprac: d.gprac, weak: d.weak, read: d.read, listen: d.listen, speak: d.speak, write: d.write, chat: d.chat, draw: d.draw, drill: d.drill }[task.id]; return task.need > 1 && v != null ? Math.min(v, task.need) + ' / ' + task.need : ''; };
function goalStreak() { // days in a row the daily goal was met
 const g = LS.get('goaldays', []); let n = 0; const d = new Date(); if (!g.includes(today())) d.setDate(d.getDate() - 1); for (;;) { const k = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); if (!g.includes(k)) break; n++; d.setDate(d.getDate() - 1); } return n; }
function planStatus() {
  const p = plan(), dn = p.tasks.filter(taskDone).length, all = p.tasks.length && dn === p.tasks.length;
  if (all) { const g = LS.get('goaldays', []); if (!g.includes(today())) { g.push(today()); LS.set('goaldays', g.slice(-400)); } }
  return { p, dn, all };
}
// Finishing a task always offers the next one: on the end screen of a round (nextPlanHtml), and everywhere else
// (a chat, a story you shadowed, a session you left early) in a strip above the tabs, until you start a task or hide it.
let planSeen = null, planPending = false;
const taskHref = () => location.hash || '#home';
// Notes which tasks are done; true if one was finished since the last look
function planTick() {
  const p = plan(), ids = p.tasks.filter(taskDone).map(t => t.id), here = taskHref();
  const fresh = !!planSeen && planSeen.d === p.d && planSeen.wk === WK.ready && ids.some(id => !planSeen.ids.has(id));
  planSeen = { d: p.d, wk: WK.ready, ids: new Set(ids) }; // WaniKani data arriving isn't you finishing something
  if (fresh) planPending = true;
  if (/^#(home|today|done-today)$/.test(here) || p.tasks.some(t => t.href === here && !taskDone(t))) planPending = false;
  return fresh;
}
// The next unfinished task, or the day's summary once all are done (until you've seen it); null if there's nothing to offer
function nextTask() {
  const { p, dn, all } = planStatus(), here = taskHref();
  if (all) return LS.get('celebrated', '') === today() ? null : { all };
  const left = p.tasks.filter(x => !taskDone(x)), nx = left.find(x => x.href !== here) || left[0];
  return nx ? { nx, dn, n: p.tasks.length } : null;
}
// The next task can be the page you're on (another round of it), where the link alone would do nothing
document.addEventListener('click', e => { const a = e.target.closest('.nextplan a, .nextbar a'); if (a && a.getAttribute('href') === taskHref()) { e.preventDefault(); go(); } });
function nextPlanHtml() {
  const x = nextTask(); if (!x) return '';
  if (x.all) { setTimeout(maybeCelebrate, 1500); return `<div class="nextplan row" style="margin-top:12px"><span class="sp small">That finishes today's plan. お疲れさま！</span><a class="btn pri" href="#done-today">See today's summary</a></div>`; }
  return `<div class="nextplan row" style="margin-top:12px"><span class="sp small"><span class="mute">Today's plan · ${x.dn} of ${x.n} done. Next:</span> ${esc(x.nx.t)} <span class="mute">(~${fmtMin(taskMins(x.nx))})</span></span><a class="btn pri" href="${x.nx.href}">Next in today's plan</a></div>`;
}
// Pages that are one round of questions: their end screen has the offer, so the strip only shows there when there's nothing to do
const ROUNDS = ['practice', 'greview', 'listen', 'speak', 'write', 'habit', 'drill', 'checkpoint', 'review', 'lessons', 'extra', 'hw-learn', 'hw-review', 'draw'];
function nextBar(view) {
  if (['home', 'today', 'done-today'].includes(view) || main.querySelector('.nextplan')) return null;
  if (ROUNDS.includes(view) ? !main.querySelector('.empty') : !planPending) return null;
  const x = nextTask(); if (!x) return null;
  const b = document.createElement('div');
  b.className = 'backbar nextbar'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', "Today's plan");
  b.innerHTML = `<p>${x.all ? "<b>That finishes today's plan. お疲れさま！</b>" : `<span class="small">Next in today's plan</span><b>${esc(x.nx.t)}</b>`}</p><a class="btn pri" href="${x.all ? '#done-today' : x.nx.href}">${x.all ? "See today's summary" : 'Start'}</a><button class="btn quiet" type="button" aria-label="Hide">×</button>`;
  b.querySelector('button').onclick = () => { planPending = false; backBar(view, true); };
  return b;
}
const planCard = (compact) => { const { p, dn, all } = planStatus(); const next = p.tasks.find(x => !taskDone(x));
  return `<div class="card plan"><div class="row"><div class="sp"><span class="small mute">Today's plan · ${GOALS[p.goal][0]}</span><h3 style="margin:2px 0 0">${all ? 'Done for today. お疲れさま！' : next ? esc(next.t) : 'Nothing planned'}</h3>${!all && next ? `<span class="small mute">${esc(next.why)} (~${fmtMin(taskMins(next))})</span>` : ''}</div>${!all && next ? `<a class="btn pri" href="${next.href}">Go</a>` : ''}</div>
    <div class="meter"><i style="width:${p.tasks.length ? dn / p.tasks.length * 100 : 0}%"></i></div><div class="row small mute"><span class="sp">${dn} of ${p.tasks.length} done${all ? '' : ` · about ${fmtMin(p.tasks.reduce((a, t) => a + taskMins(t), 0))} left`}</span>${goalStreak() ? `<span>${goalStreak()}-day goal streak</span>` : ''}${compact ? '<a href="#today">See the whole plan</a>' : '<button class="btn quiet" id="replan" style="min-height:32px">Refresh plan</button>'}</div></div>`; };
routes.today = () => {
  const { p } = planStatus();
  main.innerHTML = `<h1>Today's plan</h1><p class="mute">Made fresh each morning from where you are: reviews first, then your weakest areas, then every skill. Tasks tick off on their own as you do them. Times are estimates that adjust to your own pace as you study.</p>
    ${vacNote()}${planCard(false)}
    ${streakCard()}
    <p class="small mute">Did something outside the app, like WaniKani reviews on their site? Tap <b>Refresh plan</b> to sync and update it, or tap a task's circle to tick it off yourself.</p>
    <ol class="lessons plan-list">${p.tasks.map(x => { const ok = taskDone(x); return `<li class="${ok ? 'done' : ''}"><a href="${x.href}"><span class="num" data-tick="${x.id}" role="button" aria-label="${ok ? 'Mark not done' : 'Mark done'}">${ok ? '済' : x.icon}</span><span><b>${esc(x.t)}</b>${x.focus ? ' <span class="pill focus">Focus</span>' : ''}<br><span class="small mute">${esc(x.why)}</span></span><span class="small mute" style="text-align:right">${ok ? '' : '~' + fmtMin(taskMins(x))}${taskProg(x) ? '<br>' + taskProg(x) : ''}</span></a></li>`; }).join('')}</ol>
    <div class="card set" style="margin-top:14px"><div class="field" style="margin:0"><span style="font-weight:600;font-size:14px">How much each day</span><div class="seg" role="group">${Object.entries(GOALS).map(([k, [nm]]) => `<button data-goal="${k}" aria-pressed="${(S.goal || 'heavy') === k}">${nm}</button>`).join('')}</div></div>
      <div class="field" style="margin:12px 0 0"><label for="dg2" style="font-weight:600;font-size:14px">Daily goal</label>${dgoalSelect('dg2')}<span class="small faint">What counts as a goal day for your streak calendar.</span></div>
      <div class="field" style="margin:12px 0 0"><label for="lpd2" style="font-weight:600;font-size:14px">New grammar lessons a day</label>${lpdSelect('lpd2')}</div>
      ${WK.hasToken() ? `<div class="field" style="margin:12px 0 0"><label for="wkpd2" style="font-weight:600;font-size:14px">New WaniKani items a day</label>${wkpdSelect('wkpd2')}</div>` : ''}</div>`;
  const wk2 = $('#wkpd2'); if (wk2) wk2.onchange = e => { S.wkpd = e.target.value; saveS(); rebuildPlan(LS.get('plan', null)); go(); };
  $('#dg2').onchange = e => { S.dgoal = e.target.value; saveS(); goalCheck(); go(); };
  $('#lpd2').onchange = e => { S.lpd = e.target.value; saveS(); rebuildPlan(LS.get('plan', null)); go(); };
  main.querySelectorAll('[data-goal]').forEach(b => b.onclick = () => { S.goal = b.dataset.goal; saveS(); LS.del('plan'); go(); });
  main.querySelectorAll('[data-tick]').forEach(el => el.onclick = e => { e.preventDefault(); e.stopPropagation(); const d = daylog(), m = new Set(d.manual || []), id = el.dataset.tick; m.has(id) ? m.delete(id) : m.add(id); d.manual = [...m]; LS.set('daylog', d); go(); setTimeout(maybeCelebrate, 500); });
  $('#replan').onclick = async e => { const b = e.currentTarget; b.disabled = true; b.textContent = 'Refreshing…'; try { if (WK.hasToken()) await WK.sync(); refreshKnown(); } catch (err) { toast(err.message); } rebuildPlan(LS.get('plan', null)); toast('Plan refreshed.'); go(); };
};

// ---------- shadowing ----------
// Plays each line, then leaves a gap about as long as the line for you to say it back. With check on, it listens
// instead of waiting, scores each line with the speech checker, and marks it green or red.
async function shadowRun(lines, btn, els, check = false) {
  if (btn.dataset.on) { delete btn.dataset.on; TTS.stop(); if (check) Speech.stop(); return; }
  const label = btn.innerHTML; btn.dataset.on = 1; btn.innerHTML = '■ Stop';
  (els || []).forEach(x => { x.classList.remove('ok', 'miss'); const sc = x.querySelector('.shscore'); if (sc) sc.remove(); });
  const scores = [];
  for (let k = 0; k < lines.length; k++) {
    if (!btn.dataset.on || !document.body.contains(btn)) break;
    const el = els && els[k]; (els || []).forEach(x => x.classList.toggle('now', x === el)); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    await TTS.speak(plain(lines[k][0]));
    if (!btn.dataset.on) break;
    if (el) el.classList.add('turn');
    if (check && Speech.can()) {
      btn.innerHTML = '■ Your turn: say it';
      try {
        const alts = await Speech.listen(lines[k][0]), { score } = speechScore(alts, lines[k][0]), pct = Math.round(score * 100);
        scores.push(score);
        if (el) { el.classList.add(score >= 0.75 ? 'ok' : 'miss'); el.insertAdjacentHTML('beforeend', `<span class="shscore">${pct}%</span>`); }
      } catch (err) {
        const why = speechWhy(err.message);
        if (!btn.dataset.on) break;
        if (why.fallback) { Speech.broken = true; toast(why.msg.replace(/<[^>]+>/g, '') + ' Carrying on without the check.'); check = false; }
        else { scores.push(0); if (el) { el.classList.add('miss'); el.insertAdjacentHTML('beforeend', '<span class="shscore">–</span>'); } }
      }
    } else {
      btn.innerHTML = '■ Your turn…';
      await new Promise(r => setTimeout(r, (700 + plain(lines[k][0]).length * 190) / Math.min(1.2, Math.max(0.6, +S.rate))));
    }
    if (el) el.classList.remove('turn'); btn.innerHTML = '■ Stop';
    bump('speak');
  }
  (els || []).forEach(x => x.classList.remove('now', 'turn')); delete btn.dataset.on; if (document.body.contains(btn)) btn.innerHTML = label;
  if (scores.length) { const good = scores.filter(x => x >= 0.75).length; toast(`${good} of ${scores.length} lines clear (average ${Math.round(scores.reduce((a, b) => a + b, 0) / scores.length * 100)}% match).${good < scores.length ? ' Tap the red ones to hear them again.' : ''}`); }
}

// ---------- pitch accent ----------
// Accent data: Kanjium (CC BY-SA 4.0). Loaded in the background; marks appear once it arrives.
const Pitch = {
  map: null, p: null,
  load() {
    if (!Pitch.p) Pitch.p = Offline.data('data/pitch.txt').then(r => r.text()).then(t => {
      const m = new Map();
      for (const line of t.split('\n')) { const [w, r, a] = line.split('\t'); if (!a) continue; let l = m.get(w); if (!l) m.set(w, l = []); l.push([Kana.kataToHira(r || w), a.trim()]); }
      Pitch.map = m; fillPitch(document); return m;
    }).catch(() => null);
    return Pitch.p;
  },
  get(word, reading) {
    if (!Pitch.map) return null;
    const l = Pitch.map.get(word) || [], r = reading ? Kana.kataToHira(reading) : null;
    const hit = r ? l.find(x => x[0] === r) : l[0];
    return hit ? { r: hit[0], acc: hit[1].split(',').map(Number).filter(n => !isNaN(n)) } : null;
  }
};
const morae = r => { const out = []; for (const ch of r) { if (/[ゃゅょぁぃぅぇぉゎ]/.test(ch) && out.length) out[out.length - 1] += ch; else out.push(ch); } return out; };
const ACC = ['heiban (flat)', 'atamadaka (high start)', 'nakadaka', 'odaka (drops after the word)'];
function pitchHtml(reading, acc) {
  const m = morae(reading), n = m.length;
  const hi = i => acc === 0 ? i > 0 : acc === 1 ? i === 0 : i > 0 && i < acc;
  const kind = acc === 0 ? 0 : acc === 1 ? 1 : acc === n ? 3 : 2;
  return `<span class="pitch" title="${ACC[kind]}">${m.map((x, i) => `<span class="${hi(i) ? 'h' : 'l'}${i && hi(i) && !hi(i - 1) ? ' u' : ''}${acc > 0 && i === acc - 1 ? ' d' : ''}">${x}</span>`).join('')}${acc === 0 ? '<span class="h tail"></span>' : ''}</span>`;
}
const pa = (w, r) => S.pitch === false || !w ? '' : `<span class="pa" data-w="${esc(w)}" data-r="${esc(r || '')}"></span>`;
function fillPitch(root) {
  if (!Pitch.map || !root) return;
  root.querySelectorAll('.pa:not([data-done])').forEach(el => {
    el.dataset.done = 1; const p = Pitch.get(el.dataset.w, el.dataset.r);
    if (p) el.innerHTML = p.acc.slice(0, 2).map(a => pitchHtml(p.r, a)).join(' ');
  });
}
new MutationObserver(() => fillPitch(main)).observe(main, { childList: true, subtree: true });

// ---------- conversation partner ----------
const SCENARIOS = [['free', 'Free chat', 'a relaxed chat about daily life, hobbies and the learner\'s day'], ['intro', 'Introducing yourself', 'meeting someone new and introducing yourselves'], ['cafe', 'At a café', 'you work at a café and the learner is a customer ordering'], ['weekend', 'Weekend plans', 'talking about what you each did or will do on the weekend'], ['shop', 'Shopping', 'you are a shop clerk and the learner is shopping for clothes or gifts'], ['food', 'Food you like', 'talking about favorite foods and cooking'], ['travel', 'Travel', 'talking about places in Japan the learner wants to visit']];
let chatBusy = false;
routes.chat = () => {
  const key = aiKey();
  if (keyKind(key) !== 'ok') { main.innerHTML = `<h1>Conversation</h1><div class="card empty"><p>The conversation partner uses Claude with your own API key. Add a key from platform.claude.com/settings/keys in Settings.</p><a class="btn pri" href="#settings">Open Settings</a></div>`; return; }
  if (!done.size) { main.innerHTML = `<h1>Conversation</h1><div class="card empty"><p>Finish lesson 1 first, so there's grammar to talk with.</p><a class="btn pri" href="#lesson-${L[0].id}">Start lesson 1</a></div>`; return; }
  const log = LS.get('chat.log', { sc: 'free', msgs: [] });
  main.innerHTML = `<h1>Conversation</h1><p class="mute">Chat with Claude using only grammar you've learned and words you know. Your mistakes get a gentle fix. Each reply costs well under a cent.</p>
    <div class="row" style="margin-bottom:10px"><select id="sc" aria-label="Scenario" class="sp tok">${SCENARIOS.map(([id, n]) => `<option value="${id}" ${log.sc === id ? 'selected' : ''}>${n}</option>`).join('')}</select><button class="btn" id="newc">New chat</button></div>
    <div id="chatlog" class="chat ${S.hideEn ? 'hide-en' : ''}"></div>
    <form id="cf" class="ansrow" autocomplete="off" style="margin-top:10px"><input class="ans jpin" id="ci" placeholder="日本語で (romaji turns into kana)" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Your message">${Speech.can() ? `<button class="btn" type="button" id="cmic" aria-label="Speak">${micIcon}</button>` : ''}<button class="btn pri go" aria-label="Send"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>
    <div class="row small" style="margin-top:8px"><button class="btn quiet" id="hint" type="button">Give me a hint</button><span class="sp"></span><span class="faint" id="cstat"></span></div>`;
  const box = $('#chatlog'), inp = $('#ci');
  const render = () => {
    // your messages show kanji for the words Claude has used in the conversation
    const chatWords = log.msgs.flatMap(m => m.role === 'assistant' ? [m.jp] : m.corr ? [asMarkup(m.corr.better)] : []);
    box.innerHTML = log.msgs.map(m => m.role === 'assistant'
      ? `<div class="bub them"><div class="row"><div class="jp sp">${ruby(m.jp)}</div>${sayBtn(m.jp)}${mineBtn(m.jp, m.en)}</div><div class="en small">${esc(m.en)}</div></div>`
      : `<div class="bub me"><div class="jp" lang="ja">${ruby(kanjified(m.text, chatWords, true))}</div>${m.corr ? (m.corr.ok ? '<div class="small ok">✓ Natural</div>' : `<div class="fix small"><span class="jp" lang="ja">${ruby(m.corr.better)}</span> ${sayBtn(m.corr.better)}<br>${esc(m.corr.note)}</div>`) : ''}</div>`).join('');
    box.scrollTop = box.scrollHeight; const last = box.lastElementChild; if (last) last.scrollIntoView({ block: 'nearest' });
  };
  const known = () => {
    const vocab = WK.ready ? [...WK.assignments.values()].filter(a => a.data.srs_stage >= 1).map(a => WK.subjects.get(a.data.subject_id)).filter(x => x && x.object.includes('vocabulary') && !x.data.hidden_at).sort((x, y) => needOf(y.data.characters) - needOf(x.data.characters)).slice(0, 700).map(x => x.data.characters).concat([...taught]).join('、') : 'basic beginner words only';
    const hi = Math.max(...[...done].map(lessonIdx));
    return { grammar: L.filter(l => done.has(l.id)).map(l => plain(l.title) + ' (' + plain(l.short || '') + ')').join('; '), notYet: [...new Set(Grammar.RULES.filter(r => !done.has(r[0])).map(r => r[1]))].join('; ') + (hi < 11 ? '; polite です/ます' : ''), kanji: WK.ready ? [...new Set([...studyKanji, ...taughtKanji()])].join('') : '(none: write everything in kana except the most basic kanji)', vocab };
  };
  async function ask() {
    if (chatBusy) return; chatBusy = true; $('#cstat').textContent = 'Claude is typing…';
    try {
      const mod = await import('./ai.js'); const k = known();
      const sc = SCENARIOS.find(x => x[0] === log.sc) || SCENARIOS[0];
      const history = log.msgs.map(m => ({ role: m.role, text: m.role === 'assistant' ? plain(m.jp) : m.text }));
      let out, fix = '';
      for (let t = 0; t < 3; t++) {
        out = await mod.chat({ key, scenario: sc[2], ...k, history, fix });
        const bad = Grammar.needs(out.reply).filter(n => !done.has(n.id));
        if (!bad.length) break;
        fix = bad.map(b => b.label).join(', ');
        if (t === 2) out = null;
      }
      if (!out) { $('#cstat').textContent = 'Claude kept using grammar you haven\'t learned. Try sending again.'; return; }
      const lastMe = [...log.msgs].reverse().find(m => m.role === 'user'); if (lastMe && !lastMe.corr && history.length) { lastMe.corr = out.correction; (out.correction.issues || []).forEach(it => recordHabit(it.tag, { ans: lastMe.text, fix: out.correction.better, note: it.note, en: '' })); }
      log.msgs.push({ role: 'assistant', jp: out.reply, en: out.reply_en, sug: out.suggestion });
      LS.set('chat.log', log); render(); $('#cstat').textContent = '';
      TTS.speak(plain(out.reply));
    } catch (err) { $('#cstat').textContent = err.message; }
    finally { chatBusy = false; }
  }
  render();
  if (!log.msgs.length) ask();
  $('#sc').onchange = () => { log.sc = $('#sc').value; log.msgs = []; LS.set('chat.log', log); render(); ask(); };
  $('#newc').onclick = () => { log.msgs = []; LS.set('chat.log', log); render(); ask(); };
  inp.oninput = () => kanaInput(inp);
  $('#cf').onsubmit = e => { e.preventDefault(); if (chatBusy) return; inp.value = Kana.toKana(inp.value, true); const t = inp.value.trim(); if (!t) return; log.msgs.push({ role: 'user', text: t }); inp.value = ''; LS.set('chat.log', log); render(); bump('chat'); markStudied(); ask(); };
  $('#hint').onclick = () => { const a = [...log.msgs].reverse().find(m => m.role === 'assistant'); if (a && a.sug) { $('#cstat').innerHTML = `Try: <span class="jp" lang="ja">${ruby(a.sug)}</span>`; } };
  const cm = $('#cmic'); if (cm) cm.onclick = async () => { cm.classList.add('on'); try { const alts = await Speech.listen(); inp.value = alts[0] || ''; inp.focus(); } catch (err) { if (/not-allowed|service-not-allowed/.test(err.message)) { Speech.broken = true; cm.remove(); } toast(err.message === 'no-speech' ? 'Didn\'t catch anything.' : 'Speech input isn\'t available here.'); } finally { cm.classList.remove('on'); } };
};

// ---------- habits: repeated unnatural choices (like は where が fits) ----------
// Found by the built-in checker when a written answer has a swapped or missing particle, the wrong tense or a wrong
// form at the end (and by Claude in conversation messages, for people who use the chat). Three or more make it a habit with its own drill; a run of right
// answers in that drill retires it.
const HABITS = {
  wa_ga: ['は vs が', ['は', 'が'], 'particles-wa-mo-ga', 'は sets the topic: what the sentence is about, often something already known. が picks out exactly which one: new information, answers to "who/what", question words, and the subject inside a description or a 好き/ある/いる sentence.'],
  ni_de: ['に vs で', ['に', 'で'], 'verb-particles', 'に is where something is or goes, and points in time. で is where an action happens, and the means or tool.'],
  wo_ga: ['を vs が', ['を', 'が'], 'verb-particles', 'を marks what an action is done to. が marks the subject, and the thing with 好き, 嫌い, 分かる, できる and ほしい.'],
  ni_e: ['に vs へ', ['に', 'へ'], 'verb-particles', 'Both can mark where you go. へ is only direction; に is the destination and also time and existence.'],
  ni_wo: ['に vs を', ['に', 'を'], 'verb-particles', 'に is a destination or target. With motion verbs, を marks the space you move through or leave.'],
  to_ya: ['と vs や', ['と', 'や'], 'noun-particles', 'と lists everything there is. や gives a few examples out of more.'],
  mo_wa: ['も vs は', ['も', 'は'], 'particles-wa-mo-ga', 'も means "also / too" and replaces は or が. Use は when there is no "also".'],
  particle_other: ['Other particles', null, 'verb-particles', 'Check which role each word plays, then pick the particle for that role.'],
  politeness_mix: ['Mixing polite and plain', null, 'polite-form', 'Keep one style in a sentence: all です/ます, or all plain. Inside a description before a noun, use plain forms.'],
  verb_form: ['Verb forms', null, 'te-form', 'Check the verb group (る-verb or う-verb) and build the form step by step.'],
  adjective_form: ['Adjective forms', null, 'adjectives', 'い-adjectives change themselves (高くない, 高かった) and never take だ; な-adjectives work like nouns (静かだ, 静かじゃない).'],
  tense: ['Tense', null, 'past-tense', 'Match the time: dictionary form for now/later, た-form for things already done.'],
  word_order: ['Word order', null, 'relative-clauses', 'The verb goes last, and a description goes right before the noun it describes.'],
  word_choice: ['Word choice', null, null, 'Look at the suggested word and save the sentence to review it.'],
  other: ['Other', null, null, '']
};
const PARTS = ['は', 'が', 'を', 'に', 'で', 'へ', 'と', 'や', 'も'];
const pairTag = (a, b) => Object.keys(HABITS).find(k => HABITS[k][1] && HABITS[k][1].includes(a) && HABITS[k][1].includes(b));
function recordHabit(tag, ex) {
  if (!HABITS[tag] || tag === 'other') return;
  const h = LS.get('habits', {}), x = h[tag] || (h[tag] = { n: 0, right: 0, ex: [] });
  x.n++; x.right = 0; x.last = Date.now(); if (ex) x.ex = [ex, ...(x.ex || []).filter(e => e.ans !== ex.ans)].slice(0, 8);
  LS.set('habits', h);
  if (x.n === 3) toast(`Pattern noticed: ${HABITS[tag][0]}. There's a drill for it in What to work on.`);
}
const activeHabits = () => { const h = LS.get('habits', {}); return Object.entries(h).filter(([, x]) => x.n >= 3 && x.right < 8).sort((p, q) => q[1].n - p[1].n).map(([tag, x]) => ({ tag, ...x })); };
// Particle drill sentences: a particle sitting between words, in sentences from finished lessons, where only one of the
// pair is right (data/particle-fit.js)
function particleItems(tag) {
  const out = [], pair = HABITS[tag][1];
  for (const l of unlocked()) for (const [jp, en] of l.ex.concat(l.read.lines)) {
    if (wkOn() && unknownIn(jp).length) continue;
    const re = /\}([はがをにでへとやも])(?=\{|[ァ-ヴ]|、)/g; let m;
    while ((m = re.exec(jp))) if (pair.includes(m[1]) && window.particleFair(tag, plain(jp), plain(jp.slice(0, m.index + 1)).length)) out.push({ jp, en, at: m.index + 1, p: m[1], lid: l.id });
  }
  // plus the mix-up drill's sentences, written with one right answer
  const have = new Set(out.map(x => plain(x.jp)));
  if (XDrills.PAIRS[tag]) for (const x of XDrills.pairItems(tag, id => done.has(id), jp => Grammar.fits(jp, done) && !(wkOn() && unknownIn(jp).length))) if (!have.has(plain(x.jp))) out.push({ jp: x.jp, en: x.en, at: x.src.indexOf('['), p: XDrills.particleOf(x.src), lid: x.lid });
  return out;
}
// Your own swapped particle as a question: only when the swap is really wrong. Kept if the pair's sentences are checked,
// if it came from a mix-up drill, or if Claude explained it.
function fairSwap(tag, fix, ans, note) {
  const f = plain(fix), a = plain(ans), pair = HABITS[tag][1]; if (!pair || note) return true;
  const i = [...f].findIndex((c, k) => c !== a[k]);
  if (i < 0 || f.length !== a.length || f.slice(i + 1) !== a.slice(i + 1) || !pair.includes(f[i]) || !pair.includes(a[i])) return true;
  return window.particleFair(tag, f, i) || (XDrills.PAIRS[tag] ? XDrills.pairItems(tag, () => true, () => true) : []).some(x => plain(x.jp) === f);
}
routes.habit = tag => {
  const H = HABITS[tag]; if (!H) return routes.focus();
  const x = (LS.get('habits', {})[tag]) || { n: 0, right: 0, ex: [] };
  main.innerHTML = `<p class="small"><a href="#focus">What to work on</a></p><h1>Fix: ${esc(H[0])}</h1>
    <div class="card core"><p>${ruby(H[3])}</p>${H[2] && lessonIdx(H[2]) >= 0 ? `<p class="small" style="margin-top:8px"><a href="#lesson-${H[2]}">Review the lesson: ${esc(plain(L[lessonIdx(H[2])].title))}</a></p>` : ''}</div>
    ${(x.ex || []).length ? `<h2>Where it happened</h2><ul class="ex">${x.ex.slice(0, 4).map(e => `<li>${e.fix ? sayBtn(e.fix) : '<span></span>'}<div><div class="small mute">You wrote: <span class="jp" lang="ja">${ruby(wroteAs(e))}</span></div>${e.fix ? `<div class="jp">${ruby(e.fix)}</div>` : ''}${e.note ? `<div class="small">${esc(e.note)}</div>` : ''}</div>${e.fix ? mineBtn(e.fix, e.en || '') : '<span></span>'}</li>`).join('')}</ul>` : ''}
    <h2>Drill</h2><p class="small mute">Seen ${x.n} time${x.n === 1 ? '' : 's'}. Get 8 in a row right here and it's retired. ${x.right ? `Current run: ${x.right}.` : ''}</p><div id="quiz"></div>`;
  let qs = [];
  if (H[1]) {
    const items = sample(particleItems(tag), 10);
    qs = items.map(it => { const blank = it.jp.slice(0, it.at) + '＿' + it.jp.slice(it.at + 1); const o = H[1].slice(); return { q: `"${it.en}"  Which particle fits?`, jp: blank, o, a: o.indexOf(it.p), why: `${ruby(it.jp)}<br><span class="small mute">${esc(it.en)}</span>`, whyHtml: true, lid: it.lid, noSay: true }; });
  }
  // both choices written the same way (kanji where you meant kanji), so the right one doesn't stand out by its spelling
  const mine = (x.ex || []).filter(e => e.fix && e.ans).map(e => [asMarkup(e.fix), wroteAs(e), e]).filter(([f, a, e]) => normJp(plain(f)) !== normJp(plain(a)) && fairSwap(tag, f, a, e.note)).map(([f, a, e]) => { const o = shuffle([f, a]); return { q: 'Which sounds natural?', o, a: o.indexOf(f), plainOpts: false, why: e.note || '' }; });
  if (H[2] && done.has(H[2])) qs = qs.concat(sample(L[lessonIdx(H[2])].quiz, qs.length ? 2 : 5).map(q => ({ ...q, lid: H[2] })));
  qs = shuffle(qs.concat(mine.slice(0, 4))).slice(0, 12);
  if (qs.length < 3) { $('#quiz').innerHTML = `<div class="card empty">Not enough practice sentences for this one yet. Review the lesson above, and the drill fills up as you finish more lessons.</div>`; return; }
  runQuiz($('#quiz'), qs, (s, total = qs.length) => { const y = LS.get('habits', {})[tag] || {}; return `<p><b>${s} / ${total}</b>. ${y.right >= 8 ? 'Retired. Nice work.' : `Run of right answers: ${y.right || 0} of 8.`}</p><div class="row"><button class="btn pri" data-act="again">Drill again</button><a class="btn" href="#focus">What to work on</a></div>`; }, () => go(),
    { onAnswer: (q, right) => { const h = LS.get('habits', {}); const y = h[tag] || (h[tag] = { n: 0, right: 0, ex: [] }); y.right = right ? (y.right || 0) + 1 : 0; LS.set('habits', h); bump('habit'); } });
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
// Each part is marked with the answer it gives away (data-tells), so a review can hide the half you weren't asked for.
// hide = 'meaning' | 'reading' blurs those parts and makes them unclickable. WaniKani's reading mnemonics retell the meaning, so they count as both.
function itemInfo(s, hide) {
  if (hide) {
    const t = document.createElement('template'); t.innerHTML = itemInfo(s);
    t.content.querySelectorAll(`[data-tells~="${hide}"]${hide === 'reading' ? ',.mn .reading,.mn .ja' : ''}`).forEach(el => { el.classList.add('veiled'); el.inert = true; });
    return t.innerHTML;
  }
  const d = s.data;
  const comps = (d.component_subject_ids || []).map(id => WK.subjects.get(id)).filter(Boolean);
  const audio = (d.pronunciation_audios || []).find(a => a.content_type === 'audio/mpeg');
  return `<div class="info card">
    <h3>Meaning</h3><p data-tells="meaning">${esc(d.meanings.map(m => m.meaning).join(', '))}</p>
    ${d.readings ? `<h3>Reading</h3><p class="jp" data-tells="reading" style="font-size:19px">${(() => { const multi = d.readings.length > 1 && d.readings.some(r => !r.accepted_answer || !r.primary);
      return d.readings.slice().sort((x, y) => (y.accepted_answer ? 2 : 0) + (y.primary ? 1 : 0) - (x.accepted_answer ? 2 : 0) - (x.primary ? 1 : 0)).map(r => multi && r.primary && r.accepted_answer ? `<span class="rd want">${esc(r.reading)}</span>` : `<span class="rd${r.accepted_answer ? '' : ' faint'}"${r.primary ? ' style="font-weight:700"' : ''}>${esc(r.reading)}</span>`).join('、 ')
        + (multi ? `<br><span class="small trx">${s.object === 'kanji' ? `Answer with the highlighted ${esc((d.readings.find(r => r.primary) || {}).type || '')} reading` : 'Answer with the highlighted reading'}${d.readings.filter(r => r.accepted_answer).length > 1 ? ' (the other accepted readings are also fine)' : ''}.${d.readings.some(r => !r.accepted_answer) ? ' Faded readings are not accepted in reviews.' : ''}</span>` : '')
        + (s.object === 'kanji' ? `<br><span class="small mute">${['onyomi', 'kunyomi', 'nanori'].map(t => { const rs = d.readings.filter(r => r.type === t); return rs.length ? t + ': ' + rs.map(r => esc(r.reading)).join('、') : ''; }).filter(Boolean).join(' · ')}</span>` : ''); })()}${audio && /^https:\/\//.test(audio.url) ? ` <button class="say" data-audio="${esc(audio.url)}" aria-label="Play recording">${icon.say}</button>` : ''}</p>` : ''}
    ${s.object !== 'kanji' && S.pitch !== false ? `<p class="paline" data-tells="reading">${(d.readings || [{ reading: '', primary: true }]).filter(r => r.primary).map(r => pa(d.characters, r.reading)).join(' ')}</p>` : ''}
    ${comps.length ? `<h3>Made of</h3><p data-tells="meaning">${comps.map(c => `<span class="pill">${esc(c.data.characters || '')} ${esc(c.data.meanings[0].meaning)}</span>`).join(' ')}</p>` : ''}
    <h3>Meaning mnemonic</h3><p class="mn" data-tells="meaning">${mnemonic(d.meaning_mnemonic)}</p>${d.meaning_hint ? `<p class="mn small mute" data-tells="meaning">${mnemonic(d.meaning_hint)}</p>` : ''}
    ${d.reading_mnemonic ? `<h3>Reading mnemonic</h3><p class="mn" data-tells="meaning reading">${mnemonic(d.reading_mnemonic)}</p>${d.reading_hint ? `<p class="mn small mute" data-tells="meaning reading">${mnemonic(d.reading_hint)}</p>` : ''}` : ''}
    ${(d.context_sentences || []).length ? `<h3>Example sentences</h3><ul class="ex">${d.context_sentences.slice(0, 3).map(c => `<li><button class="say" data-tells="reading" data-say="${esc(c.ja)}" aria-label="Listen">${icon.say}</button><div><div class="jp" style="font-size:18px;line-height:1.7">${esc(c.ja)}</div><div class="en" data-tells="meaning">${esc(c.en)}</div></div></li>`).join('')}</ul>` : ''}
  </div>`;
}
// WaniKani recordings: one at a time, so pressing play twice never overlaps. Resolves false if it couldn't play.
let wordAudio = null;
function playFile(url, btn) {
  if (wordAudio) wordAudio.pause();
  const a = wordAudio = new Audio(url), off = () => btn && btn.classList.remove('on');
  if (btn) btn.classList.add('on'); a.onended = a.onpause = a.onerror = off;
  try { TTS.applyVol(a); return a.play().then(() => true, e => { off(); return e.name === 'AbortError'; }); } catch { off(); return Promise.resolve(false); }
}
document.addEventListener('click', e => { const b = e.target.closest('[data-audio]'); if (b) playFile(b.dataset.audio, b); });
const mainReading = s => { const rs = s.data.readings || []; return (rs.find(r => r.primary) || rs[0] || {}).reading || (s.object === 'kana_vocabulary' ? s.data.characters : ''); };
// Play an item's reading: WaniKani's recording if there is one, otherwise the app's voice (kanji have no recordings).
async function playAudio(s, btn) {
  const rd = mainReading(s); if (!rd) return;
  const as = (s.data.pronunciation_audios || []).filter(a => a.content_type === 'audio/mpeg' && /^https:\/\//.test(a.url));
  const a = as.find(a => a.metadata && a.metadata.pronunciation === rd) || as[0];
  if (a && await playFile(a.url, btn)) return;
  if (wordAudio) wordAudio.pause();
  TTS.speak(rd, btn);
}

// ---------- keyboard shortcuts (Settings › Keyboard shortcuts) ----------
// Each action presses the first of its buttons that is on screen, so a key only works when its button does.
// [action, name, default key, buttons in order of preference]
const KEY_ACTIONS = [
  ['right', 'Mark as right', 'M', ['#mright', '#ovr', '#hwmark']],
  ['now', 'Retry now', 'R', ['#undo']],
  ['later', 'Retry later', 'L', ['#later']],
  ['next', 'Next', 'Space', ['#next', '#nx', '#hwnx', '#flip', '#good']],
  ['play', 'Play reading', 'P', ['#playrd', '#hear', '.why .say', '.q ~ .row .say', '.info [data-audio]']],
  ['info', 'Item info', 'I', ['#info']],
  ['all', 'Show all info', 'A', ['#infoall']],
  ['wrap', 'Wrap up', 'W', ['#wrap']],
  ['quit', 'Quit', 'Q', ['.sess #quit']],
  ['wrong', 'Flip cards: Wrong', '1', ['#again']],
  ['good', 'Flip cards: Right', '2', ['#good']],
  ['undo', 'Flip cards: Undo', 'Z', ['#undocard']],
  ['count', 'Hide or show the count', 'H', ['#hidecnt']]
];
const keyOf = id => { const v = (S.keys || {})[id]; return v == null ? KEY_ACTIONS.find(a => a[0] === id)[2] : v; }; // '' = no key
// A key press as text, e.g. "M", "Ctrl+M", "Space"; '' for a modifier on its own
function keyName(e) {
  let k = e.key;
  if (['Shift', 'Control', 'Alt', 'Meta', 'AltGraph', 'CapsLock', 'Dead'].includes(k)) return '';
  const c = /^(?:Key|Digit)(.)$/.exec(e.code || '');
  if (c && (e.altKey || k === 'Process' || k === 'Unidentified')) k = c[1]; // Alt on a Mac and Japanese input hide the real key
  if (k === ' ' || k === '\u3000' || (k === 'Process' && e.code === 'Space')) k = 'Space';
  if (k === 'Process' || k === 'Unidentified') return '';
  const letter = k.length === 1 && k.toUpperCase() !== k.toLowerCase();
  if (k.length === 1) k = k.toUpperCase();
  return (e.ctrlKey ? 'Ctrl+' : '') + (e.metaKey ? 'Cmd+' : '') + (e.altKey ? 'Alt+' : '') + (e.shiftKey && (letter || k.length > 1) ? 'Shift+' : '') + k;
}
function keyButton(id) { for (const q of KEY_ACTIONS.find(a => a[0] === id)[3]) { const b = main.querySelector(q); if (b && !b.disabled && b.offsetParent) return b; } return null; }
// show each key on its button (hidden on touch screens by the stylesheet)
function keyHints(root = main) {
  for (const [id, , , sel] of KEY_ACTIONS) for (const q of sel) if (q[0] === '#' || id === 'quit') root.querySelectorAll(q).forEach(b => {
    if (keyOf(id) && !b.querySelector('kbd')) b.insertAdjacentHTML('beforeend', `<kbd aria-hidden="true">${esc(keyOf(id))}</kbd>`); });
}
document.addEventListener('keydown', e => {
  if (e.defaultPrevented || e.repeat) return;
  const k = keyName(e); if (!k) return;
  const el = document.activeElement;
  // while an answer is being typed, plain keys belong to the answer; Ctrl/Alt combinations and F keys still work
  if (el && el.matches('input,textarea,select,[contenteditable]') && !el.readOnly && !/^(Ctrl|Cmd|Alt)\+|^(Shift\+)?F\d+$/.test(k)) return;
  // flip cards have no answer box to take Enter, so it shows the answer, then means Right
  if (k === 'Enter' && !(el && el.matches('a,button,summary,input,select,textarea'))) {
    const c = main.querySelector('#flip,#good'); if (c) { e.preventDefault(); c.click(); } return;
  }
  const act = KEY_ACTIONS.find(a => keyOf(a[0]) === k); if (!act) return;
  const b = keyButton(act[0]); if (!b) return;
  // Space on a button reached with Tab presses that button
  if (k === 'Space' && el && el !== b && el.matches('button:focus-visible,summary:focus-visible')) return;
  e.preventDefault(); b.click();
});

// ----- hide how many reviews are left (S.hideCount): one switch for WaniKani, grammar and handwriting reviews -----
// Anything marked .cnt disappears while it's on (body.nocnt); .cnt-off only shows then.
const countBtn = () => `<button class="btn quiet" id="hidecnt" type="button" aria-label="${S.hideCount ? 'Show count' : 'Hide count'}">${S.hideCount ? 'Show count' : 'Hide'}</button>`;
const countView = () => {
  document.body.classList.toggle('nocnt', !!S.hideCount);
  const b = $('#hidecnt'); if (!b) return;
  const hint = b.querySelector('kbd');
  b.textContent = S.hideCount ? 'Show count' : 'Hide'; b.setAttribute('aria-label', S.hideCount ? 'Show count' : 'Hide count');
  if (hint) b.append(hint);
};
countView();
document.addEventListener('mousedown', e => { if (e.target.closest('#hidecnt')) e.preventDefault(); }); // the answer box keeps the focus
document.addEventListener('click', e => {
  if (!e.target.closest('#hidecnt')) return;
  S.hideCount = !S.hideCount; saveS(); countView();
});

// Shared quiz engine for reviews, lesson quizzes and extra study.
// Settings › WaniKani answers (S.wkAns): 'type' the answer, or 'flip' the card and say yourself if you were right.
// WaniKani's SRS rule: right moves up one stage; wrong drops by ceil(misses / 2), twice as far from Guru and above.
const STG = ['Lesson', 'Apprentice 1', 'Apprentice 2', 'Apprentice 3', 'Apprentice 4', 'Guru 1', 'Guru 2', 'Master', 'Enlightened', 'Burned'];
const srsNext = (stage, wrong) => !wrong ? Math.min(9, stage + 1) : Math.max(1, stage - Math.ceil(wrong / 2) * (stage >= 5 ? 2 : 1));

// ----- a session you leave without Quit is kept, so you can go back to exactly where you were -----
// LS 'srs.sessions': title -> { hash, at, ids still to do, done ids, counts, the card on screen }. This device only, for a day.
const SESS_KEEP = 24 * 3600000;
const sessPut = (title, x) => { const all = LS.get('srs.sessions', {}); if (x) all[title] = { ...x, at: Date.now() }; else delete all[title]; LS.set('srs.sessions', all); };
// the items of a saved session that can still be done (some may have been done on WaniKani or another device since)
function sessItems(title, x) {
  const open = title === 'Reviews' ? WK.reviewQueue() : title === 'Lesson quiz' ? WK.lessonQueue() : [...WK.assignments.values()].filter(a => WK.visible(a)).map(a => ({ a, s: WK.subjects.get(a.data.subject_id) }));
  const by = new Map(open.map(o => [o.a.id, o]));
  return x.ids.map(id => by.get(id)).filter(Boolean);
}
// The saved session with this title, or null
function sessGet(title) {
  const x = LS.get('srs.sessions', {})[title];
  if (!x || !WK.ready) return null;
  if (Date.now() - x.at < SESS_KEEP && sessItems(title, x).length) return x;
  sessPut(title, null); return null;
}
// The strip above the tabs: the next task after finishing one, else the way back to the session left last
let barView = 'home';
function backBar(view = barView, noNext = false) {
  barView = view;
  const old = document.querySelector('.backbar'); if (old) old.remove();
  const nb = noNext ? null : nextBar(view);
  if (nb) { document.body.classList.add('has-back'); document.querySelector('.app').append(nb); return; }
  let best = null;
  if (!['review', 'lessons', 'extra'].includes(view)) for (const title of Object.keys(LS.get('srs.sessions', {}))) { const x = sessGet(title); if (x && !x.hidden && (!best || x.at > best.x.at)) best = { title, x }; }
  document.body.classList.toggle('has-back', !!best);
  if (!best) return;
  const { title, x } = best, b = document.createElement('div');
  b.className = 'backbar'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Unfinished session');
  b.innerHTML = `<p><b>${title === 'Lesson quiz' ? 'Lessons' : title}</b> <span>${sessItems(title, x).length} left</span></p><a class="btn pri" href="${x.hash}">Continue</a><button class="btn quiet" type="button" aria-label="Hide">×</button>`;
  b.querySelector('button').onclick = () => { const all = LS.get('srs.sessions', {}); for (const k in all) all[k].hidden = true; LS.set('srs.sessions', all); backBar(view); };
  document.querySelector('.app').append(b);
}

function srsSession({ title, items, onItemDone, endText, hash, saved }) {
  const doneBefore = saved ? saved.done || [] : [];
  // an item just finished may still be on its way to WaniKani, so it must not come round again
  if (doneBefore.length) items = items.filter(x => !doneBefore.includes(x.a.id));
  const moves = title === 'Reviews'; // only real reviews change the SRS level
  const updSrs = it => {
    const el = $('#srsl'); if (!el) return;
    const cur = it.a.data.srs_stage, wrong = it.wm + it.wr, nx = srsNext(cur, wrong), left = it.needM ? 'meaning' : it.needR ? 'reading' : '';
    if (!moves) { el.innerHTML = `<span class="pill">${STG[cur]}</span>`; return; }
    el.className = 'srsl ' + (nx > cur ? 'up' : nx < cur ? 'down' : '');
    el.innerHTML = `<span class="pill">${STG[cur]}</span> ${nx > cur ? '↑' : nx < cur ? '↓' : '→'} <span class="pill">${STG[nx]}</span>${left ? ` <span class="small mute">${wrong ? 'once' : 'if'} the ${left} is right${wrong ? '' : ' too'}</span>` : ''}`;
  };
  // half-answered items (meaning done, reading not yet, and misses) are remembered if you leave and come back
  const pkey = 'srs.partial.' + title, partial = LS.get(pkey, {});
  const savePartial = () => { const o = {}; for (const x of qItems) { const v = undoable && undoable.held && undoable.it === x ? undoable.before : x; if (x.seen && (v.needM || v.needR)) o[x.a.id] = { needM: v.needM, needR: v.needR, wm: v.wm, wr: v.wr }; } LS.set(pkey, o); };
  const qItems = items.map(({ a, s }) => ({ a, s, needM: true, needR: hasReading(s), wm: 0, wr: 0, ...(partial[a.id] ? { ...partial[a.id], seen: true } : {}) }));
  const total = saved && saved.wrapUp ? saved.total : qItems.length + (saved ? saved.finished : 0);
  let finished = 0, correctQ = 0, askedQ = 0, active = [], waiting = S.order === 'level' ? qItems.slice().sort((x, y) => x.s.data.level - y.s.data.level) : shuffle(qItems);
  waiting.sort((x, y) => (y.seen ? 1 : 0) - (x.seen ? 1 : 0)); // finish half-answered items first
  let cur = null, state = 'ask', last = null, wrapUp = false, missed = null, quit = false; // missed: the wrong answer on screen
  if (saved) {
    ({ finished, correctQ, askedQ, wrapUp } = saved);
    const ids = new Set(saved.ids), on = new Set(saved.active);
    active = qItems.filter(x => on.has(x.a.id));
    // the rest in the order they were in, then anything that came due meanwhile; a wrapped-up session takes no more
    const place = new Map(saved.ids.map((id, i) => [id, i]));
    waiting = wrapUp ? [] : waiting.filter(x => !on.has(x.a.id));
    if (S.order !== 'level') waiting.sort((x, y) => (ids.has(y.a.id) - ids.has(x.a.id)) || (ids.has(x.a.id) ? place.get(x.a.id) - place.get(y.a.id) : 0));
  }
  const saveSess = () => {
    if (quit || !cur) { sessPut(title, null); return; }
    const inp = $('#ans'), asking = missed != null || state === 'ask' || (state === 'shown' && !!$('#fans'));
    sessPut(title, { hash, ids: [...active, ...waiting].map(x => x.a.id), active: active.map(x => x.a.id), done: [...doneBefore, ...qItems.filter(x => !x.needM && !x.needR).map(x => x.a.id)],
      total, finished, correctQ, askedQ, wrapUp,
      cur: asking ? { id: cur.it.a.id, kind: cur.kind, text: missed != null ? missed : state === 'ask' && inp ? inp.value : '', missed: missed != null } : null });
  };
  // Flip cards can undo the last Wrong or Right. WaniKani can't take a review back, so an item that grade finished
  // is held here and only sent at the next grade, a few seconds into the end screen, or when you leave.
  let undoable = null, regrading = false, endTimer = 0;
  const release = () => {
    clearTimeout(endTimer);
    if (!undoable || !undoable.held) return null;
    const { it } = undoable; undoable = null; savePartial();
    const b = $('#undocard'); if (b) b.remove();
    return Promise.resolve(onItemDone(it)).catch(e => toast(e.message));
  };
  const onHide = () => { if (document.visibilityState === 'hidden') onLeave(); };
  const onLeave = () => { const sent = release(); saveSess(); return sent; };
  document.addEventListener('visibilitychange', onHide); addEventListener('pagehide', onLeave);
  cleanup = () => {
    document.removeEventListener('visibilitychange', onHide); removeEventListener('pagehide', onLeave);
    const sent = onLeave(); // the page you leave to counts what's left, so draw it again once that review is in
    if (sent) sent.then(() => { if (/^#?(home|today)?$/.test(location.hash)) go(); });
  };
  const undoBtn = () => undoable ? '<button class="btn" id="undocard" type="button">Undo</button>' : '';
  const bindUndo = () => { const b = $('#undocard'); if (b) b.onclick = undo; };
  const undo = () => {
    clearTimeout(endTimer);
    const { it, kind, before, held } = undoable; undoable = null; regrading = true;
    ({ askedQ, correctQ, last } = before);
    for (const k of ['needM', 'needR', 'wm', 'wr']) it[k] = before[k];
    if (held) { finished--; active.push(it); }
    savePartial(); render({ it, kind }); flipCard();
  };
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
  const render = card => {
    cur = card || pick(); missed = null;
    if (!cur) {
      saveSess();
      main.innerHTML = `<div class="sess empty"><div class="stamp">済</div><h1>${esc(endText)}</h1>${wrapUp && finished < total ? `<p class="mute cnt">Wrapped up. ${total - finished === 1 ? 'The other item is' : 'The other ' + (total - finished) + ' are'} still waiting for next time.</p>` : ''}<p>${finished} ${finished === 1 ? 'item' : 'items'}, ${askedQ ? Math.round(correctQ / askedQ * 100) : 100}% of answers correct.</p><a class="btn${nextTask() ? '' : ' pri'}" href="#home">Back to dashboard</a>${undoBtn()}${nextPlanHtml()}</div>`;
      bindUndo(); keyHints();
      if (undoable && undoable.held) endTimer = setTimeout(() => { const end = main.firstChild; release().then(() => { if (main.firstChild === end) render(); }); }, 8000);
      return;
    }
    const { it, kind } = cur, s = it.s;
    state = 'ask';
    const flip = S.wkAns === 'flip';
    saveSess();
    main.innerHTML = `<div class="sess">
      <div class="row small sesstop"><a href="#home" id="quit">Quit</a><span class="sp"></span><span class="cnt">${finished} / ${total} done · ${askedQ ? Math.round(correctQ / askedQ * 100) : 100}%</span>${countBtn()}<span class="sp cnt"></span><button class="btn" id="wrap" style="min-height:34px" ${wrapUp ? 'aria-pressed="true"' : ''}>${wrapUp ? 'Wrapping up' : 'Wrap up'}</button></div>
      <div class="prog cnt" style="margin-top:8px"><i style="width:${finished / total * 100}%"></i></div>
      <div id="wrapnote" class="cnt">${wrapNote()}</div>
      <div class="srsl" id="srsl"><span class="pill">${STG[it.a.data.srs_stage] || ''}</span></div>
      <div class="item ${s.object}">${charsHtml(s)}</div>
      <div class="ask ${kind}">${typeName(s.object)} ${kind === 'meaning' ? 'meaning' : 'reading'}</div>
      ${flip ? flipFront : `<form id="f" class="ansrow" autocomplete="off"><input class="ans${kind === 'reading' ? ' jpin' : ''}" id="ans" inputmode="text" enterkeyhint="go" placeholder="${kind === 'reading' ? '答え' : 'Your answer'}" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Answer"><button class="btn pri go" id="go" aria-label="Submit"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>`}
      <div class="row" style="margin-top:10px" id="after"></div><div id="more"></div></div>`;
    $('#quit').onclick = () => { quit = true; };
    const inp = $('#ans');
    if (kind === 'reading' && inp) inp.oninput = () => kanaInput(inp);
    // Wrap up: stop pulling in new items and drop the ones not answered yet; finish only the started ones.
    // The item on screen and any item with one half already answered stay; everything else waits for next time.
    $('#wrap').onclick = () => {
      if (wrapUp) return;
      wrapUp = true; waiting = []; active = active.filter(x => x.seen || x === cur.it);
      $('#wrap').textContent = 'Wrapping up'; keyHints(); $('#wrap').setAttribute('aria-pressed', 'true'); refreshWrap(); saveSess();
    };
    if (flip) { $('#flip').onclick = flipCard; $('#after').innerHTML = undoBtn(); bindUndo(); keyHints(); return; }
    $('#f').onsubmit = e => { e.preventDefault(); state === 'ask' ? submit() : render(); };
    inp.focus();
  };
  // an item leaves the session once every half of it is right
  const complete = it => { savePartial(); if (!it.needM && !it.needR && active.includes(it)) { active = active.filter(x => x !== it); finished++; refreshWrap(); Promise.resolve(onItemDone(it)).catch(e => toast(e.message)); } };
  // Item info opens and closes with the same button. The half that wasn't asked stays blurred until "Show all info".
  const infoButton = (s, hide, refocus, open = false) => {
    const show = () => {
      $('#more').innerHTML = !open ? '' : (hide ? '<div class="row" style="margin-top:12px"><button class="btn" id="infoall" type="button">Show all info</button></div>' : '') + itemInfo(s, hide);
      $('#info').textContent = open ? 'Hide info' : 'Item info'; $('#info').setAttribute('aria-expanded', open);
      if ($('#infoall')) $('#infoall').onclick = () => { hide = ''; show(); refocus(); };
      keyHints();
    };
    $('#info').onclick = () => { open = !open; show(); refocus(); };
    show();
  };
  const otherHalf = (s, kind) => hasReading(s) ? (kind === 'meaning' ? 'reading' : 'meaning') : '';
  // ----- flip cards: show the answer, then Wrong or Right -----
  const flipFront = `<div class="flipans" id="fans" tabindex="-1" aria-live="polite"></div><div class="fliprow" id="frow"><button class="btn pri" id="flip" type="button">Show answer</button></div>`;
  const flipCard = () => {
    const { it, kind } = cur, d = it.s.data, at = Date.now();
    state = 'shown';
    const all = kind === 'meaning' ? d.meanings.map(m => ({ t: m.meaning, p: m.primary, ok: m.accepted_answer !== false })) : d.readings.map(r => ({ t: r.reading, p: r.primary, ok: r.accepted_answer }));
    const ok = all.filter(x => x.ok), main1 = ok.find(x => x.p) || ok[0] || all[0], rest = ok.filter(x => x !== main1);
    const lang = kind === 'reading' ? ' lang="ja" class="jp"' : '';
    $('#fans').innerHTML = `<b${lang}>${esc(main1.t)}</b>${rest.length ? `<span${lang}>${esc(rest.map(x => x.t).join(kind === 'reading' ? '、' : ', '))}</span>` : ''}`;
    $('#frow').innerHTML = `<button class="btn no" id="again" type="button">Wrong</button><button class="btn yes" id="good" type="button">Right</button>`;
    $('#after').innerHTML = `${undoBtn()}${mainReading(it.s) ? `<button class="btn" id="playrd" type="button">${icon.say} Play reading</button>` : ''}<button class="btn" id="info" type="button">Item info</button>`;
    bindUndo();
    if (kind === 'reading' && S.autoplay && it.s.object === 'vocabulary') playAudio(it.s);
    const refocus = () => $('#fans').focus({ preventScroll: true });
    infoButton(it.s, otherHalf(it.s, kind), refocus);
    if ($('#playrd')) $('#playrd').onclick = e => { playAudio(it.s, e.currentTarget); refocus(); };
    const grade = right => {
      if (state !== 'shown' || Date.now() - at < 250) return; // a double tap on Show answer must not also grade the card
      release();
      const before = { needM: it.needM, needR: it.needR, wm: it.wm, wr: it.wr, askedQ, correctQ, last };
      state = 'graded'; askedQ++; markStudied(); if (!regrading) pace('wk'); regrading = false; it.seen = true; last = { it, kind, ok: right };
      if (right) { correctQ++; if (kind === 'meaning') it.needM = false; else it.needR = false; }
      else if (kind === 'meaning') it.wm++; else it.wr++;
      undoable = { it, kind, before, held: !it.needM && !it.needR };
      if (undoable.held) { active = active.filter(x => x !== it); finished++; }
      savePartial(); render();
    };
    $('#again').onclick = () => grade(false); $('#good').onclick = () => grade(true);
    keyHints(); refocus();
  };
  const submit = again => { // again: the wrong answer you left on screen, shown once more
    const inp = $('#ans'), { it, kind } = cur;
    if (kind === 'reading') inp.value = Kana.toKana(inp.value, true);
    const r = WK.check(it.s, kind, inp.value);
    if (r.empty || r.invalid || r.other || r.retry) { inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake'); if (r.retry) toast(r.retry); if (r.other) toast(`That's a valid reading, but we want the other one.`); if (r.invalid) toast('Readings can only have kana and ー. Fix it and try again.'); return; }
    state = 'shown'; inp.readOnly = true; askedQ++; if (!again) { markStudied(); pace('wk'); } it.seen = true; $('#go').setAttribute('aria-label', 'Next');
    last = { it, kind, ok: r.ok };
    savePartial();
    const markRight = () => {
      correctQ++;
      if (kind === 'meaning') it.needM = false; else { it.needR = false; if (S.autoplay && it.s.object === 'vocabulary') playAudio(it.s); }
    };
    if (r.ok) {
      inp.classList.add('ok'); markRight();
      if (r.close) toast('Typo accepted. The spelling is: ' + it.s.data.meanings[0].meaning);
    } else { inp.classList.add('bad'); missed = inp.value; if (kind === 'meaning') it.wm++; else it.wr++; }
    $('#after').innerHTML = `${r.ok ? '' : '<button class="btn" id="mright" type="button">Mark as right</button><button class="btn" id="undo" type="button">Retry now</button><button class="btn" id="later" type="button">Retry later</button>'}${mainReading(it.s) ? `<button class="btn" id="playrd" type="button">${icon.say} Play reading</button>` : ''}<button class="btn" id="info" type="button">Item info</button><span class="sp"></span><button class="btn pri" id="next" type="button">Next</button>`;
    updSrs(it);
    $('#next').onclick = () => render();
    // focus goes back to the answer box, so Enter still means Next
    const refocus = () => inp.focus({ preventScroll: true });
    // after a right answer the other half stays blurred; after a wrong one everything is open
    infoButton(it.s, r.ok ? otherHalf(it.s, kind) : '', refocus, !r.ok);
    if ($('#playrd')) $('#playrd').onclick = e => { playAudio(it.s, e.currentTarget); refocus(); };
    if (!r.ok) {
      const unwrong = () => { missed = null; if (kind === 'meaning') it.wm--; else it.wr--; };
      // Mark as right: count it as correct, like an override
      $('#mright').onclick = () => { unwrong(); markRight(); inp.classList.replace('bad', 'ok'); ['mright', 'undo', 'later'].forEach(id => $('#' + id).remove()); complete(it); updSrs(it); refocus(); };
      // Retry now: forget this answer and type again
      $('#undo').onclick = () => { unwrong(); $('#srsl').className = 'srsl'; $('#srsl').innerHTML = `<span class="pill">${STG[it.a.data.srs_stage]}</span>`; askedQ--; state = 'ask'; inp.readOnly = false; inp.classList.remove('bad'); inp.value = ''; $('#after').innerHTML = ''; $('#more').innerHTML = ''; $('#go').setAttribute('aria-label', 'Submit'); inp.focus(); };
      // Retry later: forget this answer; the question comes back later in the session
      $('#later').onclick = () => { unwrong(); askedQ--; render(); };
    }
    keyHints();
    complete(it); saveSess();
  };
  // back to the card you left, with what you had typed; a wrong answer can still be marked right or retried
  const c = saved && saved.cur, at = c && active.find(x => x.a.id === c.id && (c.kind === 'meaning' ? x.needM : x.needR));
  const redo = at && c.missed && S.wkAns !== 'flip';
  if (redo) { if (c.kind === 'meaning') at.wm--; else at.wr--; askedQ--; } // submit() counts it again
  render(at ? { it: at, kind: c.kind } : null);
  const box = at && $('#ans');
  if (box && c.text) { box.value = c.text; if (redo) submit(true); }
}

const sending = new Set(); // reviews on their way to WaniKani: still in the queue, but not to be asked again
routes.review = () => {
  if (!WK.ready) { main.innerHTML = `<div class="card empty">Connect WaniKani in <a href="#settings">Settings</a> first.</div>`; return; }
  const items = WK.reviewQueue().filter(x => !sending.has(x.a.id));
  if (!items.length) { main.innerHTML = `<div class="empty"><div class="stamp">済</div><h1>No reviews right now</h1><a class="btn pri" href="#home">Dashboard</a></div>`; return; }
  srsSession({ title: 'Reviews', hash: '#review', saved: sessGet('Reviews'), items, endText: 'Reviews done', onItemDone: it => { sending.add(it.a.id); return WK.submitReview(it.a.id, it.wm, it.wr).finally(() => sending.delete(it.a.id)); } });
};

routes.extra = arg => {
  if (!WK.ready) { main.innerHTML = `<div class="card empty">Connect WaniKani in <a href="#settings">Settings</a> first.</div>`; return; }
  const leech = items => srsSession({ title: 'Leech drill', hash: '#extra-leeches', saved: sessGet('Leech drill'), items, endText: 'Leech drill done', onItemDone: () => bump('leech') });
  const extra = items => srsSession({ title: 'Extra study', hash: '#extra', saved: sessGet('Extra study'), items, endText: 'Extra study done', onItemDone: () => {} });
  const left = sessGet(arg === 'leeches' ? 'Leech drill' : 'Extra study');
  if (left) { (arg === 'leeches' ? leech : extra)(sessItems(arg === 'leeches' ? 'Leech drill' : 'Extra study', left)); return; }
  if (arg === 'leeches') {
    const le = WK.leeches(20).map(x => ({ a: x.a, s: x.s }));
    if (!le.length) { main.innerHTML = `<div class="card empty">No leeches right now. Nice.</div>`; return; }
    main.innerHTML = `<div class="sess"><h1>Leech drill</h1><p class="mute">The ${le.length} WaniKani items you miss most. Nothing is sent to WaniKani, so your SRS schedule is untouched.</p><button class="btn pri" id="go">Start</button></div>`;
    $('#go').onclick = () => leech(le);
    return;
  }
  const recent = [...WK.assignments.values()].filter(a => a.data.srs_stage >= 1 && a.data.srs_stage <= 4 && WK.visible(a)).map(a => ({ a, s: WK.subjects.get(a.data.subject_id) }));
  if (!recent.length) { main.innerHTML = `<div class="card empty">No apprentice items to practice yet.</div>`; return; }
  main.innerHTML = `<div class="sess"><h1>Extra study</h1><p class="mute">Practice up to 20 of your Apprentice items. Nothing is sent to WaniKani, so your SRS schedule is untouched.</p><button class="btn pri" id="go">Start</button></div>`;
  $('#go').onclick = () => extra(sample(recent, 20));
};

routes.lessons = () => {
  if (!WK.ready) { main.innerHTML = `<div class="card empty">Connect WaniKani in <a href="#settings">Settings</a> first.</div>`; return; }
  const pick = JSON.parse(sessionStorage.getItem('lessonPick') || 'null'); sessionStorage.removeItem('lessonPick');
  if (pick) sessPut('Lesson quiz', null);
  const left = sessGet('Lesson quiz');
  const batch = left ? sessItems('Lesson quiz', left) : pick ? WK.lessonQueue().filter(x => pick.includes(x.s.id)) : WK.lessonQueue().slice(0, +S.batch);
  if (!batch.length) { main.innerHTML = `<div class="empty"><div class="stamp">済</div><h1>No lessons available</h1><a class="btn pri" href="#home">Dashboard</a></div>`; return; }
  let i = left && left.cards ? Math.min(left.i, batch.length - 1) : 0;
  const show = () => {
    const { s } = batch[i];
    sessPut('Lesson quiz', { hash: '#lessons', cards: true, i, ids: batch.map(x => x.a.id) });
    main.innerHTML = `<div class="sess"><div class="row small"><a href="#home" id="quit">Quit</a>${i ? '' : ' · <a href="#lessons-pick">Pick lessons instead</a>'}<span class="sp"></span><span>${i + 1} / ${batch.length}</span></div>
      <div class="item ${s.object}">${charsHtml(s)}<div style="font-size:20px">${esc(s.data.meanings[0].meaning)}</div></div>
      ${itemInfo(s)}
      <div class="row" style="margin-top:14px"><button class="btn" id="prev" ${i ? '' : 'disabled'}>Back</button><span class="sp"></span><button class="btn pri" id="nxt">${i < batch.length - 1 ? 'Next' : 'Start quiz'}</button></div></div>`;
    if (S.autoplay && s.object === 'vocabulary') playAudio(s);
    $('#quit').onclick = () => sessPut('Lesson quiz', null);
    $('#prev').onclick = () => { i--; show(); };
    $('#nxt').onclick = () => { if (i < batch.length - 1) { i++; show(); } else quiz(); };
  };
  const quiz = saved => srsSession({ title: 'Lesson quiz', hash: '#lessons', saved, items: batch, endText: 'Lessons learned', onItemDone: it => WK.startAssignment(it.a.id) });
  if (left && !left.cards) quiz(left); else show();
};

// ---------- display settings (theme, mode, fonts, language, text size, contrast, motion: js/prefs.js) ----------
const D = PREFS.D;
const DGROUPS = [['theme', 'Mode', [['', 'Auto'], ['light', 'Light'], ['dark', 'Dark']]], ['text', 'Text size', [['', 'Standard'], ['1', 'Large'], ['2', 'Larger']]], ['contrast', 'Contrast', [['', 'Standard'], ['high', 'High']]], ['motion', 'Motion', [['', 'Auto'], ['reduce', 'Reduce']]]];
const JA = document.documentElement.lang === 'ja';
const seg = (k, n, opts) => `<div class="field" style="margin:6px 0"><span style="font-weight:600;font-size:14px">${n}</span><div class="seg" role="group" aria-label="${n}">${opts.map(([v, t]) => `<button data-d="${k}" data-v="${v}" aria-pressed="${(D[k] || '') === v}">${t}</button>`).join('')}</div></div>`;

// a sync link from another device: open Settings ready to join
routes.link = code => {
  const { pass } = Sync.parse(code);
  if (!pass) { sessionStorage.setItem('joinCode', code); location.replace('#settings'); return; }
  // full link with the passphrase: one tap to join
  main.innerHTML = `<div class="card empty"><h1>Sync this device</h1><p class="mute">This link comes from your other device. Join, and your lessons, progress, settings and keys come over here and stay in step from now on.</p>
    ${Sync.on() ? '<p class="small warnline">This device already syncs. Joining switches it to the sync in this link.</p>' : ''}<div class="row" style="justify-content:center"><button class="btn pri" id="lj">Join</button><a class="btn" href="#home">Not now</a></div><p class="small" id="ljs"></p></div>`;
  $('#lj').onclick = async e => { const b = e.currentTarget; b.disabled = true; $('#ljs').textContent = 'Joining…'; try { await Sync.join(code); history.replaceState(null, '', location.pathname + '#home'); toast('This device is now synced.'); location.reload(); } catch (err) { b.disabled = false; $('#ljs').textContent = err.message; } };
};
// QR code for the sync link (js/vendor/qrcode.js, loaded only when needed)
function loadQR() { return window.qrcode ? Promise.resolve() : new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'js/vendor/qrcode.js'; sc.onload = res; sc.onerror = rej; document.head.appendChild(sc); }); }
// ---------- settings ----------
routes.settings = () => {
  const voices = TTS.voices;
  const hasKey = !!LS.get('ai.key', '');
  main.innerHTML = `<h1>Settings</h1>
    <div class="card" id="synccard"><h3>Sync across devices</h3>
      ${Sync.on() ? `<p class="small mute" style="margin:0 0 8px">Progress from all your devices is combined, card by card and lesson by lesson.</p><p class="small mute" style="margin:0 0 8px">Your lessons, quiz progress, settings and keys sync between your devices automatically. They're encrypted with your passphrase on this device before they're stored${/^c-/.test(Sync.code()) ? ' on the app\'s sync server' : ' in a private GitHub Gist'}, so nobody else can read them.</p>
        <details class="field"><summary>Add another device</summary>
          <p class="small mute" style="margin:8px 0">Scan this with your phone's camera, or send yourself the link and open it on the other device. One tap there and it's synced, keys included.</p>
          <div class="row" style="align-items:flex-start;gap:16px"><div id="syncqr" class="qr" aria-label="QR code for the sync link"></div>
          <div class="sp"><div class="row"><input class="tok sp" id="synclink" readonly value="${esc(Sync.link())}"><button class="btn" id="synccopy" type="button">Copy</button>${navigator.share ? '<button class="btn" id="syncshare" type="button">Share</button>' : ''}</div>
          <p class="small faint">Keep this link to yourself: anyone who has it can see and change your progress and keys.</p>
          <p class="small faint">Passphrase, in case you ever need it: <code>${esc(Sync.pass())}</code></p></div></div></details>
        <div class="row"><span class="small faint sp" id="syncstat">${esc(Sync.status() || (LS.get('sync.last', 0) ? 'Last synced ' + new Date(LS.get('sync.last', 0)).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : ''))}</span><button class="btn" id="syncnow" type="button">Sync now</button><button class="btn quiet" id="syncoff" type="button">Stop on this device</button></div>`
      : `<p class="small mute" style="margin:0 0 10px">Set this up once and your lessons, quiz progress, settings and keys follow you to every device. Everything is encrypted with your passphrase before it leaves this device and kept in a private GitHub Gist in your account.</p>
        ${Sync.hasServer() ? `<div class="row" style="margin-bottom:10px"><button class="btn pri" id="syncsimple" type="button">Turn on sync</button><span class="small mute sp">No account needed. Then add your other devices with one tap.</span></div>` : ''}
        <details ${sessionStorage.getItem('joinCode') || Sync.hasServer() ? '' : 'open'}><summary>${Sync.hasServer() ? 'Or keep it in your own GitHub account' : 'First device: set up sync'}</summary>
          <ol class="small mute steps" style="margin:8px 0;padding-left:20px"><li>Sign in to (or sign up for) a free <a href="https://github.com/signup" target="_blank" rel="noopener">GitHub</a> account.</li><li>Open <a href="https://github.com/settings/tokens/new?scopes=gist&description=Japanese%20Study%20Hub%20sync" target="_blank" rel="noopener">this page</a>. Everything is filled in already: set Expiration to "No expiration", scroll down, and press Generate token.</li><li>Copy the token it shows (it starts with ghp_), paste it below, and press Turn on sync.</li></ol>
          <form id="syncnew" class="grid"><input class="tok" id="sgt" type="password" placeholder="GitHub token (ghp_…)" autocomplete="off" spellcheck="false"><details><summary class="small">Choose my own passphrase (optional)</summary><input class="tok" id="sgp" type="password" placeholder="Passphrase (8+ characters). Leave blank and one is made for you." autocomplete="new-password" style="margin-top:6px;width:100%"></details><button class="btn pri">Turn on sync</button></form>
          <p class="small faint">Then use "Add another device" here to bring your phone or other computer along with one tap.</p></details>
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
    <div class="card set"><h3>Claude (optional)</h3>
      <p class="small mute">${JA ? 'アプリのすべての機能はClaudeなしで動きます。作文の答えは内蔵のチェッカーが確認します（かな・漢字、丁寧体・普通体、語順、小さな打ち間違いもOK）。Claude APIキーは会話練習にだけ必要です。キーがあれば、内蔵チェッカーが不正解にした答えをClaudeがもう一度確認し、例文を新しく書くこともできます。キーは<a href="https://platform.claude.com/settings/keys" target="_blank" rel="noopener">Claude Console</a>で取得できます。' : 'Everything in the app works without Claude. Written answers are checked on your device: kana or kanji, polite or plain style, a different word order and small typos are all fine. A Claude API key is only needed for the Conversation partner. With one, Claude also takes a second look at answers the built-in checker marks wrong, and can write extra example sentences. Get a key from the <a href="https://platform.claude.com/settings/keys" target="_blank" rel="noopener">Claude Console</a>.'}</p>
      ${hasKey ? `<div class="row"><span class="sp">${keyKind(LS.get('ai.key', '')) === 'ok' ? 'Key saved on this device.' + (keyExpiry() ? ` It expires around <b>${keyExpiry().toLocaleDateString([], { month: 'short', day: 'numeric' })}</b>; make a new one at <a href="https://platform.claude.com/settings/keys" target="_blank" rel="noopener">platform.claude.com/settings/keys</a> before then and paste it here.` : '') + (LS.get('ai.ws', '') ? ` Workspace ${esc(LS.get('ai.ws', ''))}.` : '') : '<b>' + keyProblem(LS.get('ai.key', '')) + '</b> Remove it and paste a new one.'}</span><button class="btn" id="aidel">Remove key</button></div>` : `<form id="aik" class="row"><input id="aikv" class="tok sp" type="password" placeholder="sk-ant-…" autocomplete="off" spellcheck="false" aria-label="Claude API key"><button class="btn pri">Save</button></form>`}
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
      <div class="field"><label for="vl">Volume: <span id="vlv"></span></label><input type="range" id="vl" min="0" max="1" step="0.05"><span class="small faint">For every voice in the app: sentences, stories, WaniKani audio and the device voice. Your device's own volume still applies on top.</span></div>
      <label class="check"><input type="checkbox" id="pch"> Show pitch accent on vocabulary</label>
      <button class="btn" id="test">${icon.say} Test: 今日はいい天気ですね。</button></div>
    <div class="card set"><h3>Speaking</h3>
      <label class="check"><input type="checkbox" id="spq"> Speaking questions in lesson quizzes</label>
      <p class="small faint" style="margin:6px 0 0">${Speech.local() ? 'Your speech is checked by the built-in speech checker, on this device (nothing is sent anywhere).' : Speech.SR ? 'This browser can check your pronunciation with speech recognition (sent to your browser\'s speech service).' : 'This browser can\'t check speech automatically, so you record yourself and compare with the natural voice.'} In a quiz you can also tap "Can't talk right now" to skip them once.</p></div>
    <div class="card set"><h3>Lessons and reviews</h3>
      <div class="field"><label for="dg">Daily goal</label>${dgoalSelect('dg')}<span class="small faint">Finish today's plan, or study for a set number of minutes. Goal days show on your streak calendar.</span></div>
      <div class="field"><label for="lpd">New grammar lessons a day</label>${lpdSelect('lpd')}<span class="small faint">How many new grammar lessons Today's plan gives you. Auto is 1 a day, or none on Light.</span></div>
      <div class="field"><label for="wkpd">New WaniKani items a day</label>${wkpdSelect('wkpd')}<span class="small faint">How many new WaniKani items Today's plan gives you. Auto matches your lesson batch size.</span></div>
      <div class="field"><label for="mq">Meaning questions</label><select id="mq"><option value="choice">Multiple choice</option><option value="type">Type the meaning</option></select><span class="small faint">For questions that ask what a word or sentence means, in quizzes, reviews and listening. Typed answers are checked on this device; your own wording is fine${aiKey() ? ', and Claude takes a second look before marking one wrong' : ''}.</span></div>
      <div class="field"><label for="wkans">WaniKani answers</label><select id="wkans"><option value="type">Type the answer</option><option value="flip">Flip cards (like Anki)</option></select><span class="small faint">With flip cards you think of the answer, show it, then press Wrong or Right. It counts on WaniKani just like a typed answer. Used in WaniKani reviews, lesson quizzes and extra study.</span></div>
      <div class="field"><label for="bt">Lesson batch size</label><select id="bt">${[3, 5, 7, 10, 15].map(n => `<option>${n}</option>`).join('')}</select></div>
      <div class="field"><label for="or">Review order</label><select id="or"><option value="random">Random</option><option value="level">Lower levels first</option></select></div>
      <div class="field"><span style="font-weight:600;font-size:14px">Vacation mode</span>${paused() ? vacNote() : '<button class="btn" data-vac="on" type="button" style="align-self:flex-start">Pause my reviews</button>'}<span class="small faint">Pauses this app's grammar and handwriting reviews, so they don't pile up while you're away. When you resume, each one moves later by the time you were gone. Reviews that were already due will still be waiting. WaniKani reviews keep going; turn on WaniKani's own vacation mode for those.</span></div>
      <label class="check"><input type="checkbox" id="ap"> Read words out loud automatically</label>
      <p class="small faint" style="margin:0">Plays the reading in WaniKani lessons, and in reviews after you answer it. When this is off, use the Play reading button instead. Listening questions always play.</p></div>
    <div class="card set" id="keycard"><h3>Keyboard shortcuts</h3>
      <p class="small mute">For reviews and quizzes on a computer. Click a key, then press the new one. Enter always submits and moves on.</p>
      <div id="keys"></div>
      <p class="small faint">Single keys work once you've answered. To use one while you're still typing, such as for Wrap up, pick a combination with Ctrl or Alt.</p>
      <button class="btn" id="keyreset" type="button">Reset shortcuts</button></div>
    ${window.Offline ? Offline.card() : ''}
    <details class="card set"><summary>Grammar progress</summary><p class="small mute" style="margin-top:10px">${done.size} lessons marked done.</p><button class="btn" id="reset">Reset grammar progress</button></details>
    <details class="card set"><summary>Credits</summary><p class="small" style="margin-top:10px">${JA ? `文法の順序と範囲は<a href="https://guidetojapanese.org/learn/" target="_blank" rel="noopener">Tae Kim's Guide to Learning Japanese</a>(CC BY-NC-SA 3.0)に従っています。「核心」のメモは<a href="https://www.youtube.com/@organicjapanesewithcuredolly" target="_blank" rel="noopener">Organic Japanese with Cure Dolly</a>の考え方をもとにしています。レッスンの文章・例文・練習問題はすべて、個人の非営利学習用にこのアプリのために書かれたものです。WaniKaniのデータはWaniKani APIを通じてあなたのアカウントから取得しています。ピッチアクセントのデータは<a href="https://github.com/mifunetoshiro/kanjium" target="_blank" rel="noopener">Kanjium</a>(CC BY-SA 4.0)によります。単語の意味は<a href="https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project" target="_blank" rel="noopener">JMdict</a>(EDRDG、CC BY-SA 4.0)、書き順のデータは<a href="https://kanjivg.tagaini.net/" target="_blank" rel="noopener">KanjiVG</a>(Ulrich Apel、CC BY-SA 3.0)によります。「メディアのチェックポイント」の作品本文は<a href="https://www.aozora.gr.jp/" target="_blank" rel="noopener">青空文庫</a>、朗読は<a href="https://librivox.org/" target="_blank" rel="noopener">LibriVox</a>(いずれも著作権の切れた作品)によります。いずれの団体とも提携していません。` : `Grammar order and scope follow <a href="https://guidetojapanese.org/learn/" target="_blank" rel="noopener">Tae Kim's Guide to Learning Japanese</a> (CC BY-NC-SA 3.0). The "core idea" notes draw on concepts taught by <a href="https://www.youtube.com/@organicjapanesewithcuredolly" target="_blank" rel="noopener">Organic Japanese with Cure Dolly</a>. All lesson text, sentences and exercises are written for this app for personal, non-commercial study. WaniKani data comes from your own account through the WaniKani API. Pitch accent data from <a href="https://github.com/mifunetoshiro/kanjium" target="_blank" rel="noopener">Kanjium</a> (CC BY-SA 4.0). Word meanings for tap-to-look-up and word reviews from <a href="https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project" target="_blank" rel="noopener">JMdict</a> (EDRDG, CC BY-SA 4.0). Stroke-order data for handwriting from <a href="https://kanjivg.tagaini.net/" target="_blank" rel="noopener">KanjiVG</a> by Ulrich Apel (CC BY-SA 3.0). Sync QR codes: qrcode-generator by Kazuhiko Arase (MIT). The books in Media checkpoints are public domain texts from <a href="https://www.aozora.gr.jp/" target="_blank" rel="noopener">Aozora Bunko</a>, and the readings are public domain recordings from <a href="https://librivox.org/" target="_blank" rel="noopener">LibriVox</a>. Not affiliated with any of them.`}</p></details>`;
  if (window.Offline) Offline.bind(main);
  const busy = (btn, on) => { btn.disabled = on; };
  const ss = $('#syncsimple'); if (ss) ss.onclick = async () => { busy(ss, true); $('#syncstat').textContent = 'Setting up…'; try { await Sync.createSimple(); toast('Sync is on.'); go(); } catch (err) { busy(ss, false); $('#syncstat').textContent = err.message; } };
  const sn = $('#syncnew'); if (sn) sn.onsubmit = async e => { e.preventDefault(); const b = sn.querySelector('button'); busy(b, true); $('#syncstat').textContent = 'Setting up…'; try { await Sync.create($('#sgt').value, $('#sgp').value); toast('Sync is on.'); go(); } catch (err) { $('#syncstat').textContent = err.message; busy(b, false); } };
  const sj = $('#syncjoin'); if (sj) sj.onsubmit = async e => { e.preventDefault(); const b = sj.querySelector('button'); busy(b, true); $('#syncstat').textContent = 'Joining…'; try { await Sync.join($('#sjc').value, $('#sjp').value); sessionStorage.removeItem('joinCode'); toast('This device is synced.'); setTimeout(() => location.reload(), 600); } catch (err) { $('#syncstat').textContent = err.message; busy(b, false); } };
  const sq = $('#syncqr'); if (sq) loadQR().then(() => { const q = qrcode(0, 'L'); q.addData(Sync.link()); q.make(); sq.innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); }).catch(() => sq.remove());
  const ssh = $('#syncshare'); if (ssh) ssh.onclick = () => navigator.share({ title: 'Michi sync', url: Sync.link() }).catch(() => {});
  const sc = $('#synccopy'); if (sc) sc.onclick = () => { const i = $('#synclink'); i.select(); (navigator.clipboard ? navigator.clipboard.writeText(i.value) : Promise.reject()).then(() => toast('Link copied.'), () => document.execCommand('copy')); };
  const sno = $('#syncnow'); if (sno) sno.onclick = async () => { $('#syncstat').textContent = 'Syncing…'; if (await Sync.sync()) location.reload(); };
  const sof = $('#syncoff'); if (sof) sof.onclick = () => { Sync.leave(); go(); };
  main.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const k = b.dataset.d; if (k === 'lang' && (D.lang || '') !== b.dataset.v) { PREFS.set('lang', b.dataset.v); location.reload(); return; } PREFS.set(k, b.dataset.v); main.querySelectorAll(`[data-d=${k}]`).forEach(x => x.setAttribute('aria-pressed', x === b)); });
  main.querySelectorAll('[data-pal]').forEach(b => b.onclick = () => { PREFS.set('pal', b.dataset.pal); main.querySelectorAll('[data-pal]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  [['fui', 'font'], ['fjp', 'jpfont']].forEach(([id, k]) => { const el = $('#' + id); el.value = D[k] || ''; el.onchange = () => PREFS.set(k, el.value); });
  const bind = (id, key, conv = v => v, prop = 'value') => { const el = $('#' + id); el[prop] = S[key]; el.onchange = () => { S[key] = conv(el[prop]); saveS(); if (key === 'knownStage') refreshKnown(); }; };
  if (S.speech == null) S.speech = ''; if (!S.cloudVoice) S.cloudVoice = 'ja-JP-Neural2-B'; bind('sp', 'speech'); bind('cv', 'cloudVoice');
  const gkf = $('#gkf'); if (gkf) gkf.onsubmit = async e => { e.preventDefault(); const v = $('#gk').value.trim(); if (!v) return; LS.set('gcloud.key', v); try { await TTS.speakCloud('こんにちは。よろしくお願いします。'); toast('Natural voice is on.'); } catch (err) { toast('Natural voice: ' + err.message); } go(); };
  const gkd = $('#gkdel'); if (gkd) gkd.onclick = () => { LS.del('gcloud.key'); go(); }; bind('furi', 'furi'); bind('ks', 'knownStage', Number); bind('he', 'hideEn', Boolean, 'checked'); bind('vc', 'voice'); bind('bt', 'batch', Number); $('#wkpd').onchange = e => { S.wkpd = e.target.value; saveS(); if (LS.get('plan', null)) rebuildPlan(LS.get('plan', null)); }; $('#lpd').onchange = e => { S.lpd = e.target.value; saveS(); if (LS.get('plan', null)) rebuildPlan(LS.get('plan', null)); }; $('#dg').onchange = e => { S.dgoal = e.target.value; saveS(); goalCheck(); }; bind('or', 'order'); if (!S.wkAns) S.wkAns = 'type'; bind('wkans', 'wkAns'); if (!S.meanQ) S.meanQ = 'choice'; bind('mq', 'meanQ'); bind('ap', 'autoplay', Boolean, 'checked'); if (S.speakQ == null) S.speakQ = true; bind('spq', 'speakQ', Boolean, 'checked'); if (S.pitch == null) S.pitch = true; bind('pch', 'pitch', Boolean, 'checked'); $('#pch').addEventListener('change', () => { if (S.pitch) Pitch.load(); });
  const vl = $('#vl'), vlShow = () => $('#vlv').textContent = Math.round(TTS.vol() * 100) + '%'; vl.value = TTS.vol(); vlShow(); vl.oninput = () => { S.vol = +vl.value; vlShow(); saveS(); if (TTS.el) TTS.applyVol(TTS.el); }; vl.onchange = () => TTS.speak('{音量|おんりょう}はこのくらいです。'.replace(/\{([^|}]+)\|[^}]+\}/g, '$1'));
  const rt = $('#rt'); rt.value = S.rate; $('#rtv').textContent = S.rate + '×'; rt.oninput = () => { S.rate = +rt.value; $('#rtv').textContent = S.rate + '×'; saveS(); };
  // Keyboard shortcuts: one row per action; a key already in use moves to the new action
  const setKey = (id, k) => { S.keys = { ...(S.keys || {}), [id]: k }; saveS(); };
  const showKeys = focus => {
    $('#keys').innerHTML = KEY_ACTIONS.map(([id, n]) => `<div class="row keyrow"><span class="sp" id="kn-${id}">${n}</span><button class="btn" data-key="${id}" aria-describedby="kn-${id}" type="button">${keyOf(id) ? `<kbd>${esc(keyOf(id))}</kbd>` : '<span class="mute">Not set</span>'}</button><button class="btn quiet" data-unkey="${id}" aria-describedby="kn-${id}" type="button"${keyOf(id) ? '' : ' disabled'}>Remove</button></div>`).join('');
    $('#keys').querySelectorAll('[data-unkey]').forEach(b => b.onclick = () => { setKey(b.dataset.unkey, ''); showKeys(b.dataset.unkey); });
    $('#keys').querySelectorAll('[data-key]').forEach(b => {
      const id = b.dataset.key, was = b.innerHTML;
      b.onclick = () => { if (b.dataset.wait) return; b.dataset.wait = 1; b.textContent = 'Press a key…'; b.focus(); };
      b.onblur = () => { if (b.dataset.wait && b.isConnected) { delete b.dataset.wait; b.innerHTML = was; } };
      b.onkeydown = e => {
        if (!b.dataset.wait || e.key === 'Tab') return;
        e.preventDefault(); e.stopPropagation(); if (e.repeat) return;
        if (e.key === 'Escape') { delete b.dataset.wait; showKeys(id); return; }
        const k = keyName(e); if (!k) return;
        if (/(^|\+)Enter$/.test(k)) { toast('Enter already submits and moves on. Pick another key.'); return; }
        if (/^(Ctrl|Cmd)\+(Shift\+)?[NTW]$/.test(k)) { toast('The browser keeps that one for itself. Pick another key.'); return; }
        const other = KEY_ACTIONS.find(a => a[0] !== id && keyOf(a[0]) === k);
        if (other) { setKey(other[0], ''); toast(JA ? `${k} は「${I18N.tr(other[1]) || other[1]}」から外しました。` : `${k} was taken off ${other[1]}.`); }
        setKey(id, k); delete b.dataset.wait; showKeys(id);
      };
      b.onkeyup = e => { if (b.dataset.wait || e.key === ' ') e.preventDefault(); }; // Space shouldn't also press the button
    });
    if (focus) $(`[data-key=${focus}]`).focus();
  };
  showKeys(); $('#keyreset').onclick = () => { delete S.keys; saveS(); showKeys(); toast('Shortcuts reset.'); };
  $('#test').onclick = e => TTS.speak('今日はいい天気ですね。', e.currentTarget);
  $('#reset').onclick = e => { if (e.currentTarget.dataset.sure) { done = new Set(); saveDone(); LS.del('g.stats'); go(); } else { e.currentTarget.dataset.sure = 1; e.currentTarget.textContent = 'Tap again to confirm'; } };
  const tok = $('#tok');
  if (tok) tok.onsubmit = async e => { e.preventDefault(); const v = $('#tokv').value.trim(); if (!v) { $('#tokv').classList.add('shake'); return; } WK.setToken(v); try { await WK.sync(m => $('#syncmsg').textContent = m); refreshKnown(); toast('WaniKani connected.'); location.hash = 'home'; } catch (err) { $('#syncmsg').textContent = err.message; } };
  const sy = $('#sync'); if (sy) sy.onclick = async () => { try { await WK.sync(m => $('#syncmsg').textContent = m); refreshKnown(); $('#syncmsg').textContent = 'Up to date.'; } catch (err) { $('#syncmsg').textContent = err.message; } };
  const dc = $('#disc'); if (dc) dc.onclick = async () => { await WK.disconnect(); refreshKnown(); go(); };
  const ak = $('#aik'); if (ak) ak.onsubmit = async e => { e.preventDefault(); const v = cleanKey($('#aikv').value); if (!v) return;
    const say = (t, html) => { let n = $('#aikmsg'); if (!n) { n = document.createElement('p'); n.id = 'aikmsg'; n.className = 'small'; ak.after(n); } n[html ? 'innerHTML' : 'textContent'] = t; };
    if (keyKind(v) !== 'ok') { $('#aikv').classList.remove('shake'); void $('#aikv').offsetWidth; $('#aikv').classList.add('shake'); const pr = keyProblem(v); toast(pr); say(pr); return; }
    const wsIn = $('#aiws'), ws = wsIn ? wsIn.value.trim() : '';
    say('Checking the key with Claude…'); ak.querySelector('button').disabled = true;
    const res = await testKey(v, ws); ak.querySelector('button').disabled = false;
    if (res === 'bad') { say('Claude didn\'t accept that key. It may have been revoked or expired, or only part of it was copied. Make a new one at platform.claude.com/settings/keys.'); return; }
    if (res === 'workspace' || res === 'badws') {
      say(res === 'badws' ? 'That workspace ID wasn\'t found. Copy it again from Console › Settings › Workspaces (it starts with wrkspc_).' : 'This key works with more than one workspace, so Claude needs to know which one to use. Open <a href="https://platform.claude.com/settings/workspaces" target="_blank" rel="noopener">Console › Settings › Workspaces</a>, copy the ID of your workspace (it starts with wrkspc_, "Default" is fine), paste it below, and tap Save again.', true);
      if (!wsIn) ak.insertAdjacentHTML('afterend', '<input id="aiws" class="tok" style="margin-top:8px;width:100%" placeholder="wrkspc_…" autocomplete="off" spellcheck="false" aria-label="Workspace ID">');
      return;
    }
    LS.set('ai.key', v); LS.set('ai.keyAt', Date.now()); if (ws) LS.set('ai.ws', ws); else LS.del('ai.ws');
    if (res === 'offline') toast('Saved. Couldn\'t reach Claude to test it right now.'); toast('Key saved on this device.'); go(); };
  const ad = $('#aidel'); if (ad) ad.onclick = () => { LS.del('ai.key'); LS.del('ai.keyAt'); LS.del('ai.ws'); go(); };
};

// ---------- drills (js/extra-drills.js, js/extra-drills-ui.js) ----------
const Drills = ExtraDrills({ $, esc, LS, main, routes, go, L, S, TTS, WK, ruby, rubyRanges, kanaInput, sayBtn, mineBtn, icon, track, markStudied, bump, recordHabit, pairTag, unlocked, lessonSents, unknownIn, sentWords, wkOn, sentParts, drillScope, lessonIdx, nextPlanHtml, keyHints, done: () => done, studyKanji: () => studyKanji, onLeave: f => { cleanup = f; } });

// ---------- media checkpoints and end goals (js/media.js) ----------
const Media = MediaGoals({ $, esc, LS, main, routes, go, L, WK, TTS, ruby, plain, shuffle, lessonIdx, runQuiz, resumable, showLookup, closeLookup, glossJp, GL, bump, markStudied, toast, sayBtn, wordState, teach: ws => { teach(ws); seedCards(); }, audioUrl: h => Offline.audioUrl(h, 1), done: () => done, onLeave: f => { cleanup = f; } });

// ---------- sync ----------
// Progress that came in from another device: update the copies kept in memory, so the next save here includes it.
Sync.onMerge(keys => {
  done = new Set(LS.get('g.done', [])); taught = new Set(LS.get('taught', [])); storiesRead = new Set(LS.get('stories.read', [])); passagesRead = new Set(LS.get('passages.read', []));
  gsrs = LS.get('gsrs', {}); mined = LS.get('mined', []); hw = LS.get('hw', {}); drawStats = LS.get('draw.stats', {}); wuse = null; needs.clear();
  if (keys.includes('settings')) { const n = LS.get('settings', {}); for (const k in S) if (!(k in n)) delete S[k]; Object.assign(S, n); countView(); }
  if (keys.includes('display')) { const D = PREFS.D, n = LS.get('display', {}); for (const k in D) delete D[k]; Object.assign(D, n); PREFS.apply(); }
  if (keys.some(k => k === 'taught' || k === 'g.done')) myStale();
});
// In the middle of a review, quiz, drawing or typing, which a reload or redraw would lose
const midway = () => !!document.querySelector('.sess #ans, .sess #fans, #quiz .opt, #quiz input, #quiz textarea, #wa, #hww, #dpad') || (f => !!f && /^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName) && main.contains(f))(document.activeElement);

// ---------- boot ----------
(async () => {
  go();
  Sync.start({ busy: midway, show: () => { if (/^#?(home|today|hw)?$/.test(location.hash)) go(); } });
  await WK.loadCache(); refreshKnown();
  go();
  if (S.pitch !== false) setTimeout(() => Pitch.load(), 1500);
  doSync(false);
  if (window.Offline) Offline.boot();
  setInterval(() => { if (location.hash === '' || location.hash === '#home') doSync(false); }, 10 * 60000);
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    const hadSW = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').then(r => r.update()).catch(() => {});
    // a new version took over: reload once so the newest app is what's on screen (not mid-session)
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadSW && !document.querySelector('.sess #ans, .sess #fans') && Date.now() - (+sessionStorage.getItem('swReloaded') || 0) > 60000) { sessionStorage.setItem('swReloaded', Date.now()); location.reload(); } });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {}); });
  }
})();
}
