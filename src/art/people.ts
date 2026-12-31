/** Personnages : enfants, villageois, poules, souris, chien. */
import { INK, type Pen } from './pen';

interface Face {
  skin: string; hair: string; style: 'short' | 'long' | 'curly' | 'braids' | 'bun' | 'bald';
  hat?: 'straw' | 'cap' | 'beret' | 'post' | 'toque'; hatColor?: string;
  glasses?: boolean; moustache?: boolean; freckles?: boolean; pompon?: boolean; rollers?: boolean; shirt?: string; straps?: boolean;
}

export const KIDS: Face[] = [
  { skin: '#ffd9b3', hair: '#8b4a1f', style: 'short', hat: 'cap', hatColor: '#ff6b4a' },
  { skin: '#ffe0c2', hair: '#ffb52e', style: 'braids', hat: 'straw', freckles: true },
  { skin: '#8d5a3a', hair: '#2d1b12', style: 'curly' },
  { skin: '#c98d5e', hair: '#2d1b12', style: 'long' },
  { skin: '#ffd9b3', hair: '#e2572b', style: 'curly', freckles: true, glasses: true },
  { skin: '#a66b42', hair: '#3a2215', style: 'braids', hat: 'cap', hatColor: '#9b6bdf' },
  { skin: '#f7cfa3', hair: '#2d1b12', style: 'short', glasses: true },
  { skin: '#ffe0c2', hair: '#c9793a', style: 'long', hat: 'straw' },
];
export const ADULTS: Face[] = [
  { skin: '#ffd9b3', hair: '#e8e3dc', style: 'bun', glasses: true, shirt: '#c65bb0' },
  { skin: '#f7cfa3', hair: '#6b3d1f', style: 'bald', moustache: true, shirt: '#fff6e0', straps: true },
  { skin: '#a66b42', hair: '#2d1b12', style: 'long', hat: 'post', hatColor: '#3f8fe0', shirt: '#3f8fe0' },
  { skin: '#ffd9b3', hair: '#e88a2e', style: 'curly', moustache: true, rollers: true, shirt: '#43b88c' },
  { skin: '#c98d5e', hair: '#5a2f1a', style: 'long', hat: 'beret', hatColor: '#ff5f7e', pompon: true, shirt: '#ff9fb2' },
  { skin: '#8d5a3a', hair: '#2d1b12', style: 'short', hat: 'toque', hatColor: '#ffffff', shirt: '#ffffff' },
];

