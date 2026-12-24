// Pages for the four drills: conjugation, mix-ups, dictation, and counters and numbers (#drill). app.js calls
// ExtraDrills(app) with the helpers it shares; the questions themselves come from js/extra-drills.js.
// Progress is in LS 'drills': {st: {key: [right, wrong, run of right answers]}, heard: [sentences heard lately], ...choices}.
window.ExtraDrills = function (app) {
  const { $, esc, LS, main, routes, go, L, S, TTS, WK, ruby, rubyRanges, kanaInput, sayBtn, mineBtn, icon, track, markStudied, bump, recordHabit, pairTag, unlocked, lessonSents, unknownIn, wkOn, sentParts, drillScope, lessonIdx, nextPlanHtml, keyHints, studyKanji, onLeave } = app;
  const X = window.XDrills, D = window.XDATA, { plain, kana, hira, shuffle } = X;
  const isDone = id => app.done().has(id);

  // ---------- progress ----------
  const load = () => { const d = LS.get('drills', {}); d.st = d.st || {}; return d; };
  const save = d => LS.set('drills', d);
  const setOpt = (k, v) => { const d = load(); d[k] = v; save(d); };
  function mark(keys, right) { const d = load(); keys.forEach(k => { const s = d.st[k] || (d.st[k] = [0, 0, 0]); if (right) { s[0]++; s[2]++; } else { s[1]++; s[2] = 0; } }); save(d); }
  const under = p => Object.entries(load().st).filter(([k]) => k.startsWith(p));
  const acc = list => { const r = list.reduce((a, [, s]) => a + s[0], 0), w = list.reduce((a, [, s]) => a + s[1], 0); return r + w ? { pc: Math.round(100 * r / (r + w)), n: r + w } : null; };
  const accText = a => a ? a.pc + '% right' : 'Not tried yet';
  const KINDS = [['conj', '変', 'Conjugation', 'Change words into any form you have learned', 'c:'], ['mix', '似', 'Mix-ups', 'は or が, に or で, and kanji that look alike', 'm:'], ['dict', '聞', 'Dictation', 'Hear a sentence and type exactly what was said', 'd:'], ['count', '数', 'Counters and numbers', 'Things, prices, dates and times', 'n:']];

  // what keeps slipping, by kind: things missed and not yet right three times running
  const slipping = p => under(p).filter(([, s]) => X.open(s)).sort((a, b) => b[1][1] - a[1][1]);
  const nameOf = key => {
    const k = key.slice(2);
    if (key[0] === 'c') { const [t, ...ops] = k.split('.'); return t === 'g' ? { 1: 'る-verbs', 5: 'う-verbs', s: 'する verbs', k: '来る', a: 'い-adjectives' }[ops[0]] : Conj.label(ops); }
    if (key[0] === 'm') return k.startsWith('k:') ? k.slice(2) : X.PAIRS[k.split(':')[0]].join(' vs ');
    if (key[0] === 'd') return k;
    const [id, v] = k.split(':'); if (id === 'n') return (+v).toLocaleString('en-US'); if (id === 'day') return v + '日'; if (id === 'which') return D.counters[v][0]; const c = D.counters[id]; return v === '11' ? '何' + c[0] : (id === 'tsu' && v === '10' ? '十' : X.kanNum(+v) + c[0]);
  };
  // for What to work on and Today's plan: the kind with the most things slipping, once there are three
  function weakest() {
    const l = KINDS.map(([id, ch, t, , p]) => ({ id, ch, t, list: slipping(p) })).filter(x => x.list.length >= 3).sort((a, b) => b.list.length - a.list.length)[0];
    return l ? { ...l, names: [...new Set(l.list.map(([k]) => nameOf(k)))].slice(0, 4).join('、') } : null;
  }

  // ---------- one round ----------
  // A question: {ask, show, sub, kind: 'type' | 'pick' | 'dict', ok: [answers], o, a, keys, why(html or function of the answer), say}
  // One you miss comes back at the end of the round until you get it. Only the first try counts toward the score.
  const GO = '<button class="btn pri go" aria-label="Submit"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>';
  function round(box, first, { back, again }) {
    const queue = first.slice(), missed = []; let i = 0, score = 0;
    const shake = inp => { inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake'); };
    const show = () => {
      delete box.dataset.locked;
      if (i >= queue.length) return end();
      const q = queue[i], left = queue.length - i;
      const head = `<div class="row small mute"><span>${q.again ? 'Once more' : `Question ${i + 1} of ${first.length}`}</span><span class="sp"></span><span>${q.again ? left + ' left' : score + ' correct'}</span></div><div class="prog" style="margin-top:6px"><i style="width:${i / queue.length * 100}%"></i></div>`;
      const audio = q.hear ? `<div class="row" style="margin:16px 0 4px"><button class="btn pri" id="hear">${icon.say} Play</button><button class="btn" id="slow">Slower</button></div>` : '';
      const field = q.o ? `<div class="opts dr-opts${q.big ? ' big' : ''}">${q.o.map((o, k) => `<button class="opt" data-k="${k}">${q.html ? o : `<span class="jp">${ruby(o)}</span>`}</button>`).join('')}</div>`
        : `<form id="df" class="ansrow" autocomplete="off"><input class="ans${q.num ? '' : ' jpin'}" id="da" inputmode="text" enterkeyhint="go" placeholder="${esc(q.hint || 'Type it in kana')}" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Your answer">${GO}</form>`;
      box.innerHTML = `<div class="card dr">${head}<div class="q">${q.ask}</div>${audio}${q.show ? `<div class="dr-show jp" lang="ja">${q.show}</div>` : ''}${q.sub ? `<p class="dr-sub">${q.sub}</p>` : ''}${field}<div class="why" id="why"></div></div>`;
      if (q.hear) {
        const hb = $('#hear', box), play = r => TTS.speak(q.hear, hb, r).then(ok => { if (ok !== false || !document.body.contains(hb) || $('#nosound', box)) return; hb.closest('.row').insertAdjacentHTML('afterend', '<p class="small" id="nosound"><span>The audio couldn\'t play here.</span> <button class="btn quiet" id="skipq">Skip this one</button></p>'); $('#skipq', box).onclick = () => { queue.splice(i, 1); const f = first.indexOf(q); if (f >= 0) first.splice(f, 1); show(); }; });
        hb.onclick = () => play(); $('#slow', box).onclick = () => play(0.65); play();
      }
      if (q.o) box.querySelectorAll('.opt').forEach(b => b.onclick = () => { if (box.dataset.locked) return; const k = +b.dataset.k; box.querySelectorAll('.opt').forEach((x, j) => { if (j === q.a) x.classList.add('right'); else if (j === k) x.classList.add('wrong'); }); answer(q, k === q.a, k, () => b.classList.replace('wrong', 'right')); });
      else {
        const inp = $('#da', box); if (!q.num) inp.oninput = () => kanaInput(inp);
        $('#df', box).onsubmit = e => {
          e.preventDefault(); if (box.dataset.locked) return;
          if (!q.num) inp.value = Kana.toKana(inp.value, true);
          const ans = inp.value.trim(); if (!ans || (q.valid && !q.valid(ans))) { shake(inp); return; }
          const right = q.check(ans); inp.readOnly = true; inp.classList.add(right ? 'ok' : 'bad'); if (!right) shake(inp);
          answer(q, right, ans, () => inp.classList.replace('bad', 'ok'));
        };
        inp.focus({ preventScroll: i === 0 });
      }
    };
    // right or wrong: count it, say why, and bring a miss back later
    const answer = (q, right, ans, flip) => {
      box.dataset.locked = 1;
      const before = JSON.stringify(load()), habits = LS.get('habits', {});
      const keys = typeof q.keys === 'function' ? q.keys(ans, right) : { right: right ? q.keys : [], wrong: right ? [] : q.keys };
      if (!q.again || right) { mark(keys.right, true); } if (!q.again) mark(keys.wrong, false);
      markStudied(); if (!q.again) { track({ kind: q.skill, lid: q.lid }, right); bump('drill'); if (right) score++; else missed.push(q); q.after && q.after(ans, right); }
      const copy = right ? null : { ...q, again: true }; if (copy) queue.push(copy);
      $('#why', box).innerHTML = `<p><b>${right ? 'Correct.' : 'Not quite.'}</b></p>${typeof q.why === 'function' ? q.why(ans, right) : q.why}<div class="row dr-next">${right ? '' : '<button class="btn" id="ovr">Mark as right</button>'}<span class="sp"></span><button class="btn pri" id="nx">Next</button></div>`;
      if (right && q.say && S.autoplay) TTS.speak(q.say);
      const ov = $('#ovr', box); if (ov) ov.onclick = () => { queue.splice(queue.indexOf(copy), 1); if (!q.again) { save(JSON.parse(before)); LS.set('habits', habits); score++; missed.splice(missed.indexOf(q), 1); } mark([...keys.right, ...keys.wrong], true); ov.remove(); flip(); };
      const nx = $('#nx', box); nx.onclick = () => { TTS.stop(); i++; show(); }; nx.focus({ preventScroll: true }); keyHints(box);
      const wy = $('.dr-next', box).getBoundingClientRect(); if (wy.bottom > innerHeight - 70) $('.dr-next', box).scrollIntoView({ block: 'end', behavior: 'smooth' });
    };
    const end = () => {
      box.innerHTML = `<div class="card dr"><p class="dr-score"><b>${score}</b> <span class="mute">of ${first.length} right first time</span></p>
        ${missed.length ? `<h3>Missed this round</h3><ul class="dr-miss">${missed.map(q => `<li>${q.recap}</li>`).join('')}</ul>` : first.length ? '<p class="mute">No misses. The next round leans on what you have seen least.</p>' : ''}
        <div class="row" style="margin-top:16px"><button class="btn pri" id="nx">Another round</button><a class="btn" href="${back}">Back</a></div>${nextPlanHtml()}</div>`;
      $('#nx', box).onclick = again; keyHints(box);
    };
    show();
  }
  // 1 to 4 pick an answer
  const digit = e => { if (e.ctrlKey || e.metaKey || e.altKey || !/^[1-4]$/.test(e.key) || e.target.matches('input,textarea,select')) return; const b = main.querySelector(`.dr-opts .opt[data-k="${e.key - 1}"]`), c = b && b.closest('[data-locked]'); if (b && !c) { e.preventDefault(); b.click(); } };
  const seg = (id, label, opts, cur) => `<div class="field dr-seg"><span class="small">${label}</span><div class="seg" role="group" aria-label="${label}">${opts.map(([v, t]) => `<button data-${id}="${v}" aria-pressed="${v === cur}">${t}</button>`).join('')}</div></div>`;
  const crumb = (href, t) => `<p class="small"><a href="${href}">${t}</a></p>`;
  const empty = (t, href, b) => `<div class="card empty"><p>${t}</p><a class="btn pri" href="${href}">${b}</a></div>`;

  // ---------- the list of drills ----------
  function hub() {
    main.innerHTML = `<h1>Drills</h1><p class="mute">Short rounds of ten. What you miss comes back at the end of the round, and more often after that, until you get it three times running.</p>
      <div class="acts dr-hub">${KINDS.map(([id, ch, t, d, p]) => { const a = acc(under(p)); return `<a class="act" href="#drill-${id}"><span class="ic" lang="ja" aria-hidden="true">${ch}</span><span><b>${t}</b><span>${d}</span>${a ? `<span>${accText(a)}</span>` : ''}</span></a>`; }).join('')}</div>
      ${(() => { const rows = KINDS.map(([id, , t, , p]) => [id, t, [...new Set(slipping(p).map(([k]) => nameOf(k)))]]).filter(r => r[2].length); return rows.length ? `<h2>What keeps slipping</h2>${rows.map(([id, t, l]) => `<div class="row dr-slip"><div class="sp"><b>${t}</b><p class="mute" data-raw>${l.slice(0, 8).map(esc).join('、')}</p></div><a class="btn" href="#drill-${id}${id === 'count' ? '-mix' : ''}">Drill it</a></div>`).join('')}` : ''; })()}`;
  }

  // ---------- conjugation ----------
  function conj(focus) {
    const sc = drillScope(-1), all = X.formsFor(sc.taught), d = load(), depth = d.depth || 'both';
    const words = Conj.all().filter(w => sc.known(w[0]));
    const okW = f => words.filter(w => (w[1] === 'a') === f.isA && Conj.okWith(w, f.ops));
    const forms = all.filter(f => okW(f).length);
    main.innerHTML = `${crumb('#drill', 'Drills')}<h1>Conjugation</h1>`;
    if (!forms.length) { main.innerHTML += empty('This drill uses the forms from your finished lessons. The first ones come with the Adjectives lesson.', '#grammar', 'Go to the lessons'); return; }
    // single forms can be drilled alone: by the op, for verbs and adjectives together
    const ops = [...new Set(forms.flatMap(f => f.ops))], sel = focus && ops.includes(focus) ? focus : '';
    main.innerHTML += `<p class="mute">Type the word in the form you see.${sel ? '' : ` Uses the ${ops.length} form${ops.length === 1 ? '' : 's'} you have learned.`}</p>
      <div class="dr-set">${seg('depth', 'How much at once', [['one', 'One form'], ['both', 'Both'], ['stack', 'Combined']], depth)}
      <div class="field dr-seg"><label class="small" for="cf">Practice</label><select id="cf"><option value="">Every form I've learned</option>${ops.map(o => `<option value="${o}"${o === sel ? ' selected' : ''}>${esc(Conj.OPS[o][1])}</option>`).join('')}</select></div></div>
      <div id="quiz"></div>`;
    $('#cf').onchange = e => { location.hash = '#drill-conj' + (e.target.value ? '-' + e.target.value : ''); };
    main.querySelectorAll('[data-depth]').forEach(b => b.onclick = () => { setOpt('depth', b.dataset.depth); conj(focus); });
    let pool = forms.filter(f => !sel || f.ops.includes(sel)); const byDepth = pool.filter(f => depth === 'one' ? f.ops.length === 1 : depth === 'stack' ? f.ops.length > 1 : true); if (byDepth.length) pool = byDepth;
    const again = () => {
      const st = load().st, stat = k => st['c:' + k]; let list;
      // half and half when both: otherwise the many combined forms would crowd out the single ones
      const pickN = (l, n) => { const o = []; while (l.length && o.length < n) o.push(...X.draw(l, { ...Object.fromEntries(l.map(f => [f.key, stat(f.key)])) }, n - o.length)); return o; };
      const one = pool.filter(f => f.ops.length === 1), more = pool.filter(f => f.ops.length > 1);
      list = depth === 'both' && one.length && more.length ? [...pickN(one, 6), ...pickN(more, 4)] : pickN(pool, 10);
      const used = new Set();
      const qs = shuffle(list).map(f => {
        const ws = okW(f), g = {}; ws.forEach(w => g[w[1]] = (g[w[1]] || 0) + 1);
        // choose the verb group first (missed groups more), then a word not used yet this round
        const grp = X.draw(Object.keys(g).map(k => ({ key: 'g.' + k, k })), Object.fromEntries(Object.keys(g).map(k => ['g.' + k, stat('g.' + k)])), 1)[0].k;
        const cand = ws.filter(w => w[1] === grp), w = X.pick(cand.filter(w => !used.has(w[0])).length ? cand.filter(w => !used.has(w[0])) : cand); used.add(w[0]);
        const r = Conj.build(w[0], w[1], f.ops), ok = [r.s, ...(r.alt || [])], steps = X.stepsOf(w, f.ops), form = Conj.label(f.ops);
        const okS = new Set(ok.flatMap(x => [hira(plain(x)), hira(kana(x))])), lid = Conj.lessonOf(f.ops[f.ops.length - 1], f.isA);
        return {
          ask: 'Change it to this form:', show: ruby(w[0]), sub: `<span class="mute">${esc(w[2])}</span><b data-raw>${esc(form)}</b>`, hint: 'Kana or kanji', skill: 'grammar', lid, keys: ['c:' + f.key, 'c:g.' + w[1]],
          check: a => okS.has(hira(a).replace(/[\s。]/g, '')), say: plain(r.s),
          why: (a, right) => { const n = right ? null : X.conjWhy(w, f.ops, a, all); return `${n ? `<p><span>${esc(n.note)}</span>${n.form ? ` <b data-raw>${esc(n.form)}</b>` : ''}</p>` : ''}<div class="row"><div class="jp sp dr-steps">${steps.map(ruby).join(' <span class="mute">→</span> ')}</div>${sayBtn(r.s)}</div><p class="small mute"><span class="jp-in">${ruby(X.GROUP[w[1]])}</span> · <a href="#lesson-${lid}">See the lesson</a></p>`; },
          recap: `<span class="jp">${ruby(w[0])} → ${ruby(r.s)}</span><span class="small mute" data-raw>${esc(form)}</span>`
        };
      });
      round($('#quiz'), qs, { back: '#drill', again });
    };
    again();
  }

  // ---------- mix-ups ----------
  // only finished grammar, and only words you know: from WaniKani and the app when it's connected, else from finished lessons
  const fitsNow = jp => { const sc = drillScope(-1); return Grammar.fits(jp, app.done()) && (wkOn() ? !unknownIn(jp).length : (app.sentWords(jp) || []).every(([w]) => sc.known(w))); };
  // look-alike kanji you can be asked about: ones started on WaniKani when it's connected, else ones in your finished lessons
  function kanjiGroups() {
    const known = wkOn() ? studyKanji() : new Set(unlocked().flatMap(lessonSents).map(([jp]) => plain(jp)).join('')), out = [];
    const miss = LS.get('wk.rstats', {}), covered = new Set();
    for (const [tip, ...ms] of D.kanji) { const m = ms.filter(x => known.has(x[0])); if (m.length < 2) continue; m.forEach(x => m.forEach(y => covered.add(x[0] + y[0]))); out.push({ tip: m.length < ms.length ? '' : tip, ms: m.map(x => ({ c: x[0], m: x[1], w: x[2], wm: x[3] })) }); }
    if (wkOn()) { // WaniKani's own list of visually similar kanji
      const by = new Map(); for (const s of WK.subjects.values()) if (s.object === 'kanji' && !s.data.hidden_at && known.has(s.data.characters)) by.set(s.id, s);
      const info = s => ({ c: s.data.characters, m: s.data.meanings[0].meaning.toLowerCase(), id: s.id, bad: (miss[s.id] || [0])[0], parts: (s.data.component_subject_ids || []).map(id => WK.subjects.get(id)).filter(Boolean).map(r => ({ c: r.data.characters || '', m: r.data.meanings[0].meaning.toLowerCase() })) });
      const idOf = new Map([...by.values()].map(s => [s.data.characters, s])); out.forEach(g => g.ms.forEach(m => { const s = idOf.get(m.c); if (s) { const x = info(s); m.id = x.id; m.bad = x.bad; m.parts = x.parts; } }));
      for (const s of by.values()) { const near = (s.data.visually_similar_subject_ids || []).filter(id => by.has(id) && id !== s.id && !covered.has(s.data.characters + by.get(id).data.characters)).slice(0, 3); if (!near.length) continue; const ms = [s, ...near.map(id => by.get(id))]; ms.forEach(x => ms.forEach(y => covered.add(x.data.characters + y.data.characters))); out.push({ tip: '', ms: ms.map(info) }); }
    }
    return out;
  }
  function mix(tab) {
    const tabs = Object.keys(X.PAIRS).map(tag => ({ tag, items: X.pairItems(tag, isDone, fitsNow) })).filter(t => t.items.length >= 6), groups = kanjiGroups();
    const stAll = load().st, habits = LS.get('habits', {});
    main.innerHTML = `${crumb('#drill', 'Drills')}<h1>Mix-ups</h1><p class="mute">Two or more that are easy to confuse. Pick the one that fits, then see them side by side.</p>
      <div class="chips" role="group" aria-label="What to drill">${[['', 'What I miss'], ...tabs.map(t => [t.tag, X.PAIRS[t.tag].join(' vs ')]), ...(groups.length ? [['kanji', 'Look-alike kanji']] : [])].map(([v, t]) => `<button class="chip" data-t="${v}" aria-pressed="${v === (tab || '')}">${t}</button>`).join('')}</div><div id="quiz"></div>`;
    main.querySelectorAll('.chip').forEach(b => b.onclick = () => { const h = '#drill-mix' + (b.dataset.t ? '-' + b.dataset.t : ''); if (location.hash === h) mix(tab); else location.hash = h; });
    const on = main.querySelector('.chip[aria-pressed=true]'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
    const cur = tabs.find(t => t.tag === tab);
    if (tab && tab !== 'kanji' && !cur) { $('#quiz').innerHTML = empty('Finish more lessons to open this one. It only uses grammar and words you know.', '#grammar', 'Go to the lessons'); return; }
    if (!tabs.length && !groups.length) { $('#quiz').innerHTML = empty('Mix-ups open once you know enough particles or kanji to confuse. The first ones come with the lesson on は, も and が.', '#grammar', 'Go to the lessons'); return; }
    const fill = (src, p) => ruby(src.replace(/\[[^\]]+\]/, p)), blank = src => ruby(src.replace(/\[[^\]]+\]/, '（　）'));
    const pairQ = (tag, it) => {
      const o = X.PAIRS[tag], p = X.particleOf(it.src), other = o.find(x => x !== p);
      const line = (src, en, why) => `<div class="dr-twin"><div class="row"><div class="jp sp">${src.split(/\[[^\]]+\]/).length === 2 ? ruby(src.split('[')[0]) + `<b class="dr-p">${X.particleOf(src)}</b>` + ruby(src.split(']')[1]) : ruby(src)}</div>${sayBtn(X.unmark(src))}</div><p class="en-in">${esc(en)}</p>${why ? `<p class="small mute">${ruby(why)}</p>` : ''}</div>`;
      return { ask: 'Which particle fits?', show: blank(it.src), sub: `<span class="en-in">${esc(it.en)}</span>`, o, a: o.indexOf(p), skill: 'grammar', lid: it.lid, keys: [`m:${tag}:${p}`], big: true, say: plain(it.jp),
        why: () => line(it.src, it.en, it.why) + (it.twin ? line(...it.twin) : ''),
        after: (k, right) => { const h = LS.get('habits', {}), t = pairTag(p, other); if (!t) return; if (!right) recordHabit(t, { ans: it.src.replace(/\[[^\]]+\]/, other), fix: it.jp, note: '', en: it.en }); else if (h[t]) { h[t].right = (h[t].right || 0) + 1; LS.set('habits', h); } },
        recap: `<span class="jp">${fill(it.src, p)}</span><span class="small mute">${esc(it.en)}</span>` };
    };
    const kanjiQ = (g, m) => {
      const ms = shuffle(g.ms), byWord = m.w && Math.random() < 0.5, back = !byWord && Math.random() < 0.3;
      const side = `<div class="dr-side">${g.ms.map(x => `<div class="${x === m ? 'on' : ''}"><b class="dr-k" lang="ja">${x.c}</b><span>${esc(x.m)}</span>${x.w ? `<span class="jp">${ruby(x.w)}</span>` : ''}${x.parts && x.parts.length ? `<span class="small mute">${x.parts.map(r => `<span data-raw>${esc((r.c ? r.c + ' ' : '') + r.m)}</span>`).join(' + ')}</span>` : ''}</div>`).join('')}</div>${g.tip ? `<p>${esc(g.tip)}</p>` : ''}`;
      const base = { a: ms.indexOf(m), html: true, skill: 'vocab', keys: ['m:k:' + m.c], why: side, recap: `<span class="jp dr-kr">${m.c}</span><span class="small mute">${esc(m.m)}</span>` };
      if (back) return { ...base, ask: 'What does this kanji mean?', show: `<span class="dr-k">${m.c}</span>`, o: ms.map(x => esc(x.m)) };
      const o = ms.map(x => `<span class="dr-k" lang="ja">${x.c}</span>`);
      if (byWord) { const rd = kana(m.w); return { ...base, ask: 'Which kanji completes the word?', big: true, show: esc(plain(m.w)).replace(m.c, '<span class="dr-gap">□</span>'), sub: `<span class="jp-in" lang="ja">${rd}</span><span class="mute">${esc(m.wm)}</span>`, o, say: plain(m.w) }; }
      return { ...base, ask: 'Which kanji has this meaning?', big: true, show: '', sub: `<b class="dr-mean">${esc(m.m)}</b>`, o };
    };
    const again = () => {
      const st = load().st, qs = [], n = 10;
      const some = (tag, k) => { // favour the particle of the pair that gets missed, and spread the reasons
        const items = tabs.find(t => t.tag === tag).items, seen = {}, stats = {}; items.forEach((it, i) => { it.key = 'i' + i; const s = st[`m:${tag}:${X.particleOf(it.src)}`]; stats[it.key] = it.rule === 'bank' ? (X.open(s) ? s : [1, 0, 1]) : X.open(s) ? s : undefined; });
        const out = []; for (const it of X.draw(items, stats, items.length)) { const r = it.rule === 'bank' ? it.lid + X.particleOf(it.src) : it.rule; if ((seen[r] || 0) >= Math.max(2, Math.ceil(k / 4))) continue; seen[r] = (seen[r] || 0) + 1; out.push(it); if (out.length >= k) break; } return out.map(it => pairQ(tag, it)); };
      const kj = k => { const all = groups.flatMap(g => g.ms.map(m => ({ g, m, key: m.c }))), stats = {}; all.forEach(x => { const s = st['m:k:' + x.m.c]; stats[x.key] = s || (x.m.bad >= 2 ? [0, x.m.bad, 0] : undefined); }); const used = new Set(), out = []; for (const x of X.draw(all, stats, all.length)) { if (used.has(x.g)) continue; used.add(x.g); out.push(x); if (out.length >= k) break; } return out.map(x => kanjiQ(x.g, x.m)); };
      if (tab === 'kanji') qs.push(...kj(n));
      else if (cur) qs.push(...some(tab, n));
      else { // a mix: each pair weighted by how often it has been missed, here or in writing
        const w = tabs.map(t => { const a = under('m:' + t.tag + ':'), h = habits[t.tag]; return { t, w: 1 + a.filter(([, s]) => X.open(s)).reduce((x, [, s]) => x + s[1], 0) + (h && h.right < 8 ? h.n : 0) }; }), kw = groups.length ? 1.5 + slipping('m:k:').length : 0, sum = w.reduce((a, x) => a + x.w, 0) + kw;
        const nk = groups.length ? Math.min(tabs.length ? 6 : 10, Math.max(3, Math.round(n * kw / sum))) : 0; if (nk) qs.push(...kj(nk));
        const ws = w.sort((a, b) => b.w - a.w), tot = ws.reduce((a, x) => a + x.w, 0), rest = n - qs.length;
        ws.forEach(x => { x.k = Math.floor(rest * x.w / tot); }); for (let k = rest - ws.reduce((a, x) => a + x.k, 0), z = 0; ws.length && k > 0; k--, z++) ws[z % ws.length].k++;
        ws.forEach(x => { if (x.k) qs.push(...some(x.t.tag, x.k)); });
      }
      round($('#quiz'), shuffle(qs), { back: '#drill', again });
    };
    again();
  }

  // ---------- dictation ----------
  const LEN = { short: [3, 9], mid: [8, 16], long: [15, 40] };
  function dict() {
    const d = load(), len = d.len || 'short', all = new Map();
    unlocked().flatMap(lessonSents).forEach(([jp, en]) => { const p = plain(jp); if (!all.has(p) && !/[0-9A-Za-z０-９]/.test(p) && !unknownIn(jp).length) all.set(p, { jp, en, n: kana(jp).replace(/[\s。、！？「」・…]/g, '').length }); });
    const pool = [...all.values()].filter(x => x.n >= LEN[len][0] && x.n <= LEN[len][1]);
    main.innerHTML = `${crumb('#drill', 'Drills')}<h1>Dictation</h1><p class="mute">Type every sound you hear, particles too. Kana is fine, and so is kanji.</p>
      <div class="dr-set">${seg('len', 'Sentence length', [['short', 'Short'], ['mid', 'Medium'], ['long', 'Long']], len)}</div><div id="quiz"></div>`;
    main.querySelectorAll('[data-len]').forEach(b => b.onclick = () => { setOpt('len', b.dataset.len); dict(); });
    if (pool.length < 4) { $('#quiz').innerHTML = all.size < 4 ? empty('Dictation uses sentences from the lessons you have finished. Finish your first one to open it.', '#lesson-' + L[0].id, 'Start lesson 1') : '<div class="card empty">Not enough sentences of this length use only words you know yet. Try another length.</div>'; return; }
    const again = () => {
      // not heard lately, and with the particles you tend to miss
      const st = load().st, heard = load().heard || [], bad = slipping('d:').map(([k]) => k.slice(2));
      const list = shuffle(pool).map(x => ({ x, at: heard.indexOf(plain(x.jp)), b: (sentParts(x.jp) || []).filter(p => p.tag === 'p' && bad.includes(plain(x.jp).slice(p.s, p.e))).length })).sort((a, b) => (a.at < 0 ? 0 : 1) - (b.at < 0 ? 0 : 1) || (a.at < 0 ? 0 : a.at - b.at));
      const fresh = list.slice(0, Math.max(10, Math.min(60, list.filter(x => x.at < 0).length))), weak = fresh.filter(x => x.b), out = weak.slice(0, 5); for (const x of fresh) { if (out.length >= 10) break; if (!out.includes(x)) out.push(x); }
      TTS.prefetch(out.map(o => plain(o.x.jp)));
      const qs = shuffle(out).map(({ x }) => {
        const parts = sentParts(x.jp); let r = null; const res = a => r && r.a === a ? r.v : (r = { a, v: X.dictate(x.jp, a, parts) }).v;
        const keysOf = (a, right) => { const v = res(a), h = [], w = []; v.particles.forEach(p => { if (['は', 'が', 'を', 'に', 'で', 'へ', 'と', 'も', 'の', 'や'].includes(p.want)) (p.hit ? h : w).push('d:' + p.want); }); return { right: [...new Set(h)].filter(k => !w.includes(k)), wrong: [...new Set(w)] }; };
        return { ask: 'What did you hear?', hear: plain(x.jp), hint: 'Type what you hear', check: a => res(a).ok, keys: keysOf, skill: 'listen',
          why: (a, right) => {
            const v = res(a), lost = v.particles.filter(p => !p.hit);
            const note = lost.map(p => { const got = p.got; return `<li><b class="jp-in" lang="ja">${esc(p.want)}</b> ${!got ? '<span>was missing.</span>' : X.SOUND[p.want] === got ? `<span>sounds like</span> <span class="jp-in" lang="ja">${got}</span><span>, but as a particle it is written this way.</span>` : `<span>was said, not</span> <span class="jp-in" lang="ja">${esc(got)}</span>`}</li>`; }).join('');
            return `${right ? '' : `<p class="small mute">${v.pct}% of the sounds were right.</p><p class="small mute" style="margin:0">You typed</p><p class="jp dr-typed" lang="ja">${v.typed.map(([t, bad]) => bad ? `<s>${esc(t)}</s>` : esc(t)).join('')}</p><p class="small mute" style="margin:0">What was said</p>`}
              <div class="row"><div class="jp sp">${rubyRanges(x.jp, v.miss.map(([s, e]) => ({ s, e, open: '<mark class="dr-lost">', close: '</mark>' })))}</div>${sayBtn(x.jp)}${mineBtn(x.jp, x.en)}</div><p class="en-in">${esc(x.en)}</p>${note ? `<ul class="dr-notes">${note}</ul>` : ''}`; },
          after: () => { const d = load(), p = plain(x.jp); d.heard = (d.heard || []).filter(h => h !== p).concat(p).slice(-120); save(d); },
          recap: `<span class="jp">${ruby(x.jp)}</span><span class="small mute">${esc(x.en)}</span>` };
      });
      round($('#quiz'), qs, { back: '#drill', again });
    };
    again();
  }

  // ---------- counters and numbers ----------
  const keysIn = set => set === 'n' || set === 'man' ? ['n:n:'] : set === 'date' ? ['n:gatsu:', 'n:day:'] : D.sets[set][1].flatMap(id => [`n:${id}:`]);
  const setAcc = set => acc(keysIn(set).flatMap(under));
  function count(arg) {
    if (arg && D.sets[arg]) return countSet(arg);
    if (arg === 'mix') { main.innerHTML = `${crumb('#drill-count', 'Counters and numbers')}<h1>A bit of everything</h1><p class="mute">From every set you have tried, leaning on what you miss.</p><div id="quiz"></div>`; const tried = Object.keys(D.sets).filter(s => setAcc(s)); return tried.length ? countRound(tried) : void ($('#quiz').innerHTML = empty('Try one of the sets first. Each one starts with a chart to learn from.', '#drill-count', 'See the sets')); }
    const tried = Object.keys(D.sets).filter(s => setAcc(s));
    main.innerHTML = `${crumb('#drill', 'Drills')}<h1>Counters and numbers</h1><p class="mute">Grouped by how the sound changes, because counters that start with the same sound change the same way. Each set opens with its chart.</p>
      ${tried.length > 1 ? '<p><a class="btn pri" href="#drill-count-mix">A bit of everything</a></p>' : ''}
      <div class="dr-list">${Object.entries(D.sets).map(([id, [t, cs]]) => { const a = setAcc(id); return `<a href="#drill-count-${id}"><span class="sp"><b>${t}</b><span class="jp-in" lang="ja">${id === 'n' ? '三百・八千' : id === 'man' ? '二十五万' : id === 'date' ? '四月二十日' : cs.map(c => D.counters[c][0]).join('・')}</span></span><span class="small mute">${accText(a)}</span></a>`; }).join('')}</div>`;
  }
  const cellBtn = (r, hot) => `<button class="dr-cell${hot ? ' hot' : ''}" data-say="${r}">${r}</button>`;
  function chart(set) {
    if (set === 'n' || set === 'man') { const rows = set === 'n' ? [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => [n, n * 100, n * 1000]) : null;
      if (!rows) return `<table class="t dr-t"><tbody>${[10000, 40000, 100000, 250000, 1000000, 10000000].map(n => `<tr><th>${n.toLocaleString('en-US')}</th><td>${cellBtn(X.readNum(n)[0], n === 10000 || n === 10000000)}</td></tr>`).join('')}</tbody></table>`;
      return `<table class="t dr-t"><thead><tr><th></th><th>100</th><th>1,000</th></tr></thead><tbody>${rows.map(([n, h, t]) => `<tr><th>${n}</th><td>${cellBtn(X.readNum(h)[0], [1, 3, 6, 8].includes(n))}</td><td>${cellBtn(X.readNum(t)[0], [1, 3, 8].includes(n))}</td></tr>`).join('')}</tbody></table>`; }
    const cs = D.sets[set][1], months = set === 'date', rows = months ? [...Array(12).keys()].map(i => i + 1) : [...Array(set === 'time' ? 12 : 11).keys()].map(i => i + 1);
    const label = n => !months && set !== 'time' && n === 11 ? '何' : n;
    const cellOf = (c, n) => (set === 'time' || months) && n > 10 ? (c === 'fun' ? null : X.readCount(c, n)[0]) : X.cell(c, n)[0];
    const t = `<table class="t dr-t"><thead><tr><th></th>${cs.map(c => `<th><b class="jp-in" lang="ja">${D.counters[c][0]}</b><span class="trx">${esc(D.counters[c][2])}</span></th>`).join('')}</tr></thead><tbody>${rows.map(n => `<tr><th>${label(n)}</th>${cs.map(c => { const r = cellOf(c, n); return `<td>${r ? cellBtn(r, n <= 11 && (months ? [4, 7, 9].includes(n) : c === 'ji' || c === 'jikan' ? [4, 7, 9].includes(n) : c === 'tsu' ? false : X.changes(c, n) && !(n === 11 && set === 'time'))) : ''}</td>`; }).join('')}</tr>`).join('')}</tbody></table>`;
    return months ? `<h3>Days</h3><div class="dr-days">${X.DAYS.map((r, i) => `<div><span>${i + 1}</span>${cellBtn(r[0], i < 10 || [14, 20, 24].includes(i + 1))}</div>`).join('')}</div><h3 style="margin-top:22px">Months</h3>${t}` : t;
  }
  function countSet(set) {
    const [title, , rule] = D.sets[set], a = setAcc(set);
    main.innerHTML = `${crumb('#drill-count', 'Counters and numbers')}<h1>${title}</h1><p class="lede">${ruby(rule)}</p>
      <div id="quiz"><div class="row dr-start"><button class="btn pri" id="start">Start a round</button><span class="small mute">${accText(a)}</span></div></div>
      <section id="chart"><h2>Chart</h2><p class="small mute">Tap any of them to hear it. The bold ones are the irregular ones.</p>${chart(set)}</section>`;
    $('#start').onclick = () => { $('#chart').hidden = true; main.querySelector('.lede').hidden = true; countRound([set]); window.scrollTo(0, 0); };
  }
  function countRound(sets) {
    const again = () => {
      const st = Object.fromEntries(under('n:').map(([k, s]) => [k.slice(2), s]));
      const share = sets.map(s => ({ s, w: 1 + keysIn(s).flatMap(under).filter(([, x]) => X.open(x)).length })), tot = share.reduce((a, x) => a + x.w, 0), items = [];
      const need = {}; for (let i = 0; i < 10; i++) { let r = Math.random() * tot, j = 0; while (j < share.length - 1 && (r -= share[j].w) > 0) j++; need[share[j].s] = (need[share[j].s] || 0) + 1; }
      for (const s in need) {
        const w = ['base', 'h', 'k', 's'].includes(s) ? X.whichItems(s, st, Math.floor(need[s] * 0.25)) : [];
        X.countItems(s, st, need[s] - w.length).forEach((x, k) => items.push(countQ(s, x, x.digits && k % 3 === 2)));
        w.forEach(x => items.push({ ask: 'Which counter goes with these?', show: '', sub: `<b class="dr-mean">${esc(x.t)}</b>`, big: true, o: x.o.map(id => D.counters[id][0]), a: x.o.indexOf(x.id), skill: 'vocab', keys: ['n:which:' + x.id],
          why: `<ul class="dr-notes">${x.o.map(id => `<li><b class="jp-in" lang="ja">${D.counters[id][0]}</b> <span>${esc(D.counters[id][2])}</span></li>`).join('')}</ul>`, recap: `<span class="jp">${D.counters[x.id][0]}</span><span class="small mute">${esc(x.t)}</span>` }));
      }
      round($('#quiz'), shuffle(items), { back: '#drill-count', again });
    };
    again();
  }
  function countQ(set, x, hear) {
    const okS = new Set(x.ok), rule = D.sets[set][2];
    // on a miss, only the parts that were wrong count as missed (4月20日: the day, not the month)
    const keys = (a, right) => { const ks = x.parts.map(p => ['n:' + p.key, right || (!hear && p.r.some(r => hira(a).includes(r)))]); const w = ks.filter(k => !k[1]).map(k => k[0]); return right ? { right: ks.map(k => k[0]), wrong: [] } : { right: [], wrong: w.length ? w : ks.map(k => k[0]) }; };
    const why = (a, right) => `<div class="row"><div class="sp"><span class="jp" lang="ja">${esc(x.show)}</span> <b class="jp dr-read" lang="ja">${x.ok[0]}</b></div>${sayBtn(x.ok[0])}</div>${!right && !hear && x.tell && hira(a) === x.tell[0] ? '<p>Close: this one changes sound.</p>' : ''}${x.ok.length > 1 && !hear && set !== 'time' ? `<p class="small mute"><span>Also said:</span> <span class="jp-in" lang="ja">${x.ok.slice(1, 3).join('、')}</span></p>` : ''}${right ? '' : `<p>${ruby(rule)}</p>`}`;
    const base = { skill: hear ? 'listen' : 'vocab', keys, why, recap: `<span class="jp">${esc(x.show)}　${x.ok[0]}</span>` };
    const nums = s => String(s).normalize('NFKC').replace(/[,\s円¥]/g, '').replace(/[時月.\-]/g, m => m === '月' || m === '-' ? '/' : ':').replace(/[分日]/g, '');
    if (hear) { const t = set === 'time', dt = set === 'date', f = s => t ? nums(s).replace(/^(\d{1,2}):?(\d\d)?$/, (_, h, m) => +h + ':' + (m || '00')) : nums(s); return { ...base, num: true, ask: t ? 'What time did you hear?' : dt ? 'What date did you hear?' : 'What number did you hear?', sub: x.id ? `<span class="mute">${esc(x.sub)}</span>` : '', hear: x.ok[0], hint: t ? 'Like 4:30' : dt ? 'Month/day, like 4/30' : 'In digits, like 350', valid: a => /\d/.test(a.normalize('NFKC')), check: a => f(a) === x.digits }; }
    return { ...base, ask: 'How do you read it?', show: `<span class="dr-num">${esc(x.show)}</span>`, sub: x.sub ? `<span class="mute">${esc(x.sub)}</span>` : '', say: x.ok[0], valid: a => /^[ぁ-んー]+$/.test(hira(a)), check: a => okS.has(hira(a)) };
  }

  routes.drill = arg => {
    const [kind, ...rest] = String(arg || '').split('-'), sub = rest.join('-');
    addEventListener('keydown', digit); onLeave(() => removeEventListener('keydown', digit));
    ({ conj, mix, dict, count }[kind] || hub)(sub);
  };
  return { weakest };
};
