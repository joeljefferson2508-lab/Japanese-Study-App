"""Writes data/strokes/<codepoint>.json (the stroke paths of one character, in stroke order, 109x109 box) for
handwriting practice: hiragana, katakana, every Jouyou and Jinmeiyou kanji, and any other kanji the app's data uses.
Stroke data: KanjiVG (c) Ulrich Apel, CC BY-SA 3.0 (npm pack @madcat/kanjivg). Kanji list: KANJIDIC2 grades.
   python3 tools/strokes.py <kanjivg dist/main folder> <jamdict.db>"""
import sys, os, re, json, sqlite3, glob
src, db = sys.argv[1], sys.argv[2]
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
out = os.path.join(root, 'data', 'strokes'); os.makedirs(out, exist_ok=True)
chars = set(chr(c) for c in list(range(0x3041, 0x3094)) + list(range(0x30a1, 0x30f7)) + [0x30fc])
c = sqlite3.connect(db)
for lit, g in c.execute('select literal, grade from character'):
    if g and g.isdigit() and 1 <= int(g) <= 10: chars.add(lit)
for f in glob.glob(os.path.join(root, 'data', '*.js')):
    chars.update(re.findall(r'[\u4e00-\u9fff]', open(f, encoding='utf8').read()))
n = 0
for ch in sorted(chars):
    p = os.path.join(src, '%05x.svg' % ord(ch))
    if not os.path.exists(p): continue
    d = re.findall(r'<path[^>]*\sd="([^"]+)"', open(p, encoding='utf8').read())
    if not d: continue
    json.dump(d, open(os.path.join(out, '%05x.json' % ord(ch)), 'w'), separators=(',', ':')); n += 1
# all of them in one file, which js/offline.js saves on phones. After a change, raise its ?v= in js/offline.js.
json.dump({os.path.basename(f)[:-5]: json.load(open(f)) for f in sorted(glob.glob(os.path.join(out, '*.json')))}, open(out + '.json', 'w'), separators=(',', ':'))
print(n, 'characters')