/** Tête centrée sur (60,66), dans un cadre de 120 × 124. */
export function face(k: Pen, f: Face) {
  const { skin, hair } = f;
  if (f.style === 'long') k.p('M18 60 Q14 20 60 18 Q106 20 102 60 L106 104 Q90 114 82 100 L38 100 Q30 114 14 104Z', hair);
  if (f.style === 'curly') for (const [x, y] of [[22, 58], [28, 38], [44, 24], [62, 19], [80, 25], [94, 40], [99, 60]]) k.circ(x, y, 16, hair);
  if (f.style === 'braids') for (const x of [15, 105]) { k.ell(x, 78, 11, 13, hair); k.ell(x, 98, 9, 12, hair); k.circ(x, 88, 5, '#ff6b4a', INK, 3); }
  if (f.style === 'bun') k.circ(60, 18, 17, hair);
  k.circ(21, 70, 9, skin).circ(99, 70, 9, skin);
  k.ell(60, 68, 39, 38, skin);
  if (f.style === 'short' || f.style === 'braids' || f.style === 'long' || f.style === 'bun')
    k.p('M22 62 Q20 26 60 25 Q100 26 98 62 Q88 44 70 43 Q74 50 66 52 Q50 42 22 62Z', hair);
  if (f.style === 'curly') for (const [x, y] of [[36, 40], [52, 34], [68, 34], [84, 41]]) k.circ(x, y, 11, hair, null);
  if (f.style === 'bald') k.p('M22 66 Q14 52 25 44 Q28 58 30 62Z M98 66 Q106 52 95 44 Q92 58 90 62Z', hair);
  if (f.rollers) for (const x of [36, 60, 84]) k.rr(x - 11, x === 60 ? 12 : 20, 22, 14, 6, '#ff9fd0', INK, 3);
  k.ell(38, 82, 7, 5, '#ff9b8a', 0, null).ell(82, 82, 7, 5, '#ff9b8a', 0, null);
  if (f.freckles) for (const [x, y] of [[48, 78], [44, 74], [72, 78], [76, 74]]) k.circ(x, y, 1.8, '#c9793a', null);
  k.dot(46, 68, 6).dot(74, 68, 6);
  if (f.glasses) { k.circ(46, 68, 12, 'rgba(255,255,255,.25)', '#3a5fb0', 3.5).circ(74, 68, 12, 'rgba(255,255,255,.25)', '#3a5fb0', 3.5); k.line('M57 66 L63 66', '#3a5fb0', 3.5); }
  if (f.moustache) k.p('M60 80 Q48 72 34 88 Q50 94 60 86 Q70 94 86 88 Q72 72 60 80Z', f.style === 'bald' ? hair : '#c96a1c', INK, 3);
  else k.p('M48 84 Q60 102 72 84Z', '#c23b3b', INK, 3).p('M53 85 L67 85 L65 88 L55 88Z', '#fff', null);
  const hc = f.hatColor ?? '#ffd86b';
  if (f.hat === 'straw') { k.ell(60, 38, 54, 13, '#ffd86b'); k.p('M32 36 Q34 6 60 6 Q86 6 88 36 Q60 44 32 36Z', '#ffd86b'); k.line('M33 30 Q60 38 87 30', '#ff6b4a', 7); }
  if (f.hat === 'cap' || f.hat === 'post') { k.p('M20 46 Q20 10 60 10 Q100 10 100 46 Q60 34 20 46Z', hc); k.p('M34 43 Q60 32 86 43 Q94 54 60 52 Q26 54 34 43Z', hc); k.circ(60, 24, 7, f.hat === 'post' ? '#ffd86b' : '#fff', INK, 3); }
  if (f.hat === 'beret') { k.p('M16 42 Q14 12 64 12 Q112 16 100 44 Q60 32 16 42Z', hc); if (f.pompon) k.circ(66, 11, 9, '#fff'); }
  if (f.hat === 'toque') { k.circ(38, 18, 15, hc).circ(82, 18, 15, hc).circ(60, 14, 17, hc); k.rr(28, 24, 64, 22, 6, hc); k.rr(32, 16, 56, 12, 4, hc, null); }
}

/** Villageois en buste, cadre de 160 × 200. */
export function bust(k: Pen, f: Face) {
  k.p('M14 198 Q16 126 56 120 L104 120 Q144 126 146 198Z', f.shirt ?? '#ff6b4a');
  if (f.straps) { k.line('M52 122 L48 198', '#d8433b', 9); k.line('M108 122 L112 198', '#d8433b', 9); }
  for (const y of [146, 172]) k.circ(80, y, 4, INK, null);
  k.at(80, 74, 1.12, () => { k.c.translate(-60, -66); face(k, f); });
}

const HEN: Record<string, { body: string; wing: string }> = {
  fusee: { body: '#ff8f4a', wing: '#e8703a' },
  plumette: { body: '#ffffff', wing: '#e6e0f5' },
  ronchonne: { body: '#a0643c', wing: '#7f4b2a' },
  blablate: { body: '#ffd44d', wing: '#f0b429' },
  pompadour: { body: '#c9a0ff', wing: '#a87be8' },
};
export const HEN_IDS = Object.keys(HEN);

