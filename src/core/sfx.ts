/** Tous les bruitages sont fabriqués en direct avec Web Audio. Seule la voix utilise des fichiers. */
let ctx: AudioContext | null = null;
let out: GainNode, volume = 1;
/** Volume des bruitages, choisi par les parents. */
export function setSfxVolume(v: number) { volume = v; if (ctx) out.gain.value = 0.5 * v; }
let engineOsc: OscillatorNode | null = null;
let engineGain: GainNode;

function unlock() {
  if (!ctx) {
    ctx = new AudioContext();
    out = ctx.createGain();
    out.gain.value = 0.5 * volume;
    out.connect(ctx.destination);
  }
  if (ctx.state !== 'running') void ctx.resume();
}
for (const e of ['pointerdown', 'pointerup', 'touchend']) addEventListener(e, unlock, { capture: true });
/** La sortie son, partagée avec la voix (null avant le premier toucher). */
export const audio = () => ctx;
document.addEventListener('visibilitychange', () => { if (document.hidden) void ctx?.suspend(); else void ctx?.resume(); });

function tone(f: number, dur: number, o: { type?: OscillatorType; vol?: number; to?: number; at?: number } = {}) {
  if (!ctx) return;
  const t = ctx.currentTime + (o.at ?? 0), osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = o.type ?? 'sine';
  osc.frequency.setValueAtTime(f, t);
  if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(o.vol ?? 0.3, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(out);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

let hiss: AudioBuffer | null = null;
function noise(dur: number, freq: number, vol = 0.2, at = 0) {
  if (!ctx) return;
  if (!hiss) {
    hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = hiss.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = ctx.currentTime + at, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = hiss;
  f.type = 'bandpass';
  f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(out);
  src.start(t, Math.random() * 0.3, dur + 0.05);
}

export const sfx = {
  pop: () => tone(420, 0.12, { to: 760, vol: 0.25 }),
  tick: (n = 0) => tone(440 * 2 ** (Math.min(n, 24) / 12), 0.16, { type: 'triangle', vol: 0.3 }),
  ok: () => [523, 659, 784].forEach((f, i) => tone(f, 0.22, { type: 'triangle', at: i * 0.09 })),
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.28, { type: 'triangle', at: i * 0.11 })),
  oops: () => tone(330, 0.35, { to: 210, type: 'sine', vol: 0.25 }),
  coin: (i = 0) => { tone(988, 0.08, { type: 'square', vol: 0.08, at: i * 0.08 }); tone(1319, 0.25, { type: 'square', vol: 0.08, at: i * 0.08 + 0.07 }); },
  cluck: () => { for (let i = 0; i < 3; i++) tone(620 + Math.random() * 120, 0.09, { type: 'sawtooth', to: 380, vol: 0.12, at: i * 0.13 }); tone(700, 0.25, { type: 'sawtooth', to: 1000, vol: 0.12, at: 0.4 }); },
  moo: () => { tone(150, 0.9, { type: 'sawtooth', to: 120, vol: 0.16 }); tone(225, 0.9, { type: 'triangle', to: 175, vol: 0.14 }); },
  baa: () => { for (let i = 0; i < 6; i++) tone(410 - i * 8, 0.09, { type: 'sawtooth', to: 370, vol: 0.11, at: i * 0.085 }); },
  oink: () => { for (const at of [0, 0.2]) { tone(190, 0.13, { type: 'sawtooth', to: 330, vol: 0.13, at }); noise(0.1, 700, 0.1, at); } },
  grind: () => noise(0.16, 500, 0.2),
  honk: () => { tone(330, 0.16, { type: 'square', vol: 0.12 }); tone(330, 0.3, { type: 'square', vol: 0.12, at: 0.2 }); tone(415, 0.3, { type: 'square', vol: 0.1, at: 0.2 }); },
  woof: () => { tone(300, 0.12, { type: 'sawtooth', to: 150, vol: 0.18 }); tone(320, 0.14, { type: 'sawtooth', to: 150, vol: 0.18, at: 0.18 }); },
  quack: () => { tone(420, 0.16, { type: 'sawtooth', to: 260, vol: 0.14 }); tone(400, 0.2, { type: 'sawtooth', to: 240, vol: 0.14, at: 0.2 }); },
  dirt: () => noise(0.14, 300, 0.25),
  seed: () => noise(0.06, 3500, 0.12),
  splash: () => noise(0.2, 1500, 0.14),
  cut: () => noise(0.1, 2400, 0.2),
  brush: () => noise(0.16, 2900, 0.18),
  buzz: () => { for (let i = 0; i < 3; i++) noise(0.09, 260 + i * 60, 0.3); },
  /** Petite berceuse pour le coucher des animaux. */
  lullaby: () => [[392, 0], [392, 0.5], [466, 1], [392, 2], [392, 2.5], [466, 3], [392, 4], [466, 4.5], [622, 5], [587, 6], [523, 7], [523, 8], [466, 9]].forEach(([f, at]) => tone(f, 1.1, { type: 'triangle', vol: 0.12, at: at * 0.55 })),
  snore: () => { tone(95, 0.8, { type: 'sawtooth', to: 130, vol: 0.07 }); tone(520, 0.7, { to: 330, vol: 0.05, at: 0.9 }); },
  /** Ronron du moteur, de 0 (à l'arrêt) à 1 (à fond). */
  engine(v: number) {
    if (!ctx) return;
    if (!engineOsc) {
      engineOsc = ctx.createOscillator();
      engineOsc.type = 'sawtooth';
      const low = ctx.createBiquadFilter(), wob = ctx.createOscillator(), wg = ctx.createGain(), am = ctx.createGain();
      low.frequency.value = 420;
      wob.frequency.value = 13;
      wg.gain.value = 0.4;
      am.gain.value = 0.6;
      engineGain = ctx.createGain();
      engineGain.gain.value = 0;
      wob.connect(wg).connect(am.gain);
      engineOsc.connect(low).connect(am).connect(engineGain).connect(out);
      engineOsc.start();
      wob.start();
    }
    engineOsc.frequency.setTargetAtTime(75 + v * 65, ctx.currentTime, 0.1);
    engineGain.gain.setTargetAtTime(v > 0.03 ? 0.05 + v * 0.07 : 0, ctx.currentTime, 0.12);
  },
};
