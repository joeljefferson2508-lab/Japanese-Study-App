/* Checks data/guides.js: every Japanese snippet uses only grammar and words taught by that lesson or earlier.
   Run: NODE_PATH=<kuromoji>/node_modules node tools/guide_audit.js [lessonId,...] */
const fs = require('fs'), vm = require('vm'), path = require('path'), kuromoji = require('kuromoji');
const R = path.join(__dirname, '..') + '/', ctx = { window: {} }; vm.createContext(ctx);
for (const f of ['lessons', 'unit2a', 'unit2b', 'unit3a', 'unit3b', 'unit4a', 'unit4b', 'stories', 'sentwords']) vm.runInContext(fs.readFileSync(R + 'data/' + f + '.js', 'utf8'), ctx);
for (const f of fs.readdirSync(R + 'data').filter(f => /^guides\.js$/.test(f))) vm.runInContext(fs.readFileSync(R + 'data/' + f, 'utf8'), ctx);
vm.runInContext(fs.readFileSync(R + 'js/grammar.js', 'utf8'), ctx);
const W = ctx.window, L = W.LESSONS, G = W.GUIDES, SW = W.SENT_WORDS, idx = id => L.findIndex(l => l.id === id);
const SKIPK = ['points', 'core', 'why', 'blurb', 'tk', 'dolly', 'title', 'short', 'en', 'note', 'tip', 'table'];
const strs = (o, out = []) => { if (typeof o === 'string') { if (/\{[^|}]+\|/.test(o)) out.push(o); } else if (Array.isArray(o)) o.forEach(x => strs(x, out)); else if (o && typeof o === 'object') for (const k in o) { if (!SKIPK.includes(k)) strs(o[k], out); } return out; };
const plain = s => s.replace(/\{([^|}]+)\|[^}]+\}/g, '$1');
const known = [], known2 = []; let acc = new Set(), ment = [];
L.forEach((l, i) => { for (const s of strs(l)) for (const w of (SW[plain(s)] || [])) acc.add(w[0]); known[i] = new Set(acc); ment.push(plain([l.core || '', ...l.points, JSON.stringify(l.table || '')].join(' '))); known2[i] = ment.join(' '); });
const K = /[一-龯々]/, only = process.argv[2];
kuromoji.builder({ dicPath: path.dirname(require.resolve('kuromoji')) + '/../dict' }).build((e, tk) => {
  let bad = 0, n = 0;
  for (const id in G) {
    if (only && !only.split(',').includes(id)) continue;
    const i = idx(id); if (i < 0) { console.log('NO LESSON', id); bad++; continue; }
    const text = G[id].flat().join('\n');
    for (const q of text.match(/「[^」]+」/g) || []) { n++;
      const t = plain(q.slice(1, -1)); const nd = ctx.window.Grammar.needs(t).filter(x => idx(x.id) > i);
      if (nd.length) { bad++; console.log(`${i + 1} ${id} GRAMMAR ${t} -> ${nd.map(x => x.id + ':' + x.label).join(', ')}`); }
    }
    const segs = (text.match(/「[^」]+」/g) || []).map(q => [plain(q.slice(1, -1)), 1]).concat((text.replace(/「[^」]+」/g, '').match(/(\{[^}]+\}[ぁ-ん]*)+/g) || []).map(x => [plain(x), 0]));
    const unk = new Set();
    for (const [sg, strict] of segs) for (const w of tk.tokenize(sg)) { const lem = w.basic_form === '*' ? w.surface_form : w.basic_form; if (K.test(lem) && /名詞|動詞|形容詞|副詞/.test(w.pos) && w.pos_detail_1 !== '固有名詞' && w.pos_detail_1 !== '数' && !known[i].has(lem) && (strict || !known2[i].includes(w.surface_form))) unk.add((strict ? '!' : '') + lem); }
    if (unk.size) { bad++; console.log(`${i + 1} ${id} WORDS ${[...unk].join(' ')}`); }
  }
  console.log('snippets', n, 'issues', bad);
});
