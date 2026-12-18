"""Exports JMdict (from the jamdict-data package's jamdict.db) to a compact JSON-lines file for tools/glossary.js.
   pip download --no-deps jamdict-data ; unpack; xz -d jamdict.db.xz
   python3 tools/jmdict_export.py path/to/jamdict.db /tmp/jmdict.jsonl
Each line: {"k": [kanji forms], "r": [readings], "p": priority (0-2), "uk": usually kana, "g": [[glosses of a sense], ...]}
JMdict is (c) the Electronic Dictionary Research and Development Group, CC BY-SA 4.0."""
import sqlite3, json, sys
db, out = sys.argv[1], sys.argv[2]
c = sqlite3.connect(db)
def rows(q, *a): return [r[0] for r in c.execute(q, a)]
kan, kana, pri, sense, gloss, misc = {}, {}, {}, {}, {}, {}
for i, t in c.execute('select idseq, text from Kanji'): kan.setdefault(i, []).append(t)
for i, t in c.execute('select idseq, text from Kana'): kana.setdefault(i, []).append(t)
for i, t in c.execute('select j.idseq, k.text from KJP k join Kanji j on k.kid = j.id union all select j.idseq, k.text from KNP k join Kana j on k.kid = j.id'):
    if t in ('ichi1', 'news1', 'spec1', 'gai1'): pri[i] = 2
    elif pri.get(i, 0) < 1: pri[i] = 1
for s, i in c.execute('select id, idseq from Sense order by id'): sense.setdefault(i, []).append(s)
for s, t in c.execute("select sid, text from SenseGloss where lang = 'eng'"): gloss.setdefault(s, []).append(t)
for s, t in c.execute('select sid, text from misc'): misc.setdefault(s, []).append(t)
with open(out, 'w', encoding='utf8') as f:
    for i, in c.execute('select idseq from Entry'):
        ss = sense.get(i, [])
        uk = any('usually written using kana' in m for m in misc.get(ss[0], [])) if ss else False
        g = [gloss.get(s, [])[:3] for s in ss[:2] if gloss.get(s)]
        if not g: continue
        f.write(json.dumps({'k': kan.get(i, []), 'r': kana.get(i, []), 'p': pri.get(i, 0), 'uk': uk, 'g': g}, ensure_ascii=False) + '\n')
