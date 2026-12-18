// Handwriting: draw a kana or kanji with your finger or mouse, one stroke at a time, and each stroke is checked
// against the stroke-order data (KanjiVG, data/strokes/<codepoint>.json) for shape, place, direction and order.
(function () {
  const NS = 'http://www.w3.org/2000/svg', N = 24;
  const cache = new Map();
  const file = ch => 'data/strokes/' + ch.codePointAt(0).toString(16).padStart(5, '0') + '.json';
  function load(ch) {
    if (!cache.has(ch)) cache.set(ch, fetch(file(ch)).then(r => { if (!r.ok) throw new Error('no data'); return r.json(); }).catch(e => { cache.delete(ch); throw e; }));
    return cache.get(ch);
  }
  // a hidden SVG to measure paths in
  let meas = null;
  function samplePath(d) {
    if (!meas) { meas = document.createElementNS(NS, 'svg'); meas.setAttribute('width', 0); meas.setAttribute('height', 0); meas.style.position = 'absolute'; meas.style.visibility = 'hidden'; document.body.append(meas); }
    const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); meas.append(p);
    const len = p.getTotalLength(), pts = [];
    for (let i = 0; i < N; i++) { const q = p.getPointAtLength(len * i / (N - 1)); pts.push([q.x, q.y]); }
    p.remove(); return { pts, len };
  }
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  function resample(raw) {
    const seg = [0]; for (let i = 1; i < raw.length; i++) seg.push(seg[i - 1] + dist(raw[i - 1], raw[i]));
    const len = seg[seg.length - 1], out = [];
    if (raw.length < 2 || len === 0) { for (let i = 0; i < N; i++) out.push(raw[0]); return { pts: out, len: 0 }; }
    let j = 1;
    for (let i = 0; i < N; i++) {
      const t = len * i / (N - 1); while (j < seg.length - 1 && seg[j] < t) j++;
      const a = raw[j - 1], b = raw[j], f = seg[j] === seg[j - 1] ? 0 : (t - seg[j - 1]) / (seg[j] - seg[j - 1]);
      out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
    }
    return { pts: out, len };
  }
  const avg = (u, e) => u.reduce((s, p, i) => s + dist(p, e[i]), 0) / N;
  // How well a drawn stroke fits an expected one (coordinates in the 109-unit box). Short strokes (dots) get more room.
  function fit(u, e) {
    const short = e.len < 22, tol = short ? 22 : 18;
    const d = avg(u.pts, e.pts), rev = avg(u.pts, e.pts.slice().reverse());
    const okLen = short ? u.len < 45 : u.len > e.len * 0.35 && u.len < e.len * 2.4;
    const ends = dist(u.pts[0], e.pts[0]) < (short ? 30 : 28) && dist(u.pts[N - 1], e.pts[N - 1]) < (short ? 30 : 28);
    return { ok: d < tol && okLen && ends, d, reversed: !short && rev < tol && rev < d * 0.6 && okLen };
  }
  // One practice board. opts: { mode: 'trace' | 'memory', onDone({ misses, strokes }), onStroke(ok) }
  async function board(box, ch, opts = {}) {
    box.innerHTML = '<div class="drawpad"><svg viewBox="0 0 109 109" aria-label="Drawing area"></svg></div><p class="small mute drawmsg" aria-live="polite"></p>';
    const svg = box.querySelector('svg'), msg = box.querySelector('.drawmsg');
    let paths;
    try { paths = await load(ch); } catch (e) { msg.textContent = 'No stroke data for this character.'; opts.onDone && opts.onDone(null); return {}; }
    const exp = paths.map(samplePath);
    const el = (tag, attrs, parent = svg) => { const x = document.createElementNS(NS, tag); for (const k in attrs) x.setAttribute(k, attrs[k]); parent.append(x); return x; };
    // guide lines
    el('path', { d: 'M54.5 2V107M2 54.5H107', class: 'dgrid' });
    const ghost = el('g', { class: 'dghost' }), done = el('g', { class: 'dink' }), live = el('g', { class: 'dlive' });
    paths.forEach(d => el('path', { d }, ghost));
    let k = 0, misses = 0, strokeMiss = 0, finished = false;
    const dot = el('circle', { r: 3.2, class: 'dstart' });
    const showGhost = () => { ghost.style.opacity = opts.mode === 'trace' ? '' : '0'; [...ghost.children].forEach((p, i) => p.classList.toggle('hint', i === k && strokeMiss >= 3)); if (opts.mode !== 'trace' && strokeMiss >= 3) ghost.style.opacity = '1';
      const show = !finished && (opts.mode === 'trace' || strokeMiss >= 2); dot.style.display = show ? '' : 'none'; if (exp[k]) { dot.setAttribute('cx', exp[k].pts[0][0]); dot.setAttribute('cy', exp[k].pts[0][1]); } };
    showGhost();
    const say = t => { msg.textContent = t; };
    say(opts.mode === 'trace' ? `Trace the grey strokes in order, starting at the dot. ${paths.length} stroke${paths.length === 1 ? '' : 's'}.` : `Write it from memory. ${paths.length} stroke${paths.length === 1 ? '' : 's'}.`);
    const flash = i => { const p = el('path', { d: paths[i], class: 'dflash' }, live); setTimeout(() => p.remove(), 1100); };
    const toBox = e => { const m = svg.getScreenCTM(); if (!m) return [0, 0]; const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(m.inverse()); return [q.x, q.y]; };
    let raw = null, line = null;
    svg.addEventListener('pointerdown', e => {
      if (finished) return; e.preventDefault(); svg.setPointerCapture(e.pointerId);
      raw = [toBox(e)]; line = el('polyline', { points: raw.map(p => p.join(',')).join(' '), class: 'duser' }, live);
    });
    svg.addEventListener('pointermove', e => { if (!raw) return; e.preventDefault(); const p = toBox(e); if (dist(p, raw[raw.length - 1]) > 0.8) { raw.push(p); line.setAttribute('points', raw.map(q => q.join(',')).join(' ')); } });
    const end = () => {
      if (!raw) return; const r = raw; raw = null;
      const u = resample(r);
      if (u.len < 2 && exp[k].len > 10) { line.remove(); return; } // a tap, not a stroke
      const f = fit(u, exp[k]);
      if (f.ok) {
        line.remove(); el('path', { d: paths[k] }, done); k++; strokeMiss = 0;
        opts.onStroke && opts.onStroke(true);
        if (k >= paths.length) { finished = true; showGhost(); ghost.style.opacity = '0'; say(misses ? `Done, with ${misses} slip${misses === 1 ? '' : 's'}.` : 'Clean. Every stroke right, in order.'); opts.onDone && opts.onDone({ misses, strokes: paths.length }); }
        else { say(`Stroke ${k + 1} of ${paths.length}.`); showGhost(); }
        return;
      }
      misses++; strokeMiss++;
      line.classList.add('bad'); setTimeout(() => line.remove(), 500);
      opts.onStroke && opts.onStroke(false);
      // matches a later stroke? Then it's the order that's off
      const later = exp.findIndex((x, j) => j > k && fit(u, x).ok);
      if (later > k) say(`That's stroke ${later + 1}. Stroke ${k + 1} comes first.`);
      else if (f.reversed) say('Right stroke, wrong direction. Start from the other end.');
      else say(strokeMiss >= 3 ? 'Follow the highlighted stroke.' : strokeMiss === 2 ? 'Start at the dot. Here is the stroke.' : 'Not quite. Try that stroke again.');
      if (strokeMiss === 2) flash(k);
      showGhost();
    };
    svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', () => { if (line) line.remove(); raw = null; });
    return {
      // play every stroke in order
      demo() { live.innerHTML = ''; paths.forEach((d, i) => { const p = el('path', { d, class: 'ddemo' }, live); const L = exp[i].len + 1; p.style.strokeDasharray = L; p.style.strokeDashoffset = L; p.style.animationDelay = (i * 0.55) + 's'; }); setTimeout(() => { if (live.isConnected) live.querySelectorAll('.ddemo').forEach(p => p.remove()); }, paths.length * 550 + 1400); },
      hint() { if (!finished) { strokeMiss = Math.max(strokeMiss, 2); flash(k); showGhost(); } },
      strokes: paths.length
    };
  }
  const has = ch => fetch(file(ch), { method: 'HEAD' }).then(r => r.ok).catch(() => false);
  window.Draw = { load, board, has };
})();
