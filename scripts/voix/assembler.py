"""Choisit la meilleure prise de chaque phrase.
  python assembler.py liste phrases.json dossier                 → refaire.json (phrases mal comprises)
  python assembler.py paquets phrases.json dossier public/voix   → paquets MP3 + index.json
  python assembler.py ajouter phrases.json dossier public/voix   → nouvelles phrases seulement, dans un paquet de plus"""
import glob, json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
mode, src, d = sys.argv[1:4]; L = json.load(open(src)); best = {}
for f in glob.glob(f'{d}/notes_*.jsonl'):
    take = int(f.rsplit('_', 1)[1].split('.')[0])
    for l in open(f):
        q = json.loads(l); cps = len(q['t']) / max(q['d'], .05); n = q['note'] - (.25 if len(q['t']) > 12 and not 9 < cps < 27 else 0) - (.3 if q['d'] < .25 or q['d'] > 2 + len(q['t']) / 8 else 0)
        if q['i'] not in best or n > best[q['i']][0]: best[q['i']] = (n, take, q)
if mode == 'liste':
    bad = [i for i in range(len(L)) if i not in best or best[i][0] < .85]; json.dump(bad, open(f'{d}/refaire.json', 'w'))
    print(len(best), 'contrôlées sur', len(L), '; à refaire', len(bad)); sys.exit()
out = sys.argv[4]; os.makedirs(out, exist_ok=True)
import numpy as np, scipy.io.wavfile as w
def enc(i):
    sr, a = w.read(f'{d}/{i:04d}_{best[i][1]}.wav'); a = a / 32768; e = np.abs(a); loud = np.sqrt((a[e > e.max() * .1] ** 2).mean())
    a = np.clip(a * min(.16 / max(loud, 1e-4), .95 / max(e.max(), 1e-4)), -1, 1)
    return subprocess.run(['ffmpeg', '-v', 'error', '-f', 's16le', '-ar', str(sr), '-ac', '1', '-i', '-', '-af', 'atempo=0.85', '-c:a', 'libmp3lame', '-b:a', '32k', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-'], input=(a * 32767).astype(np.int16).tobytes(), capture_output=True, check=True).stdout
old = json.load(open(f'{out}/index.json')) if mode == 'ajouter' else {}; first = max((q[0] for q in old.values()), default=-1) + 1
ids = [i for i in range(len(L)) if i in best and L[i]['key'] not in old]; index = dict(old); packs = [bytearray()]
with ThreadPoolExecutor(4) as ex:
    for i, b in zip(ids, ex.map(enc, ids)):
        if len(packs[-1]) + len(b) > 600_000: packs.append(bytearray())
        index[L[i]['key']] = [first + len(packs) - 1, len(packs[-1]), len(b)]; packs[-1] += b
if not old:
    for f in glob.glob(f'{out}/*.mp3'): os.remove(f)
for n, p in enumerate(packs): open(f'{out}/{first + n}.mp3', 'wb').write(p)
json.dump(index, open(f'{out}/index.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(index), 'phrases,', len(packs), 'paquets,', round(sum(map(len, packs)) / 1e6, 1), 'Mo ; manquantes', len([q for q in L if q['key'] not in index]))
