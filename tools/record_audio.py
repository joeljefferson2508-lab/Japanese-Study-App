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

# Words the voice reads differently from the app's furigana (家で as いえで, ドアが開きます as ひらきます):
# [text with {kanji|reading}, what to send to the voice instead]. The file is still named after the written sentence.
SAY = [('{開|あ}', 'あ'), ('{町|まち}', 'まち'), ('{家|うち}', 'うち'), ('{間|ま}に{合|あ}', 'まに{合|あ}'), ('{来|こ}', 'こ'),
       ('だった{日|ひ}', 'だったひ'), ('{入|はい}るが', 'はいるが'), ('{入|はい}っ', 'はいっ'),
       ('{世界中|せかいじゅう}', 'せかいじゅう'), ('{何|なん}だっけ', 'なんだっけ')]
spoken = {}

def sentence(marked: str) -> str:
    s, said = plain(marked), marked
    for a, b in SAY:
        said = said.replace(a, b)
    if plain(said) != s:
        spoken[s] = plain(said)
    return s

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
                found.append(sentence(jp))
    # practice sentences: window.DRILLS = {...}; the tested part is in [brackets]
    drills = (DATA / 'drills.js').read_text(encoding='utf-8')
    for d in json.loads(drills[drills.index('window.DRILLS'):].split('=', 1)[1].strip().rstrip(';')).values():
        found += [sentence(re.sub(r'[\[\]]', '', e[0])) for e in d['e']]
    # the drills (data/extra-drills.js): particle sentences, with the particle in [brackets], and the counter charts
    extra = (DATA / 'extra-drills.js').read_text(encoding='utf-8')
    found += [sentence(re.sub(r'[\[\]]', '', m)) for m in re.findall(r"'([^'\n]*\[[はがをにでとや]\][^'\n]*)'", extra)]
    found += [r.split('/')[0] for line in re.findall(r"'((?:[ぁ-ん/]+ ){9,}[ぁ-ん/]+)'", extra) for r in line.split(' ')]
    return list(dict.fromkeys(found))

async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--voice', default='ja-JP-NanamiNeural')
    ap.add_argument('--rate', default='-5%')
    ap.add_argument('--all', action='store_true', help='re-record everything')
    ap.add_argument('--jobs', type=int, default=4, help='how many sentences to record at once')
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
    # the audiobook recordings of Media checkpoints aren't made here: always keep them
    idx['files'].update({h: 1 for h in json.loads((ROOT / 'tools/media/recordings.json').read_text())})
    # 1 = read as written, 2 = read from the SAY spelling
    todo = [s for s in sentences() if idx['files'].get(fnv1a(s)) != (2 if s in spoken else 1)]
    print(f'{len(todo)} sentences to record with {a.voice}')
    gate, failed, n = asyncio.Semaphore(max(1, a.jobs)), [], 0

    async def record(s):
        nonlocal n
        h = fnv1a(s)
        async with gate:
            for attempt in range(4):
                try:
                    mp3 = b''.join([c['data'] async for c in edge_tts.Communicate(spoken.get(s, s), a.voice, rate=a.rate).stream() if c['type'] == 'audio'])
                    if len(mp3) < 2000:
                        raise ValueError(f'only {len(mp3)} bytes')
                    (OUT / f'{h}.mp3').write_bytes(mp3)
                    idx['files'][h] = 2 if s in spoken else 1
                    break
                except Exception as e:
                    print('  retry', s, e)
                    await asyncio.sleep(2 * 2 ** attempt)
            else:
                failed.append(s)
        n += 1
        if n % 100 == 0 or n == len(todo):
            idx_path.write_text(json.dumps(idx, ensure_ascii=False))
            print(f'  {n}/{len(todo)}', flush=True)

    await asyncio.gather(*map(record, todo))
    idx_path.write_text(json.dumps(idx, ensure_ascii=False))
    if failed:
        sys.exit(f'{len(failed)} could not be recorded; run it again to retry them: ' + ' / '.join(failed[:10]))
    print('Done. Commit the audio/ folder and push.')

if __name__ == '__main__':
    asyncio.run(main())
