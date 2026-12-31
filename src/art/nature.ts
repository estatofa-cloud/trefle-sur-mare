/** Étape 3 : saisons, météo, légumes de saison et autocollants. */
import { INK, type Pen } from './pen';

/** Couleurs du paysage : printemps, été, automne, hiver. */
interface Land { base: string; light: string; dark: string; tuft: string; bloom: [string, string]; road: [string, string, string]; sky: [number, number]; hill: number; floor: number }
export const LAND: Land[] = [
  { base: '#8ed653', light: '#99df60', dark: '#83cc49', tuft: '#5fae36', bloom: ['#fff', '#ffb3d1'], road: ['#c99a5e', '#e8c48c', '#f3d9ab'], sky: [0x9fe3f7, 0xe3f8ff], hill: 0x7ac943, floor: 0xe8c48c },
  { base: '#b4d84c', light: '#c6e35f', dark: '#a5ca3f', tuft: '#86a92c', bloom: ['#ffd44d', '#ef4b3a'], road: ['#d1a05a', '#f0cd8e', '#f9e2b4'], sky: [0x6fcdf5, 0xfff3c9], hill: 0x9fc93c, floor: 0xf0cd8e },
  { base: '#d8b858', light: '#e4c66b', dark: '#c9a548', tuft: '#a98432', bloom: ['#ef7a3a', '#c9492c'], road: ['#b5834c', '#d9ae78', '#e8c597'], sky: [0xb7cfe0, 0xffe3bd], hill: 0xcf9a3c, floor: 0xd9ae78 },
  { base: '#eaf3fa', light: '#f7fbff', dark: '#d8e7f3', tuft: '#b4cde0', bloom: ['#fff', '#c9e2f5'], road: ['#b8a890', '#d9ccb8', '#ece3d5'], sky: [0xb9d3ea, 0xf3f8fd], hill: 0xe4eff8, floor: 0xe2dccf },
];

/** Arbre selon la saison, cadre 140 × 172. `fruit` : couleur des fruits d'été. */
export function treeIn(k: Pen, s: number, fruit: string) {
  k.ell(70, 160, 42, 9, 'rgba(60,40,20,.2)', 0, null);
  k.p('M58 160 L62 104 L78 104 L84 160Z', '#8f5b2e');
  if (s === 3) {
    for (const lw of [11, 5]) k.p('M70 112 L70 40 M70 92 L34 56 M70 84 L106 46 M50 72 L44 40 M90 64 L92 30 M70 60 L56 26', null, lw === 11 ? INK : '#8f5b2e', lw);
    for (const [x, y, w] of [[34, 52, 14], [106, 42, 14], [44, 36, 11], [92, 26, 11], [58, 22, 11], [70, 38, 9]]) k.ell(x, y, w, 6.5, '#fff', 0, INK, 3);
    k.ell(71, 160, 30, 8, '#fff', 0, null);
    return;
  }
  const [leaf, shine] = [['#7ccf5a', '#b6eb9a'], ['#58b947', '#9be07a'], [fruit === '#ef4b3a' ? '#ef7a3a' : '#f0b32e', '#ffd98a']][s];
  k.p('M20 92 Q2 70 24 54 Q22 24 54 24 Q72 4 94 22 Q124 26 120 56 Q138 76 116 94 Q104 114 78 106 Q48 120 20 92Z', leaf);
  k.p('M34 58 Q38 36 60 36', null, shine, 7);
  const spots = [[44, 78], [70, 58], [98, 72], [78, 90], [92, 42], [52, 46]];
  if (s === 0) for (const [x, y] of spots) { for (let a = 0; a < 5; a++) k.circ(x + Math.cos(a * 1.257) * 5.5, y + Math.sin(a * 1.257) * 5.5, 4.6, '#ffc4dc', INK, 1.8); k.circ(x, y, 3.4, '#ffd44d', null); }
  if (s === 1) for (const [x, y] of spots.slice(0, 5)) k.circ(x, y, 7, fruit, INK, 3);
  if (s === 2) for (const [x, y, r] of [[30, 150, 0.4], [104, 152, -0.5], [50, 160, 1], [88, 164, 0.2]]) k.ell(x, y, 8, 4.5, leaf, r, INK, 2.2);
}

