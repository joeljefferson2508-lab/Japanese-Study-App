#!/usr/bin/env python3
"""Record every lesson sentence with a natural Microsoft Edge neural voice, for the app's audio/ folder.

Run on your own computer from the repository folder:
    pip install edge-tts
    python3 tools/record_audio.py            # records only sentences that don't have audio yet
    python3 tools/record_audio.py --voice ja-JP-KeitaNeural   # a male voice instead

Writes audio/<id>.mp3 and audio/index.json. The app plays these files (they work with the iPhone ringer off
and offline once played). The id is an FNV-1a hash of the sentence text, the same one js/app.js computes.
"""
import argparse, asyncio, json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / 'data'
OUT = ROOT / 'audio'

def fnv1a(text: str) -> str:
    h = 0x811c9dc5
    for b in text.encode('utf-8'):
        h ^= b
        h = (h * 0x01000193) & 0xffffffff
    return format(h, '08x')

def plain(s: str) -> str:
    return re.sub(r'\{([^|}]+)\|[^}]+\}', r'\1', s)

def sentences():
    found = []
    # ["japanese", "english"] pairs, in double or single quotes (stories.js uses single quotes)
    dq = re.compile(r'\[\s*"((?:[^"\\]|\\.)*)"\s*,\s*"(?:[^"\\]|\\.)*"\s*\]')
    sq = re.compile(r"\[\s*'((?:[^'\\]|\\.)*)'\s*,\s*'(?:[^'\\]|\\.)*'\s*\]")
    for f in sorted(DATA.glob('*.js')):
        text = f.read_text(encoding='utf-8')
        for rx in (dq, sq):
          for m in rx.finditer(text):
            jp = json.loads('"' + m.group(1).replace("\\'", "'").replace('"', '\\"') + '"') if rx is sq else json.loads('"' + m.group(1) + '"')
            if re.search(r'[぀-ヿ一-鿿]', jp) and re.search(r'[。？！?!、]|[぀-ゟ]{2}', jp):
                found.append(plain(jp))
    # practice sentences: window.DRILLS = {...}; the tested part is in [brackets]
    drills = (DATA / 'drills.js').read_text(encoding='utf-8')
    for d in json.loads(drills[drills.index('window.DRILLS'):].split('=', 1)[1].strip().rstrip(';')).values():
        found += [plain(re.sub(r'[\[\]]', '', e[0])) for e in d['e']]
    # the drills (data/extra-drills.js): particle sentences, with the particle in [brackets], and the counter charts
    extra = (DATA / 'extra-drills.js').read_text(encoding='utf-8')
    found += [plain(re.sub(r'[\[\]]', '', m)) for m in re.findall(r"'([^'\n]*\[[はがをにでとや]\][^'\n]*)'", extra)]
    found += [r.split('/')[0] for line in re.findall(r"'((?:[ぁ-ん/]+ ){9,}[ぁ-ん/]+)'", extra) for r in line.split(' ')]
    return list(dict.fromkeys(found))

async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--voice', default='ja-JP-NanamiNeural')
    ap.add_argument('--rate', default='-5%')
    ap.add_argument('--all', action='store_true', help='re-record everything')
    a = ap.parse_args()
    try:
        import edge_tts
    except ImportError:
        sys.exit('Install it first:  pip install edge-tts')
    OUT.mkdir(exist_ok=True)
    idx_path = OUT / 'index.json'
    idx = json.loads(idx_path.read_text()) if idx_path.exists() and not a.all else {'voice': a.voice, 'files': {}}
    if idx.get('voice') != a.voice:
        idx = {'voice': a.voice, 'files': {}}
    todo = [s for s in sentences() if fnv1a(s) not in idx['files']]
    print(f'{len(todo)} sentences to record with {a.voice}')
    for n, s in enumerate(todo, 1):
        h = fnv1a(s)
        for attempt in range(3):
            try:
                await edge_tts.Communicate(s, a.voice, rate=a.rate).save(str(OUT / f'{h}.mp3'))
                idx['files'][h] = 1
                break
            except Exception as e:
                print('  retry', s, e)
                await asyncio.sleep(2)
        if n % 25 == 0 or n == len(todo):
            idx_path.write_text(json.dumps(idx, ensure_ascii=False))
            print(f'  {n}/{len(todo)}')
    idx_path.write_text(json.dumps(idx, ensure_ascii=False))
    print('Done. Commit the audio/ folder and push.')

if __name__ == '__main__':
    asyncio.run(main())
