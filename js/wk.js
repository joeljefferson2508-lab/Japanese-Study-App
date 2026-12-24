// WaniKani API v2 client, local cache (IndexedDB) and answer checking.
// The API token lives only in this browser's storage. It is never sent anywhere but api.wanikani.com.
(function () {
  const API = 'https://api.wanikani.com/v2/';
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
    del(k) { try { localStorage.removeItem(k); } catch {} }
  };

  // ---- tiny IndexedDB key/value store ----
  let dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise((res, rej) => {
      if (!('indexedDB' in window)) return rej(new Error('no indexedDB'));
      const r = indexedDB.open('jhub', 1);
      r.onupgradeneeded = () => { r.result.createObjectStore('subjects', { keyPath: 'id' }); r.result.createObjectStore('assignments', { keyPath: 'id' }); };
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
    return dbp;
  }
  async function putAll(store, items) {
    const d = await db();
    await new Promise((res, rej) => { const t = d.transaction(store, 'readwrite'); const s = t.objectStore(store); items.forEach(i => s.put(i)); t.oncomplete = res; t.onerror = () => rej(t.error); });
  }
  async function getAll(store) {
    const d = await db();
    return new Promise((res, rej) => { const r = d.transaction(store).objectStore(store).getAll(); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  }
  async function clearAll() { const d = await db(); for (const s of ['subjects', 'assignments']) await new Promise(r => { const t = d.transaction(s, 'readwrite'); t.objectStore(s).clear(); t.oncomplete = r; }); }

  // ---- API ----
  const token = () => LS.get('wk.token', '');
  async function call(path, opts = {}) {
    const url = path.startsWith('http') ? path : API + path;
    for (let attempt = 0; attempt < 3; attempt++) {
      const r = await fetch(url, { ...opts, headers: { Authorization: 'Bearer ' + token(), 'Wanikani-Revision': '20170710', 'Content-Type': 'application/json', ...(opts.headers || {}) } });
      if (r.status === 429) { const reset = +r.headers.get('RateLimit-Reset') * 1000; await new Promise(z => setTimeout(z, Math.max(1000, Math.min(60000, reset - Date.now())))); continue; }
      if (r.status === 401) throw new Error('WaniKani rejected the API token. Check it in Settings.');
      if (!r.ok) { let m = r.status + ''; try { m = (await r.json()).error || m; } catch {} throw new Error('WaniKani error: ' + m); }
      return r.json();
    }
    throw new Error('WaniKani is rate limiting. Try again in a minute.');
  }
  async function collect(path, onPage) {
    let url = path, out = [];
    while (url) { const j = await call(url); out = out.concat(j.data); onPage && onPage(out.length, j.total_count); url = j.pages && j.pages.next_url; }
    return out;
  }

  const W = {
    user: LS.get('wk.user', null),
    subjects: new Map(), assignments: new Map(),
    ready: false, syncing: false, lastSync: LS.get('wk.lastSync', null),
    hasToken: () => !!token(),
    setToken(t) { LS.set('wk.token', t.trim()); },
    async disconnect() { LS.del('wk.token'); LS.del('wk.user'); LS.del('wk.lastSync'); LS.del('wk.subjSync'); LS.del('wk.asgSync'); LS.del('wk.rsSync'); LS.del('wk.rstats'); W.user = null; W.subjects.clear(); W.assignments.clear(); try { await clearAll(); } catch {} },

    async loadCache() {
      try {
        (await getAll('subjects')).forEach(s => W.subjects.set(s.id, s));
        (await getAll('assignments')).forEach(a => W.assignments.set(a.id, a));
      } catch {}
      W.ready = W.subjects.size > 0;
    },

    // Incremental sync: only what changed since last time.
    async sync(progress = () => {}) {
      if (!token() || W.syncing) return;
      W.syncing = true;
      try {
        progress('Checking your account…');
        const u = await call('user'); W.user = u.data; LS.set('wk.user', W.user);
        const subjSince = LS.get('wk.subjSync', null), asgSince = LS.get('wk.asgSync', null);
        const started = new Date().toISOString();
        const subjects = await collect('subjects' + (subjSince ? '?updated_after=' + subjSince : ''), (n, t) => progress(`Downloading subjects ${n} / ${t}`));
        const slim = subjects.map(s => ({ id: s.id, object: s.object, data: s.data }));
        if (slim.length) await putAll('subjects', slim).catch(() => {});
        slim.forEach(s => W.subjects.set(s.id, s));
        LS.set('wk.subjSync', started);
        const asg = await collect('assignments' + (asgSince ? '?updated_after=' + asgSince : ''), (n, t) => progress(`Downloading your progress ${n} / ${t}`));
        const aslim = asg.map(a => ({ id: a.id, data: a.data }));
        if (aslim.length) await putAll('assignments', aslim).catch(() => {});
        aslim.forEach(a => W.assignments.set(a.id, a));
        LS.set('wk.asgSync', started);
        // review statistics, for finding leeches (items you keep getting wrong)
        try {
          const rsSince = LS.get('wk.rsSync', null), rs = LS.get('wk.rstats', {});
          const st = await collect('review_statistics' + (rsSince ? '?updated_after=' + rsSince : ''), (n, t) => progress(`Downloading your accuracy ${n} / ${t}`));
          st.forEach(r => { const d = r.data, inc = d.meaning_incorrect + d.reading_incorrect; if (inc) rs[d.subject_id] = [inc, Math.min(d.meaning_current_streak, d.reading_current_streak), d.percentage_correct]; else delete rs[d.subject_id]; });
          LS.set('wk.rstats', rs); LS.set('wk.rsSync', started);
        } catch {}
        W.lastSync = Date.now(); LS.set('wk.lastSync', W.lastSync);
        W.ready = true;
      } finally { W.syncing = false; }
    },

    // Leeches: items you've missed many times and keep slipping on (not burned). Score = misses / streak^1.5.
    leeches(n = 20) {
      const rs = LS.get('wk.rstats', {}), bySub = new Map([...W.assignments.values()].map(a => [a.data.subject_id, a]));
      return Object.entries(rs).map(([sid, [inc, streak, pc]]) => ({ s: W.subjects.get(+sid), a: bySub.get(+sid), inc, pc, score: inc / Math.pow(Math.max(1, streak), 1.5) }))
        .filter(x => x.s && x.a && x.a.data.srs_stage >= 1 && x.a.data.srs_stage <= 8 && W.visible(x.a) && x.inc >= 3 && x.score >= 1)
        .sort((p, q) => q.score - p.score).slice(0, n);
    },
    updateAssignment(a) { const s = { id: a.id, data: a.data }; W.assignments.set(a.id, s); putAll('assignments', [s]).catch(() => {}); if (W.onItem) W.onItem(s); },

    // ---- derived data ----
    visible(a) { const s = W.subjects.get(a.data.subject_id); return s && !s.data.hidden_at && !a.data.hidden; },
    lessonQueue() {
      const order = { radical: 0, kanji: 1, vocabulary: 2, kana_vocabulary: 2 };
      return [...W.assignments.values()].filter(a => a.data.srs_stage === 0 && a.data.unlocked_at && !a.data.started_at && W.visible(a))
        .map(a => ({ a, s: W.subjects.get(a.data.subject_id) }))
        .sort((x, y) => x.s.data.level - y.s.data.level || order[x.s.object] - order[y.s.object] || x.s.data.lesson_position - y.s.data.lesson_position);
    },
    reviewQueue(now = Date.now()) {
      return [...W.assignments.values()].filter(a => a.data.srs_stage >= 1 && a.data.srs_stage <= 8 && a.data.available_at && Date.parse(a.data.available_at) <= now && W.visible(a))
        .map(a => ({ a, s: W.subjects.get(a.data.subject_id) }));
    },
    forecast(hours = 24) {
      const now = Date.now(), slots = Array(hours).fill(0);
      for (const a of W.assignments.values()) {
        if (!(a.data.srs_stage >= 1 && a.data.srs_stage <= 8) || !a.data.available_at || !W.visible(a)) continue;
        const t = Date.parse(a.data.available_at); if (t <= now) continue;
        const h = Math.floor((t - now) / 3600000); if (h < hours) slots[h]++;
      }
      return slots;
    },
    stageCounts() {
      const c = { apprentice: 0, guru: 0, master: 0, enlightened: 0, burned: 0 };
      for (const a of W.assignments.values()) { const s = a.data.srs_stage; if (!W.visible(a) || !s) continue; if (s <= 4) c.apprentice++; else if (s <= 6) c.guru++; else if (s === 7) c.master++; else if (s === 8) c.enlightened++; else c.burned++; }
      return c;
    },
    levelProgress() {
      const lvl = W.user && W.user.level; if (!lvl) return null;
      const kanji = [...W.subjects.values()].filter(s => s.object === 'kanji' && s.data.level === lvl && !s.data.hidden_at);
      const byS = new Map([...W.assignments.values()].map(a => [a.data.subject_id, a]));
      const passed = kanji.filter(k => { const a = byS.get(k.id); return a && a.data.passed_at; }).length;
      return { level: lvl, passed, total: kanji.length, need: Math.ceil(kanji.length * 0.9) };
    },
    // Characters of kanji / vocab the learner has reached at least `minStage` on.
    known(minStage = 5) {
      const kanji = new Set(), vocab = new Set();
      for (const a of W.assignments.values()) {
        if ((a.data.srs_stage || 0) < minStage) continue;
        const s = W.subjects.get(a.data.subject_id); if (!s || !s.data.characters) continue;
        if (s.object === 'kanji') kanji.add(s.data.characters);
        else if (s.object.includes('vocabulary')) vocab.add(s.data.characters);
      }
      return { kanji, vocab };
    },
    // Context sentences from vocab the learner has reached `minStage` on.
    contextSentences(minStage = 5) {
      const out = [];
      for (const a of W.assignments.values()) {
        if ((a.data.srs_stage || 0) < minStage) continue;
        const s = W.subjects.get(a.data.subject_id);
        if (!s || !s.object.includes('vocabulary') || !s.data.context_sentences) continue;
        s.data.context_sentences.forEach(c => out.push({ jp: c.ja, en: c.en, word: s.data.characters, level: s.data.level }));
      }
      return out;
    },

    // ---- writes ----
    async startAssignment(id) { const j = await call(`assignments/${id}/start`, { method: 'PUT', keepalive: true, body: JSON.stringify({ assignment: {} }) }); W.updateAssignment(j); return j; },
    async submitReview(assignmentId, wrongMeaning, wrongReading) {
      const j = await call('reviews', { method: 'POST', keepalive: true, body: JSON.stringify({ review: { assignment_id: assignmentId, incorrect_meaning_answers: wrongMeaning, incorrect_reading_answers: wrongReading } }) });
      const upd = j.resources_updated && j.resources_updated.assignment; if (upd) W.updateAssignment(upd);
      return j;
    }
  };

  // ---- answer checking ----
  const norm = s => s.toLowerCase().normalize('NFKC').replace(/[\s\-.'’,!?()]/g, '');
  // edit distance where swapping two neighbouring letters counts as one typo
  function lev(a, b) {
    const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
    const d = Array.from({ length: m + 1 }, (_, i) => { const r = new Array(n + 1).fill(0); r[0] = i; return r; });
    for (let j = 0; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[m][n];
  }
  // forgiving form of a meaning: no "to " / "a " / "the " in front, no trailing plural s
  const loose = s => norm(s.toLowerCase().replace(/^\s*(to|a|an|the)\s+/, '')).replace(/(?<=..)(es|s)$/, '');
  // how many typos a meaning of this length tolerates (a little more forgiving than WaniKani)
  const tolFor = len => len <= 2 ? 0 : len <= 4 ? 1 : len <= 7 ? 2 : len <= 12 ? 3 : Math.floor(len / 4);
  // returns {ok, close, other} other = valid but not-accepted reading (ask again, no penalty)
  W.check = function (subject, kind, answer) {
    const d = subject.data;
    if (kind === 'meaning') {
      const a = norm(answer); if (!a) return { empty: true };
      // typed the reading instead of the meaning (in kana, or romaji that spells a reading): try again
      // but a meaning spelled the same as the reading (寿司 = sushi, 忍者 = ninja) is a right answer, so check meanings first
      const good = d.meanings.map(m => m.meaning).concat((d.auxiliary_meanings || []).filter(m => m.type === 'whitelist').map(m => m.meaning));
      const bad = (d.auxiliary_meanings || []).filter(m => m.type === 'blacklist').map(m => norm(m.meaning));
      if (bad.includes(a)) return { ok: false };
      const la = loose(answer);
      if (!/[぀-ヿ一-龯]/.test(answer)) {
        for (const g of good) if (norm(g) === a) return { ok: true };
        for (const g of good) if (loose(g) === la) return { ok: true };
      }
      const asKana = Kana.kataToHira(Kana.toKana(answer.trim().toLowerCase(), true));
      if (/[぀-ヿ一-龯]/.test(answer) || (d.readings || []).some(r => Kana.kataToHira(r.reading) === asKana)) return { retry: 'We want the meaning, not the reading.' };
      // typos: compare loosely, and don't accept something that is exactly another word's blacklisted meaning
      // a real word with its own meaning elsewhere on WaniKani (cat for car) is a different answer, not a typo
      if (!W._meanings || W._meanings.size0 !== W.subjects.size) { W._meanings = new Set(); W._meanings.size0 = W.subjects.size; for (const x of W.subjects.values()) for (const mm of x.data.meanings || []) W._meanings.add(loose(mm.meaning)); }
      if (W._meanings.has(la)) return { ok: false };
      const sorted = x => [...x].sort().join('');
      for (const g of good) { const n = loose(g); const d = lev(la, n); if (n.length <= 3 ? d === 1 && sorted(la) === sorted(n) : d <= tolFor(n.length)) return { ok: true, close: true }; }
      return { ok: false };
    }
    // typed the meaning instead of the reading: try again
    // unless the romaji also spells an accepted reading (sushi for すし)
    const m = norm(answer);
    const asRead = Kana.kataToHira(Kana.toKana(answer.trim().toLowerCase(), true));
    if (m && !(d.readings || []).some(r => r.accepted_answer && Kana.kataToHira(r.reading) === asRead) && d.meanings.concat((d.auxiliary_meanings || []).filter(x => x.type === 'whitelist')).some(x => norm(x.meaning) === m)) return { retry: 'We want the reading, not the meaning.' };
    const a = Kana.kataToHira(Kana.toKana(answer.trim(), true)); if (!a) return { empty: true };
    const rs = d.readings || [];
    if (rs.some(r => r.accepted_answer && Kana.kataToHira(r.reading) === a)) return { ok: true };
    // anything but kana and the long-vowel mark ー (letters, digits, symbols, spaces, kanji) is a slip, not an answer
    if (/[^ぁ-ゖー]/.test(a)) return { invalid: true };
    if (rs.some(r => Kana.kataToHira(r.reading) === a)) return { other: true };
    // vocab answered with one of its kanji's readings, or kanji answered with a vocab reading: try again
    const rel = subject.object === 'vocabulary' ? d.component_subject_ids : subject.object === 'kanji' ? d.amalgamation_subject_ids : null;
    if (rel && W.subjects && rel.some(id => { const x = W.subjects.get(id); return x && (x.data.readings || []).some(r => Kana.kataToHira(r.reading) === a); }))
      return { retry: subject.object === 'vocabulary' ? "That's the kanji reading. We want the vocabulary reading." : "That's a vocabulary reading. We want the kanji reading." };
    return { ok: false };
  };
  W.LS = LS;
  window.WK = W;
})();