// ---------- Légumes ----------
const leafy = (k: Pen, x: number, y: number, s: number, c = '#5cc040') => k.at(x, y, s, () => k.p('M0 0 Q-20 -10 -17 -34 Q-2 -28 0 -10 Q-4 -40 6 -50 Q14 -34 3 -10 Q8 -28 22 -30 Q20 -10 0 0Z', c, INK, 3.4));
/** 70 × 86 */
export function radis(k: Pen) { leafy(k, 34, 44, 0.82); for (const [x, y] of [[20, 58], [48, 58], [34, 64]]) { k.line(`M${x} ${y + 12} q1 8 5 11`, INK, 3); k.p(`M${x} ${y - 15} Q${x + 15} ${y - 13} ${x + 13} ${y} Q${x + 10} ${y + 12} ${x} ${y + 16} Q${x - 10} ${y + 12} ${x - 13} ${y} Q${x - 15} ${y - 13} ${x} ${y - 15}Z`, '#f0407a', INK, 3); k.p(`M${x - 7} ${y + 9} Q${x} ${y + 6} ${x + 7} ${y + 9} Q${x + 3} ${y + 15} ${x} ${y + 15} Q${x - 4} ${y + 14} ${x - 7} ${y + 9}Z`, '#fff', null); } k.line('M20 42 L48 42', '#ffd44d', 5); }
/** 70 × 66 */
export function tomate(k: Pen) { k.p('M35 18 Q56 6 64 28 Q68 58 35 62 Q2 58 6 28 Q14 6 35 18Z', '#ef3e2e'); k.ell(18, 30, 4.5, 8, 'rgba(255,255,255,.65)', 0.3, null); k.p('M35 20 L18 20 L28 14 L22 6 L33 10 L36 2 L40 10 L50 6 L44 14 L54 19Z', '#4c9a2a', INK, 3); }
/** 84 × 74 */
export function citrouille(k: Pen) { k.ell(22, 46, 18, 23, '#f08a24').ell(62, 46, 18, 23, '#f08a24').ell(42, 46, 19, 25, '#ff9f38'); k.p('M36 22 Q36 10 28 6 L40 3 Q46 12 47 22Z', '#4c9a2a', INK, 3.4); k.ell(35, 38, 4, 9, 'rgba(255,255,255,.5)', 0.2, null); }
/** 60 × 98 */
export function poireau(k: Pen) { k.p('M24 48 Q8 30 6 6 Q22 14 29 34 Q30 14 32 3 Q42 16 37 36 Q44 18 56 12 Q54 34 38 50Z', '#4c9a2a', INK, 3.4); k.p('M23 44 L38 44 L37 82 Q30 90 24 82Z', '#fff'); k.p('M23 44 L38 44 L37.5 60 L23.5 60Z', '#b6eb9a', null); k.line('M30 88 l-7 7 M31 88 l0 8 M32 88 l7 6', INK, 2.6); }
/** Plants mûrs, cadre 84 × 110, pied en bas. */
export function ripe(k: Pen, kind: 'radis' | 'tomate' | 'citrouille' | 'poireau') {
  if (kind === 'radis') for (const [x, y] of [[18, 74], [48, 72], [70, 84], [26, 102], [54, 104]]) { leafy(k, x, y - 6, 0.6); k.ell(x, y - 4, 9, 7, '#f0407a', 0, INK, 2.6); }
  if (kind === 'poireau') for (const [x, y] of [[18, 80], [42, 74], [66, 82], [28, 106], [56, 106]]) k.at(x, y, 0.62, () => { k.c.translate(-30, -72); poireau(k); });
  if (kind === 'tomate') for (const [x, y] of [[24, 100], [60, 104]]) { k.line(`M${x} ${y} L${x} ${y - 60}`, '#8f5b2e', 5); k.p(`M${x} ${y - 10} Q${x - 24} ${y - 14} ${x - 18} ${y - 38} Q${x - 14} ${y - 62} ${x} ${y - 60} Q${x + 18} ${y - 62} ${x + 19} ${y - 36} Q${x + 22} ${y - 14} ${x} ${y - 10}Z`, '#5cc040', INK, 3); for (const [a, b] of [[-8, -24], [9, -20], [-5, -44], [8, -42]]) k.circ(x + a, y + b, 6.5, '#ef3e2e', INK, 2.4); }
  if (kind === 'citrouille') { k.p('M6 104 Q20 78 40 92 Q60 66 80 86', null, '#4c9a2a', 5); k.ell(14, 82, 11, 8, '#5cc040', 0.4, INK, 2.6).ell(72, 74, 11, 8, '#5cc040', -0.4, INK, 2.6); k.at(10, 58, 0.62, () => citrouille(k)); k.at(42, 82, 0.4, () => citrouille(k)); }
}

