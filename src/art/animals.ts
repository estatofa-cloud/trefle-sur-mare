/** Vaches, moutons et cochons : de profil, tournés vers la droite, pieds à 92 % de la hauteur. */
import { INK, type Pen } from './pen';

export const COWS = ['duchesse', 'boubou', 'zigzag'];
export const SHEEP = ['nuage', 'beatrice', 'moumoute'];
export const PIGS = ['gadoue', 'savonnette', 'tirebouchon'];

/** Cadre 200 × 140. */
export function cow(k: Pen, id: string) {
  const [coat, spot] = { duchesse: ['#fffaf0', '#4b3a34'], boubou: ['#d99a5e', '#fff2d6'], zigzag: ['#fffaf0', '#c9793a'] }[id]!;
  k.line('M26 62 Q8 70 12 98', INK, 9); k.line('M26 62 Q8 70 12 98', coat, 4); k.ell(12, 102, 7, 10, spot);
  for (const x of [38, 58, 108, 128]) { k.rr(x, 92, 16, 36, 5, coat); k.rr(x, 118, 16, 11, 3, '#5a4a42', INK, 3); }
  k.p('M80 104 Q82 122 96 120 Q108 120 108 104Z', '#ffb3c2'); k.line('M90 119 L90 125 M99 119 L99 125', '#ff8fa8', 5);
  k.rr(22, 46, 130, 64, 30, coat);
  if (id === 'zigzag') k.line('M40 66 L56 86 L70 62 L86 88 L100 62 L114 84', spot, 11);
  else { k.ell(56, 68, 20, 14, spot, 0.3, null); k.ell(104, 84, 17, 12, spot, -0.3, null); k.ell(82, 55, 11, 6, spot, 0, null); }
  k.ell(130, 36, 15, 8, coat, 0.5); k.ell(188, 36, 11, 7, coat, -0.5);
  k.p('M142 26 Q136 8 146 8 Q152 14 154 24Z', '#ffe9b8').p('M170 24 Q172 12 182 8 Q188 14 178 28Z', '#ffe9b8');
  k.rr(134, 20, 50, 58, 22, coat);
  if (id !== 'zigzag') k.p('M138 34 Q140 22 154 22 Q158 40 146 48 Q138 46 138 34Z', spot, null);
  k.ell(163, 72, 27, 17, '#ffc9b8'); k.ell(155, 69, 3, 4.5, INK, 0, null).ell(172, 69, 3, 4.5, INK, 0, null);
  k.smile(164, 77, 8, 3);
  if (id === 'boubou') { k.eye(149, 43, 9, 0, 0).eye(172, 43, 9, 0, 0); k.line('M141 32 L152 27 M180 32 L169 27', INK, 4); }
  else if (id === 'zigzag') k.eye(149, 43, 9, 0.35, 0.1).eye(171, 43, 9, -0.35, -0.2);
  else {
    k.dot(150, 44, 6).dot(171, 44, 6); k.line('M143 40 L138 35 M178 40 L183 35', INK, 3);
    k.p('M142 20 L140 0 L151 9 L161 -1 L170 9 L182 0 L179 20Z', '#ffc93c'); k.circ(161, 13, 3.5, '#ef4b3a', INK, 2);
  }
  k.line('M138 80 Q146 92 156 90', '#ef4b3a', 6); k.circ(152, 95, 7, '#ffd44d', INK, 3);
}

