"""Enregistre la voix d'Estelle (Pocket TTS, Kyutai).
  python enregistrer.py phrases.json dossier modele_de_voix.wav [part] [parts] [essai]
Les phrases sont dites à la suite, comme dans une vraie lecture, puis découpées aux silences.
Reprend là où il s'est arrêté. Essai 1 et plus : refait une par une les phrases de `refaire.json`."""
import json, os, sys, time
os.environ.setdefault('HF_HUB_OFFLINE', '1')
import numpy as np, scipy.io.wavfile as w, torch
from pocket_tts import TTSModel
src, out, voix = sys.argv[1:4]; part, parts, take = (int(x) for x in (sys.argv[4:7] + ['0', '1', '0'][len(sys.argv) - 4:]))
os.makedirs(out, exist_ok=True); torch.set_num_threads(2)
L = json.load(open(src)); LEAD = 'Écoute bien.'; HOP = 240
m = TTSModel.load_model(language='french_24l', temp=[.3, .3, .5, .2][take], sampler_decode_steps=4); st = m.get_state_for_audio_prompt(voix); sr = m.sample_rate
tok = lambda s: m.flow_lm.conditioner.tokenizer(s).shape[-1]
line = lambda i: L[i]['text'].rstrip(',') + ('.' if L[i]['text'].endswith(',') else '')
def cut(a, texts):
    """Sépare les phrases : parmi les silences, garde ceux qui donnent des durées vraisemblables."""
    e = np.sqrt(np.convolve(a ** 2, np.ones(480) / 480, 'same'))[::HOP]; q = e < max(.004, e.max() * .025); on = np.where(~q)[0]
    if not len(on): return None
    lo, hi = on[0], on[-1]; gaps = []; k = lo
    while k < hi:
        if q[k]:
            j = k
            while q[j]: j += 1
            if j - k >= 8: gaps.append((k, j))
            k = j
        else: k += 1
    want = [len(t) / 17 + .15 for t in texts]; n = len(texts); G = [(lo, lo)] + gaps + [(hi, hi)]
    best = {0: (0, [])}  # indice de silence → (coût, choix)
    for s in range(n):
        nxt = {}
        for g, (c, ch) in best.items():
            for h in range(g + 1, len(G)):
                if (h == len(G) - 1) != (s == n - 1): continue
                d = (G[h][0] - G[g][1]) * HOP / sr; k = c + abs(np.log(max(d, .02) / want[s])) - (min(.8, (G[h][1] - G[h][0]) * HOP / sr) * 2.5 if s < n - 1 else 0)
                if h not in nxt or k < nxt[h][0]: nxt[h] = (k, ch + [h])
        best = nxt
    if len(G) - 1 not in best: return None
    ch = [0] + best[len(G) - 1][1]; r = []
    for s in range(n):
        A, B = G[ch[s]], G[ch[s + 1]]; x = a[max(0, A[1] * HOP - min(2900, max(480, (A[1] - A[0]) * HOP // 2))):B[0] * HOP + min(4300, max(1200, (B[1] - B[0]) * HOP // 2 if B[1] > B[0] else 4300))].copy(); f = np.linspace(0, 1, 200); x[:200] *= f; x[-600:] *= np.linspace(1, 0, 600); r.append(x)
    return r
if take: groups = [[i] for i in json.load(open(f'{out}/refaire.json'))]
else:
    groups, g, n = [], [], 0; base = tok(LEAD)
    for i in range(len(L)):
        k = tok(line(i))
        if g and (base + n + k > 48 or len(g) == 6): groups.append(g); g, n = [], 0
        g.append(i); n += k
    groups.append(g)
t = time.time(); son = c = 0
for g in groups[part::parts]:
    if all(os.path.exists(f'{out}/{i:04d}_{take}.wav') for i in g): continue
    torch.manual_seed(g[0] * 10 + take); T = [LEAD] + [line(i) for i in g]
    a = m.generate_audio(st, ' '.join(T), max_tokens=200).numpy(); son += len(a) / sr; r = cut(a, T); c += len(g)
    if not r: print('non découpé', g, flush=True); continue
    for i, x in zip(g, r[1:]):
        f = f'{out}/{i:04d}_{take}.wav'; w.write(f + '.tmp', sr, (np.clip(x, -1, 1) * 32767).astype(np.int16)); os.replace(f + '.tmp', f)
    print(c, 'phrases', round(son), 's de son en', round(time.time() - t), 's', flush=True)
print('fini', flush=True)