// ---------- Icônes 80 × 80 : météo, saisons, autocollants ----------
const cloud = (k: Pen, x: number, y: number, s: number, c = '#fff') => k.at(x, y, s, () => k.p('M-26 14 Q-38 12 -34 0 Q-32 -10 -20 -9 Q-16 -24 0 -22 Q14 -22 18 -9 Q34 -10 34 3 Q34 14 24 14Z', c));
const sun = (k: Pen, x: number, y: number, r: number) => { for (let a = 0; a < 8; a++) k.line(`M${x + Math.cos(a * 0.785) * (r + 6)} ${y + Math.sin(a * 0.785) * (r + 6)} L${x + Math.cos(a * 0.785) * (r + 14)} ${y + Math.sin(a * 0.785) * (r + 14)}`, '#ffb52e', 6); k.circ(x, y, r, '#ffd44d'); };
const flake = (k: Pen, x: number, y: number, r: number, lw: number) => { for (let a = 0; a < 6; a++) k.at(x, y, 1, () => k.line(`M0 0 L0 ${-r} M0 ${-r * 0.6} l${r * 0.25} ${-r * 0.22} M0 ${-r * 0.6} l${-r * 0.25} ${-r * 0.22}`, '#4aa3e8', lw), (a * Math.PI) / 3); };
const bow = (k: Pen, x: number, y: number, r: number, w: number) => ['#ef4b3a', '#ff9a3c', '#ffd44d', '#58b947', '#3f9be8', '#9b6bdf'].forEach((c, i) => k.p(`M${x - r + i * w} ${y} A${r - i * w} ${r - i * w} 0 0 1 ${x + r - i * w} ${y}`, null, c, w + 0.6));
export const bee = (k: Pen) => { k.ell(30, 20, 12, 18, 'rgba(210,240,255,.95)', -0.5, INK, 3).ell(48, 18, 12, 18, 'rgba(210,240,255,.95)', 0.3, INK, 3); k.ell(38, 46, 28, 20, '#ffc93c'); k.line('M26 30 Q22 46 27 62 M40 27 Q36 46 41 65', INK, 7); k.dot(56, 42, 5); k.smile(58, 50, 4, 2.6); k.line('M58 28 Q64 18 70 18', INK, 3); k.p('M11 42 L2 46 L11 51Z', INK, null); };
export const NATURE_ICONS: Record<string, (k: Pen) => void> = {
  wx_sun: (k) => sun(k, 40, 40, 20),
  wx_cloud: (k) => { cloud(k, 46, 34, 0.8, '#dfe8f0'); cloud(k, 36, 52, 0.95); },
  wx_rain: (k) => { cloud(k, 40, 32, 1.05, '#c3d2df'); for (const [x, y] of [[22, 56], [40, 62], [58, 56]]) k.p(`M${x} ${y - 8} Q${x + 8} ${y + 4} ${x} ${y + 9} Q${x - 8} ${y + 4} ${x} ${y - 8}Z`, '#4db8ea', INK, 2.5); },
  wx_snow: (k) => { cloud(k, 40, 30, 1.05, '#e6eef6'); for (const [x, y] of [[20, 60], [41, 66], [61, 59]]) flake(k, x, y, 9, 2.6); },
  wx_wind: (k) => { for (const [d, c] of [[11, INK], [5, '#8fdcf5']] as const) k.p('M8 30 L44 30 Q60 28 56 16 Q48 8 42 18 M8 44 L62 44 Q78 46 72 60 Q62 68 58 56 M8 58 L36 58 Q48 60 44 70', null, c, d); },
  wx_rainbow: (k) => { bow(k, 40, 58, 35, 4.6); cloud(k, 14, 62, 0.42); cloud(k, 66, 62, 0.42); },
  season0: (k) => { for (let a = 0; a < 5; a++) k.circ(40 + Math.cos(a * 1.257 - 1.57) * 18, 40 + Math.sin(a * 1.257 - 1.57) * 18, 14, '#ffb3d1', INK, 3.5); k.circ(40, 40, 10, '#ffd44d', INK, 3.5); },
  season1: (k) => { k.p('M6 56 Q22 46 38 56 Q56 66 74 56 L74 74 L6 74Z', '#6fd3f2'); sun(k, 40, 32, 15); },
  season2: (k) => { k.at(42, 42, 1, () => { k.p('M0 36 L0 18 Q-14 24 -26 14 Q-20 8 -24 -6 Q-14 -4 -12 -10 Q-14 -24 0 -36 Q14 -24 12 -10 Q14 -4 24 -6 Q20 8 26 14 Q14 24 0 18', '#ef7a3a'); k.line('M0 32 L0 -18 M0 8 L-13 2 M0 8 L13 2', '#b5561c', 3); }, 0.3); },
  season3: (k) => { k.circ(40, 56, 20, '#fff').circ(40, 26, 15, '#fff'); k.dot(35, 23, 3).dot(46, 23, 3); k.p('M40 28 L54 31 L40 33Z', '#ff9a3c', INK, 2.5); k.line('M27 38 Q40 46 53 38', '#ef4b3a', 7); k.circ(40, 52, 2.4, INK, null).circ(40, 62, 2.4, INK, null); k.rr(29, 1, 23, 12, 3, '#3f5fa8', INK, 3); k.line('M24 13 L57 13', INK, 4); },
  bee,
  book: (k) => { k.rr(12, 8, 56, 64, 7, '#ef4b3a'); k.rr(20, 8, 48, 64, 5, '#ff6b4a', INK, 3); k.line('M20 10 L20 70', INK, 3); k.at(45, 38, 0.42, () => k.p('M0 -34 L10 -10 L35 -8 L16 8 L22 33 L0 19 L-22 33 L-16 8 L-35 -8 L-10 -10Z', '#ffd44d', INK, 7)); },
  worm: (k) => { k.p('M2 54 Q40 42 78 54 L78 76 L2 76Z', '#8a5a34'); for (const [w, c] of [[19, INK], [12, '#ff9fb2']] as const) k.p('M16 58 Q18 22 38 38 Q54 52 60 20', null, c, w); k.line('M26 36 L20 44 M44 40 L50 44', '#e87f95', 3); k.smile(61, 24, 4, 2.6); },
  duck: (k) => { k.p('M2 60 Q40 50 78 60 L78 74 L2 74Z', '#6fd3f2'); k.at(34, 46, 1.05, () => { k.p('M-26 4 Q-34 -8 -20 -8 Q-4 -2 4 -10 Q0 -30 16 -30 Q32 -28 28 -10 Q30 16 0 16 Q-22 16 -26 4Z', '#ffd44d'); k.p('M28 -18 L42 -14 L28 -9Z', '#ff8f1c', INK, 3); k.dot(20, -18, 3.5); k.line('M-14 2 Q-2 10 10 0', INK, 3); }); },
  root: (k) => { k.rr(4, 34, 72, 42, 8, '#8a5a34'); k.line('M40 38 L40 14', '#4c9a2a', 5); k.p('M40 20 Q22 20 20 6 Q38 4 40 20Z', '#8bdc4a', INK, 3); k.ell(40, 42, 11, 8, '#ffd86b', 0, INK, 3); k.p('M40 50 L40 70 M40 56 L28 66 M40 60 L52 70', null, '#fff2d6', 4); },
  leaf: (k) => { sun(k, 62, 16, 8); k.at(34, 48, 1, () => { k.p('M0 28 Q-34 4 0 -36 Q34 4 0 28Z', '#6cc24a'); k.line('M0 34 L0 -18 M0 8 L-12 -2 M0 8 L12 -2', '#3f8a33', 3.5); }, 0.35); },
  piggy: (k) => { k.ell(38, 44, 29, 22, '#ff9fb2'); for (const x of [22, 46]) k.rr(x, 60, 9, 13, 3, '#ff9fb2', INK, 3); k.ell(66, 44, 8, 9, '#ff7f95'); k.dot(54, 38, 3.4); k.p('M42 24 L46 12 L56 26Z', '#ff9fb2', INK, 3); k.line('M28 27 L40 25', INK, 5); k.circ(33, 11, 9, '#ffc93c', INK, 3); },
  hive: (k) => { k.ell(40, 72, 28, 5, 'rgba(60,40,20,.2)', 0, null); for (const [y, w] of [[62, 27], [48, 30], [34, 26], [21, 17]]) k.rr(40 - w, y - 8, w * 2, 17, 8, '#f0b84a'); k.ell(40, 58, 8, 7, '#4b2e1e', 0, null); },
};
/** Nuage d'ombre, gouttes et flocons du temps qu'il fait. */
export const shade = (k: Pen) => k.p('M30 90 Q0 80 20 50 Q34 20 80 34 Q110 0 160 26 Q220 20 214 62 Q236 96 180 100 L60 102Z', 'rgba(40,60,90,.16)', null);
