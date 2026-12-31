/** Sauvegarde automatique, uniquement sur l'appareil. */
import { newProfile, type Profile } from './state';

const KEY = 'trefle-sur-mare-v1';
/** 1 : normal, 0.45 : doux, 0 : coupé. */
interface Settings { voice: number; sfx: number }
interface Save { profiles: (Profile | null)[]; settings: Settings }
const SETTINGS: Settings = { voice: 1, sfx: 1 };

function load(): Save {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '') as Save;
    return {
      profiles: [0, 1].map((i) => {
        const p = raw.profiles?.[i];
        // Complète les champs absents d'une ancienne version, sans rien perdre.
        if (!p) return null;
        const base = newProfile(p.name, p.avatar, p.level);
        return { ...base, ...p, stock: { ...base.stock, ...p.stock }, skills: { ...base.skills, ...p.skills }, pens: { ...base.pens, ...p.pens }, field: { ...base.field, ...p.field }, play: { ...base.play, ...p.play } };
      }),
      settings: { ...SETTINGS, ...raw.settings },
    };
  } catch {
    return { profiles: [null, null], settings: { ...SETTINGS } };
  }
}

export const save: Save = load();
let current = 0;
export const slot = () => current;

export const me = (): Profile => save.profiles[current]!;
export const select = (i: number) => { current = i; };
export const hasProfile = () => !!save.profiles[current];

export function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // Mémoire pleine ou navigation privée : on continue à jouer sans sauvegarder.
  }
}

addEventListener('pagehide', persist);
document.addEventListener('visibilitychange', () => { if (document.hidden) persist(); });