/** Poule de profil, tournée vers la droite, cadre 140 × 140. */
export function hen(k: Pen, id: string) {
  const { body, wing } = HEN[id];
  k.line('M58 112 L58 130 M50 132 L58 129 L68 132 M80 112 L80 130 M72 132 L80 129 L90 132', '#e88a1c', 5);
  k.p('M34 74 Q6 70 8 40 Q18 48 22 44 Q20 32 26 26 Q32 40 40 42 Q46 50 48 64Z', wing);
  k.p('M24 78 Q26 54 54 56 Q74 58 78 38 Q82 18 100 18 Q122 20 120 46 Q118 60 116 78 Q114 118 70 118 Q26 118 24 78Z', body);
  k.p('M88 20 Q84 6 94 8 Q98 0 104 7 Q114 4 112 20 Q100 14 88 20Z', '#ef3e3e');
  if (id === 'pompadour') { k.circ(96, 12, 12, '#ff7fc0').circ(110, 8, 13, '#ff7fc0').circ(120, 20, 9, '#ff7fc0'); }
  k.p('M118 44 Q120 60 112 62 Q106 60 110 48Z', '#ef3e3e', INK, 3);
  if (id === 'blablate') { k.p('M116 32 L138 28 L118 41Z', '#ffa01c'); k.p('M116 43 L134 50 L114 51Z', '#ffa01c'); }
  else k.p('M117 32 L138 41 L116 49Z', '#ffa01c');
  k.eye(102, 36, 9, 0.3, 0);
  if (id === 'ronchonne') { k.p('M91 28 L114 34 L112 24 Z', body, null); k.line('M91 26 L114 33', INK, 5); }
  if (id === 'fusee') { k.line('M80 34 Q100 24 118 30', '#3a5fb0', 6); k.circ(102, 36, 13, 'rgba(120,210,255,.35)', '#3a5fb0', 5); k.p('M80 56 Q98 66 116 58 L115 68 Q96 76 77 66Z', '#ef3e3e'); k.p('M80 62 L58 52 L62 70Z', '#ef3e3e'); }
  if (id === 'plumette') { k.p('M88 16 L72 4 L74 24Z M90 16 L106 2 L106 22Z', '#ff6fae').circ(89, 16, 6, '#ff9fcb'); k.line('M108 27 L113 22 M103 26 L105 20', INK, 3); }
  k.p('M38 78 Q52 66 76 74 Q86 82 78 88 Q80 96 68 96 Q66 104 54 100 Q38 96 38 78Z', wing);
  k.ell(107, 54, 6, 4, 'rgba(255,120,120,.55)', 0, null);
}

/** Biscotte la souris, la mascotte qui donne les indices, cadre 130 × 140. */
export function mouse(k: Pen) {
  k.line('M96 116 Q126 118 116 92 Q112 80 122 74', '#ff9fb2', 6);
  k.p('M30 136 Q28 88 62 86 Q98 88 96 136Z', '#4aa3e8');
  k.line('M48 90 L48 134 M78 90 L78 134', '#2f7cc0', 7);
  k.circ(28, 30, 21, '#b9b3c4').circ(28, 31, 12, '#ffb3c2', null).circ(98, 30, 21, '#b9b3c4').circ(98, 31, 12, '#ffb3c2', null);
  k.ell(63, 58, 38, 34, '#cfc9d8');
  k.ell(63, 72, 20, 15, '#fff', 0, null);
  k.dot(48, 54, 7).dot(78, 54, 7);
  k.ell(63, 65, 6, 4.5, '#ff7f95', 0, INK, 3);
  k.smile(63, 74, 9);
  k.line('M36 66 L18 62 M36 72 L18 76 M90 66 L108 62 M90 72 L108 76', INK, 2.5);
  k.p('M34 32 Q38 10 63 10 Q88 10 92 32 Q63 22 34 32Z', '#8bcf4a').line('M63 10 Q66 0 76 2', '#4c9a2a', 5);
}

/** Saucisse, le chien tout en longueur, cadre 130 × 84. */
export function dog(k: Pen) {
  k.line('M14 40 Q2 30 8 16', '#c9793a', 8);
  for (const x of [28, 42, 78, 92]) k.rr(x, 54, 11, 22, 5, '#b5662b');
  k.rr(12, 32, 92, 32, 16, '#c9793a');
  k.ell(102, 30, 22, 20, '#c9793a').ell(116, 36, 13, 9, '#f0c08c').ell(125, 32, 5, 4, '#2b1a12', 0, null);
  k.p('M90 16 Q76 18 78 44 Q88 50 94 36Z', '#8f4a1c');
  k.dot(106, 25, 4.5);
  k.p('M112 45 Q118 56 122 44Z', '#ff7f95', INK, 3);
  k.line('M84 38 Q88 50 98 52', '#3f8fe0', 6);
}
