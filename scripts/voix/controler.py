"""Réécoute chaque prise avec une reconnaissance vocale et note l'écart avec le texte.
python controler.py phrases.json dossier modele_whisper [part] [parts] [essai]"""
import json, os, re, sys, unicodedata, difflib, time
import numpy as np, scipy.io.wavfile as w, scipy.signal as sg, sherpa_onnx
src, out, mod = sys.argv[1:4]; part, parts, take = (int(x) for x in (sys.argv[4:7] + ['0', '1', '0'][len(sys.argv) - 4:]))
L = json.load(open(src))
U = 'zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize'.split(); T = ['', 'dix', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre-vingt', 'quatre-vingt']
def fr(n):
    if n < 17: return U[n]
    if n < 20: return 'dix-' + U[n - 10]
    if n >= 1000: return (fr(n // 1000) + ' ' if n >= 2000 else '') + 'mille' + (' ' + fr(n % 1000) if n % 1000 else '')
    if n >= 100: return (fr(n // 100) + ' ' if n >= 200 else '') + 'cent' + (' ' + fr(n % 100) if n % 100 else '')
    d = n // 10; b = d - 1 if d in (7, 9) else d; u = n - b * 10
    return T[d] if not u else T[d] + (' et ' if u in (1, 11) and n < 80 else '-') + fr(u)
def norm(s):
    s = re.sub(r'(\d) (\d{3})', r'\1\2', s.lower().replace('€', ' euros').replace('œ', 'oe')); s = re.sub(r'\d+', lambda m: ' ' + fr(int(m[0]) % 1000000) + ' ', s)
    s = ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c)); s = re.sub(r'[^a-z]+', ' ', s).strip()
    return re.sub(r'(?<=\w\w)(s|x|e|es|ent)\b', '', s).replace(' ', '')
r = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=f'{mod}/base-encoder.int8.onnx', decoder=f'{mod}/base-decoder.int8.onnx', tokens=f'{mod}/base-tokens.txt', language='fr', task='transcribe', num_threads=2)
R2 = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=f'{mod}/base-encoder.onnx', decoder=f'{mod}/base-decoder.onnx', tokens=f'{mod}/base-tokens.txt', language='fr', task='transcribe', num_threads=2)
AVANT = 'Regarde bien, je te montre !'; guide = w.read(f"{out}/{next(i for i, q in enumerate(L) if q['text'] == AVANT):04d}_0.wav")[1] / 32768
def ecoute(rec, a):
    s = rec.create_stream(); s.accept_waveform(16000, np.pad(sg.resample_poly(a, 2, 3), 4800).astype(np.float32)); rec.decode_stream(s); return s.result.text
def accord(t, h): return difflib.SequenceMatcher(None, norm(t), h).ratio()
def en_contexte(t, a):
    """Une phrase très courte se comprend mal toute seule : on la réécoute après une autre, comme dans le jeu."""
    z = np.zeros(9600); h = ecoute(R2, np.concatenate([guide, z, a, z])); n, g = norm(h), norm(AVANT)
    k = max(range(len(g) - 6, len(g) + 7), key=lambda k: difflib.SequenceMatcher(None, g, n[:k]).ratio() - abs(k - len(g)) * .001)
    return accord(t, n[k:]), h
dest = f'{out}/notes_{part}_{take}.jsonl'; seen = {}
if os.path.exists(dest):
    for l in open(dest): q = json.loads(l); seen[q['i']] = q
end = time.time() + float(os.environ.get('SECS', 1e9)); redo = f'{out}/refaire.json'; ids = json.load(open(redo)) if take else range(len(L)); n = 0
with open(dest, 'a') as o:
    for i in list(ids)[part::parts]:
        f = f'{out}/{i:04d}_{take}.wav'; q = seen.get(i)
        if not os.path.exists(f) or (q and (q['note'] >= .85 or 'c' in q)): continue
        if time.time() > end: break
        sr, a = w.read(f); a = a / 32768; d = len(a) / sr; t = L[i]['text']
        h = q['h'] if q else ecoute(r, a); note = accord(t, norm(h)); c = None
        if note < .85: c, h2 = en_contexte(t, a); note, h = max((note, h), (c, h2)); n += 1
        o.write(json.dumps({'i': i, 'note': round(note, 3), 'd': round(d, 2), 'cps': round(len(t) / d, 1), 't': t, 'h': h, **({} if c is None else {'c': round(c, 3)})}, ensure_ascii=False) + '\n'); o.flush()
print('réécoutées en contexte', n)