function fleece(k: Pen, col: string) {
  const pts = [[36, 62, 22], [58, 44, 22], [84, 40, 23], [106, 52, 20], [112, 78, 20], [92, 96, 20], [64, 98, 21], [38, 88, 21]];
  for (const [x, y, r] of pts) k.circ(x, y, r, col);
  k.ell(74, 70, 46, 34, col, 0, null);
  k.p('M48 62 q8 -10 16 0 M78 58 q8 -10 16 0 M58 82 q8 -10 16 0 M86 80 q7 -9 14 0', null, '#cfc6b8', 4);
}
/** Cadre 160 × 140. `shorn` : juste après la tonte. */
export function sheep(k: Pen, id: string, shorn: boolean) {
  for (const x of [46, 62, 86, 102]) k.rr(x, 92, 10, 36, 4, '#5a4a42');
  if (shorn) { k.rr(34, 56, 84, 48, 24, '#ffe6d6'); k.line('M48 68 l6 4 M66 64 l6 4 M84 68 l6 4 M58 86 l6 4 M78 86 l6 4', '#e8bfa6', 3); k.circ(34, 74, 8, '#fffaf0'); }
  else { k.circ(16, 72, 10, '#fffaf0'); fleece(k, id === 'beatrice' ? '#ffeaf3' : '#fffaf0'); }
  k.ell(98, 54, 14, 7, '#5a4a42', 0.5); k.ell(150, 54, 9, 6, '#5a4a42', -0.5);
  k.p('M102 48 Q102 34 124 34 Q146 34 146 50 Q148 84 126 88 Q104 84 102 48Z', '#6d5a50');
  if (!shorn || id === 'moumoute') for (const [x, y] of [[108, 34], [122, 28], [137, 34]]) k.circ(x, y, 11, '#fffaf0');
  if (id === 'moumoute') { k.p('M102 38 L108 66 L114 48 L120 68 L126 48 L132 68 L138 48 L144 64 L146 38 Q124 26 102 38Z', '#fffaf0'); k.smile(126, 76, 7, 3); }
  else if (id === 'nuage') { k.line('M110 56 q6 6 12 0 M130 56 q6 6 12 0', '#fff', 4); k.ell(127, 74, 5, 6, '#2b1a12', 0, null); }
  else {
    k.eye(115, 54, 7.5, 0.1, -0.2).eye(136, 54, 7.5, 0.1, -0.2);
    k.ell(127, 74, 9, 9, '#a3283a', 0, INK, 3); k.ell(127, 79, 6, 3.5, '#ff7f95', 0, null);
    k.p('M112 28 L98 16 L100 36Z M114 28 L130 14 L130 34Z', '#ff6fae').circ(114, 28, 6, '#ff9fcb');
  }
}

/** Cadre 180 × 140. */
export function pig(k: Pen, id: string) {
  const pink = { gadoue: '#ff9fb2', savonnette: '#ffc0cf', tirebouchon: '#ff8fa8' }[id]!;
  if (id === 'tirebouchon') { k.line('M30 68 Q4 70 10 50 Q18 36 28 48 Q32 62 16 60 Q-2 48 12 28 Q24 16 34 28', INK, 11); k.line('M30 68 Q4 70 10 50 Q18 36 28 48 Q32 62 16 60 Q-2 48 12 28 Q24 16 34 28', pink, 5); }
  else { k.line('M30 70 Q12 72 14 60 Q20 52 26 60', INK, 10); k.line('M30 70 Q12 72 14 60 Q20 52 26 60', pink, 4); }
  for (const x of [42, 60, 100, 118]) { k.rr(x, 98, 16, 30, 5, pink); k.line(`M${x + 2} 124 L${x + 14} 124`, '#8a4a5a', 6); }
  k.ell(84, 76, 60, 38, pink);
  k.p('M54 56 Q70 46 90 48', null, 'rgba(255,255,255,.6)', 6);
  k.p('M112 40 L106 16 L132 30Z', pink).p('M144 32 L166 16 L162 44Z', pink);
  k.circ(136, 62, 33, pink);
  k.dot(126, 54, 6).dot(151, 54, 6);
  k.ell(141, 72, 17, 12, '#ff7f95'); k.ell(135, 72, 3, 5, INK, 0, null).ell(147, 72, 3, 5, INK, 0, null);
  k.smile(140, 86, 7, 3);
  if (id === 'gadoue') {
    for (const [x, y, a, b] of [[60, 92, 20, 10], [96, 100, 15, 8], [48, 70, 9, 7], [118, 38, 11, 6]]) k.ell(x, y, a, b, '#8a5a34', 0.2, null);
    k.circ(154, 62, 4, '#8a5a34', null);
  }
  if (id === 'savonnette') {
    k.p('M106 42 Q104 6 138 8 Q170 8 168 40 Q138 26 106 42Z', '#8fdcf5'); k.line('M106 41 Q138 25 168 39', '#fff', 6);
    for (const [x, y] of [[124, 24], [146, 20], [156, 30]]) k.circ(x, y, 4, '#ff9fcb', null);
    for (const [x, y, r] of [[40, 40, 8], [28, 26, 5], [58, 32, 5]]) k.circ(x, y, r, 'rgba(255,255,255,.85)', '#4db8ea', 2.5);
  }
  if (id === 'tirebouchon') { k.p('M126 98 L112 90 L112 108Z M128 98 L142 90 L142 108Z', '#3f9be8', INK, 3.5).circ(127, 99, 5, '#ffd44d', INK, 3); }
}
