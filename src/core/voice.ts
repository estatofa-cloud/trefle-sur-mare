/** La voix du jeu : Estelle, enregistrée à l'avance et livrée avec le jeu.
 *  La voix de l'appareil ne sert que de secours, si un enregistrement manque. */
import { plan } from './clips';
import { audio } from './sfx';
import { guarded } from './offline';

/** Phrase → [paquet, début, taille] dans public/voix/. */
type Index = Record<string, [number, number, number]>;
const BASE = `${import.meta.env.BASE_URL}voix/`;
const packs = new Map<number, Promise<ArrayBuffer>>(), sounds = new Map<string, AudioBuffer>();
let index: Index | null = null, turn = 0, timer = 0, playing: { src: AudioBufferSourceNode; gain: GainNode }[] = [];
/** Termine la phrase en cours quand une autre la remplace. */
let settle: () => void = () => {};
/** `rate` : débit de la voix de secours. Plus il est bas, plus Estelle marque ses pauses. */
/** `volume` : choisi par les parents (0 : voix coupée, le jeu garde le même rythme). */
export const voiceConfig = { rate: 0.95, volume: 1 };

const get = async (url: string) => { const r = await fetch(url); if (!r.ok) throw new Error(url); return r; };
const pack = (n: number) => {
  let p = packs.get(n);
  if (!p) { p = get(`${BASE}${n}.mp3`).then((r) => r.arrayBuffer()); p.catch(() => packs.delete(n)); packs.set(n, p); }
  return p;
};
const ready = get(`${BASE}index.json`).then((r) => r.json()).then(async (i: Index) => {
  index = i;
  // Tout est chargé en douceur, un paquet après l'autre.
  const last = Math.max(...Object.values(i).map((q) => q[0]));
  void (async () => { await guarded; for (let n = 0; n <= last; n++) await pack(n).catch(() => {}); })();
}).catch(() => {});

async function sound(ctx: AudioContext, key: string) {
  const known = sounds.get(key);
  if (known) return known;
  const [n, at, size] = index![key], b = await ctx.decodeAudioData((await pack(n)).slice(at, at + size));
  if (sounds.size > 60) sounds.delete(sounds.keys().next().value!);
  sounds.set(key, b);
  return b;
}
const late = <T>(p: Promise<T>, ms: number) => Promise.race([p, new Promise<null>((r) => setTimeout(() => r(null), ms))]);

/** Lit un texte ; la promesse se termine à la fin de la lecture (ou après un délai de secours). */
export function say(text: string): Promise<void> {
  return new Promise((resolve) => {
    stop();
    settle = resolve;
    const me = ++turn, fallback = 900 + text.length * 85;
    timer = window.setTimeout(resolve, fallback + 3500);
    void (async () => {
      if (!index) await late(ready, 2500);
      const ctx = audio();
      for (let i = 0; ctx && ctx.state !== 'running' && i < 10; i++) await new Promise((r) => setTimeout(r, 50));
      if (me !== turn) return;
      const p = index && plan(text, (k) => k in index!);
      const trace = { text, secours: false, ...p };
      if (import.meta.env.DEV) ((window as unknown as { dits: unknown[] }).dits ??= []).push(trace);
      const list = p && !p.missing.length && ctx?.state === 'running' ? await late(Promise.all(p.keys.map((k) => sound(ctx, k))).catch(() => null), 2500) : null;
      if (me !== turn) return;
      if (!ctx || !list) { trace.secours = true; device(text, me, resolve, fallback); return; }
      let at = ctx.currentTime + 0.02;
      const gap = voiceConfig.rate < 0.95 ? 0.3 : 0.16;
      for (const b of list) {
        const src = ctx.createBufferSource(), gain = ctx.createGain();
        gain.gain.value = voiceConfig.volume;
        src.buffer = b; src.connect(gain).connect(ctx.destination); src.start(at);
        playing.push({ src, gain }); at += b.duration + gap;
      }
      clearTimeout(timer);
      timer = window.setTimeout(resolve, (at - gap - ctx.currentTime) * 1000 + 60);
    })();
  });
}

function stop() {
  clearTimeout(timer);
  turn++;
  const t = audio()?.currentTime ?? 0;
  for (const { src, gain } of playing) { gain.gain.setTargetAtTime(0, t, 0.012); try { src.stop(t + 0.06); } catch { /* déjà finie */ } }
  playing = [];
  window.speechSynthesis?.cancel();
  settle();
}

/** Voix de secours : celle du téléphone. */
function device(text: string, me: number, done: () => void, fallback: number) {
  clearTimeout(timer);
  const synth = window.speechSynthesis;
  if (!synth) { timer = window.setTimeout(done, fallback); return; }
  const u = new SpeechSynthesisUtterance(text), fr = synth.getVoices().filter((v) => /^fr/i.test(v.lang));
  u.lang = 'fr-FR'; u.rate = voiceConfig.rate; u.pitch = 1.1; u.volume = voiceConfig.volume;
  u.voice = fr.find((v) => /audrey|aur[ée]lie|marie|premium|enhanced|google/i.test(v.name)) ?? fr.find((v) => /thomas|am[ée]lie/i.test(v.name)) ?? fr[0] ?? null;
  const end = () => { if (me === turn) clearTimeout(timer); done(); };
  u.onend = end;
  // Voix en panne : on laisse le temps de lire.
  u.onerror = (e) => { if (e.error === 'interrupted' || e.error === 'canceled') done(); else if (me === turn) { clearTimeout(timer); timer = window.setTimeout(done, fallback); } };
  timer = window.setTimeout(done, fallback + 2500);
  synth.speak(u);
}

export function hush() { stop(); settle = () => {}; }
document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });
