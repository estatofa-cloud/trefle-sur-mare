/** Étape 2 : bâtiments du sud, produits, machines, déchets à trier et moules. */
import { INK, type Pen } from './pen';
import { bale, sack, wheatEar } from './things';
import { cow, pig, sheep } from './animals';
import type { Shape } from '../core/problems';

// ---------- Bâtiments, cadre 260 × 220 ----------
const shade = (k: Pen) => k.ell(130, 208, 116, 12, 'rgba(60,40,20,.2)', 0, null);
export function barn(k: Pen) {
  shade(k);
  k.p('M26 206 L26 96 L64 40 L130 14 L196 40 L234 96 L234 206Z', '#d9483a');
  for (const x of [50, 74, 186, 210]) k.line(`M${x} 92 L${x} 202`, '#b5362a', 3);
  k.p('M12 104 L56 34 L130 4 L204 34 L248 104 L232 108 L194 48 L130 22 L66 48 L28 108Z', '#fff6e0');
  k.rr(84, 116, 92, 90, 6, '#5a3420'); k.line('M86 118 L130 160 L86 204 M174 118 L130 160 L174 204', '#fff6e0', 7); k.line('M130 116 L130 206', INK, 4);
  k.rr(106, 52, 48, 42, 8, '#5a3420'); k.p('M110 92 Q114 70 130 72 Q146 70 150 92Z', '#ffcf4d', INK, 3);
}
export function fold(k: Pen) {
  shade(k);
  k.rr(30, 92, 200, 114, 10, '#e8dcc8');
  for (const [x, y] of [[44, 110], [78, 128], [44, 150], [190, 112], [204, 140], [184, 166], [60, 178]]) k.rr(x, y, 26, 14, 6, '#cfc0a6', null);
  k.p('M8 104 Q40 34 130 26 Q220 34 252 104 Q130 82 8 104Z', '#e0a840');
  for (let x = 30; x < 236; x += 18) k.line(`M${x} ${92 - Math.sin(((x - 10) / 240) * Math.PI) * 4} L${x + 5} ${106 - Math.sin(((x - 10) / 240) * Math.PI) * 12}`, '#b5782a', 4);
  k.p('M96 206 L96 146 Q96 118 130 118 Q164 118 164 146 L164 206Z', '#6b4a30');
  k.at(92, 134, 0.56, () => sheep(k, 'nuage', false));
}
export function sty(k: Pen) {
  shade(k);
  k.rr(40, 74, 180, 100, 10, '#ffb3c2'); k.p('M22 88 L60 34 L200 34 L238 88Z', '#a0643c'); k.line('M46 62 L214 62', '#7a4a28', 4);
  k.p('M98 174 L98 128 Q98 104 130 104 Q162 104 162 128 L162 174Z', '#5a3420');
  k.at(80, 90, 0.6, () => pig(k, 'gadoue'));
  k.ell(130, 194, 100, 15, '#8a5a34'); k.ell(110, 191, 30, 5, '#a9744a', 0, null);
  for (const x of [22, 218]) k.rr(x, 150, 14, 54, 4, '#c98d5e'); k.rr(22, 164, 48, 10, 3, '#c98d5e', INK, 3); k.rr(186, 164, 48, 10, 3, '#c98d5e', INK, 3);
}
export function workshop(k: Pen) {
  shade(k);
  k.rr(196, 30, 24, 62, 4, '#c96a4a'); k.circ(210, 18, 9, '#fff', null).circ(224, 8, 7, '#fff', null);
  k.rr(26, 88, 208, 118, 10, '#ffe08a'); k.p('M10 98 L48 46 L212 46 L250 98Z', '#3f9be8'); k.line('M34 74 L226 74', '#2873b8', 4);
  k.rr(40, 126, 56, 46, 8, '#8fdcf5'); k.at(68, 149, 0.62, () => { k.c.translate(-45, -34); bread(k); });
  k.p('M104 206 L104 148 Q104 124 130 124 Q156 124 156 148 L156 206Z', '#c96a4a'); k.circ(147, 170, 4, '#ffd86b', INK, 2.5);
  k.rr(166, 126, 56, 46, 8, '#8fdcf5'); k.at(194, 150, 0.62, () => { k.c.translate(-42, -35); cheese(k); });
  k.circ(130, 62, 25, '#fff6e0'); wheatEar(k, 130, 70, 0.62);
}
export function board(k: Pen) {
  k.ell(130, 208, 92, 11, 'rgba(60,40,20,.2)', 0, null);
  for (const x of [46, 200]) k.rr(x, 60, 14, 146, 4, '#8f5b2e');
  k.p('M20 66 L130 18 L240 66 L226 78 L130 38 L34 78Z', '#ef4b3a');
  k.rr(34, 74, 192, 96, 8, '#d9a066');
  for (const [x, y, a, c] of [[74, 118, -0.1, '#fff'], [130, 122, 0.05, '#fff2b8'], [186, 118, 0.1, '#d9f2ff']] as const) k.at(x, y, 1, () => { k.rr(-22, -28, 44, 56, 4, c, INK, 3); k.line('M-13 -8 L13 -8 M-13 2 L13 2 M-13 12 L4 12', '#b9a68c', 3); k.circ(0, -24, 5, '#ef4b3a', INK, 2.5); }, a);
}

// ---------- Produits ----------
/** 60 × 90 */
export function milk(k: Pen) {
  k.p('M20 22 L20 32 Q8 40 8 52 L8 78 Q8 86 16 86 L44 86 Q52 86 52 78 L52 52 Q52 40 40 32 L40 22Z', '#fff'); k.rr(16, 6, 28, 17, 5, '#3f9be8');
  k.rr(9, 52, 42, 22, 1, '#8fdcf5', INK, 3); k.p('M30 55 Q38 65 30 71 Q22 65 30 55Z', '#fff', null); k.line('M15 44 L15 48', '#cfe6f2', 4);
}
/** 80 × 70 */
export function wool(k: Pen) {
  k.circ(38, 36, 29, '#fff2d6'); k.p('M14 26 Q36 20 60 46 M12 40 Q34 34 50 60 M28 10 Q54 22 66 36 M22 58 Q30 30 58 16 M36 64 Q42 42 66 30', null, '#d9b98a', 3.5); k.line('M58 56 Q70 66 76 56', INK, 7); k.line('M58 56 Q70 66 76 56', '#fff2d6', 3);
}
/** 90 × 68 */
export function bread(k: Pen) {
  k.p('M6 46 Q0 18 26 14 Q46 4 66 14 Q92 20 84 46 Q80 62 45 62 Q10 62 6 46Z', '#e09a4a'); k.p('M14 38 Q14 22 34 20', null, '#f5c98a', 6);
  k.line('M34 24 Q42 36 36 48 M50 22 Q58 34 52 48 M66 26 Q72 36 68 46', '#fff0cf', 5);
}
/** 84 × 70 */
export function cheese(k: Pen) {
  k.p('M4 38 L62 6 Q80 16 80 36 L80 60 L4 60Z', '#ffc93c'); k.line('M4 38 L80 38', INK, 3.5); k.p('M4 38 L62 6 Q80 16 80 36Z', '#ffe08a', INK, 3.5);
  for (const [x, y, r] of [[22, 50, 5], [44, 49, 7], [66, 51, 4.5]]) k.circ(x, y, r, '#e8a51c', INK, 2.5); k.ell(54, 25, 7, 4, '#ffc93c', -0.3, INK, 2.5);
}
export function flour(k: Pen) { k.c.save(); sack(k, 'seed'); k.p('M14 44 Q10 66 15 80 Q36 88 60 80 Q64 62 60 44 Q38 52 14 44Z', '#fff'); wheatEar(k, 37, 74, 0.42); k.c.restore(); }
export function apple(k: Pen) { k.p('M22 14 Q8 4 4 20 Q2 38 18 42 Q22 40 26 42 Q42 38 40 20 Q36 4 22 14Z', '#ef4b3a', INK, 3.5); k.line('M22 14 Q22 6 27 3', '#8f5b2e', 4); k.ell(12, 20, 3, 6, 'rgba(255,255,255,.7)', 0.3, null); }

// ---------- Récolte et machines ----------
/** 130 × 120 */
export function bucket(k: Pen) { k.p('M16 36 Q64 -16 114 36', null, INK, 6); k.p('M12 38 L118 38 L104 114 L26 114Z', '#b8c4cf'); k.ell(65, 38, 53, 13, '#8d9aa6'); k.ell(65, 41, 43, 8, '#fff', 0, null); k.line('M28 60 L34 100', '#e3eaf0', 7); }
/** Meule vue du dessus, 240 × 240 */
export function stone(k: Pen) {
  k.circ(120, 120, 112, '#b9b3aa', INK, 6); k.circ(120, 120, 88, '#cfc9c0', '#948d84', 4);
  for (let a = 0; a < 8; a++) k.at(120, 120, 1, () => k.line('M0 -30 Q14 -54 2 -82', '#948d84', 6), (a * Math.PI) / 4);
  k.circ(120, 120, 20, '#5a3420'); k.circ(120, 38, 17, '#ef4b3a', INK, 5);
}
/** Chaudron de lait vu du dessus, 240 × 240 */
export function vat(k: Pen) {
  k.circ(120, 120, 112, '#c96a4a', INK, 6); k.circ(120, 120, 92, '#fff8e6', INK, 5);
  k.p('M120 60 Q176 62 176 118 Q172 164 124 164 Q86 160 88 122 Q94 94 124 96 Q146 100 142 122', null, '#ffe0a0', 9);
  k.line('M120 120 L120 26', INK, 22); k.line('M120 120 L120 26', '#c98d5e', 13); k.ell(120, 128, 19, 24, '#c98d5e');
}
export function mkMill(k: Pen) { k.p('M40 14 L120 14 L98 60 L62 60Z', '#c98d5e'); for (const x of [58, 80, 102]) wheatEar(k, x, 26, 0.5); k.rr(24, 60, 112, 28, 10, '#cfc9c0'); k.rr(18, 88, 124, 28, 10, '#b9b3aa'); k.line('M70 66 L62 82 M94 66 L86 82 M60 94 L52 110 M106 94 L98 110', '#948d84', 4); k.p('M30 118 L130 118 L122 140 L38 140Z', '#8f5b2e'); k.ell(80, 120, 38, 8, '#fff', 0, INK, 3); }
export function mkOven(k: Pen) { k.rr(96, 2, 22, 40, 4, '#a85a3e'); k.p('M12 140 L12 84 Q14 26 80 26 Q146 26 148 84 L148 140Z', '#d9795a'); for (const [x, y] of [[26, 66], [118, 62], [22, 104], [126, 104], [66, 34]]) k.rr(x, y, 20, 10, 3, '#b85f42', null); k.p('M44 122 L44 96 Q46 66 80 66 Q114 66 116 96 L116 122Z', '#4b2e1e'); k.p('M56 120 Q52 98 66 92 Q68 104 76 96 Q80 80 90 92 Q92 102 100 96 Q108 110 102 120Z', '#ff9a3c', null); k.p('M68 120 Q68 108 80 104 Q92 110 90 120Z', '#ffd44d', null); k.rr(34, 120, 92, 14, 5, '#b9b3aa'); }
export function mkDairy(k: Pen) { k.ell(80, 134, 44, 7, 'rgba(60,40,20,.25)', 0, null); k.p('M26 58 L134 58 Q136 126 80 128 Q24 126 26 58Z', '#c96a4a'); k.ell(80, 58, 55, 15, '#b35a3c'); k.ell(80, 60, 45, 10, '#fff8e6', 0, null); k.line('M86 58 L110 8', INK, 13); k.line('M86 58 L110 8', '#c98d5e', 6); k.p('M42 80 Q44 106 62 114', null, '#e8947a', 7); }

// ---------- Tri du compost, cadres 100 × 100 ----------
export const WASTE_ART: Record<string, (k: Pen) => void> = {
  w_peel: (k) => { k.p('M48 14 Q40 44 12 62 Q10 74 24 72 Q44 62 50 50 Q52 74 46 90 Q56 96 62 84 Q66 62 58 48 Q74 62 90 60 Q94 48 82 46 Q62 38 58 14Z', '#ffd44d'); k.rr(46, 6, 13, 12, 3, '#8f5b2e', INK, 3); k.line('M50 24 Q46 48 26 62 M54 24 Q60 56 56 80', '#fff2b8', 4); },
  w_core: (k) => { k.p('M24 22 Q48 12 76 22 Q54 36 56 50 Q56 66 76 78 Q50 92 24 78 Q44 64 44 50 Q44 36 24 22Z', '#ffe9b8'); k.p('M24 22 Q48 12 76 22 Q70 30 64 30 Q48 24 36 30Z M76 78 Q50 92 24 78 Q30 70 38 70 Q50 78 62 70Z', '#ef4b3a', INK, 3); k.ell(50, 46, 3, 5, '#5a3420', 0.3, null).ell(50, 58, 3, 5, '#5a3420', -0.3, null); k.line('M50 18 Q50 8 58 5', '#8f5b2e', 5); },
  w_straw: (k) => { k.at(8, 18, 1.5, () => bale(k)); k.line('M10 88 L34 82 M60 90 L88 84', '#dba022', 5); },
  w_leaf: (k) => { k.at(38, 46, 1, () => { k.p('M0 34 Q-34 8 0 -36 Q34 8 0 34Z', '#ff8f4a'); k.line('M0 40 L0 -20 M0 10 L-12 0 M0 10 L12 0', '#b5561c', 3.5); }, -0.5); k.at(68, 60, 0.8, () => { k.p('M0 34 Q-34 8 0 -36 Q34 8 0 34Z', '#ffc93c'); k.line('M0 40 L0 -20 M0 10 L-12 0 M0 10 L12 0', '#c98d1c', 3.5); }, 0.6); },
  w_bottle: (k) => { k.p('M40 18 L40 28 Q28 36 28 48 L28 86 Q28 94 36 94 L64 94 Q72 94 72 86 L72 48 Q72 36 60 28 L60 18Z', 'rgba(143,220,245,.85)'); k.rr(37, 6, 26, 13, 4, '#ef4b3a'); k.rr(29, 54, 42, 20, 1, '#fff', INK, 3); k.line('M36 42 L36 50', '#fff', 5); },
  w_can: (k) => { k.rr(22, 18, 56, 70, 8, '#cfd6dc'); k.rr(22, 36, 56, 32, 1, '#58b947', INK, 3); k.ell(50, 20, 28, 9, '#e3e6ea'); k.p('M34 14 Q50 -6 70 10', null, INK, 5); k.circ(50, 52, 9, '#ffd44d', INK, 3); },
  w_jar: (k) => { k.rr(22, 26, 56, 66, 12, 'rgba(190,235,225,.9)'); k.rr(26, 10, 48, 17, 5, '#9b6bdf'); k.line('M32 42 L32 74', '#fff', 6); k.line('M56 40 L64 52 L56 60 L66 74', '#7fb8ac', 3.5); },
};
/** Bacs 200 × 120 */
export function binCompost(k: Pen) { k.p('M18 30 Q50 4 100 16 Q150 2 182 30Z', '#7a4a28'); k.line('M52 20 Q62 8 72 18 Q80 26 90 14', '#ff9fb2', 7); k.p('M130 16 Q132 0 148 -2 Q150 12 130 16Z', '#8bdc4a', INK, 3); for (const y of [30, 60, 90]) k.rr(10, y, 180, 26, 5, '#a56c40'); for (const x of [16, 170]) k.rr(x, 24, 14, 94, 4, '#8f5b2e'); }
export function binRecycle(k: Pen) { k.p('M22 32 L178 32 L164 116 L36 116Z', '#3f9be8'); k.rr(12, 14, 176, 22, 8, '#ffd44d'); k.at(100, 74, 0.9, () => { for (let i = 0; i < 3; i++) k.at(0, 0, 1, () => { k.line('M-14 -20 L10 -20', '#fff', 8); k.p('M8 -32 L24 -20 L8 -8Z', '#fff', null); }, (i * Math.PI * 2) / 3); }); }

// ---------- Formes de pain, cadre 100 × 100 ----------
export const SHAPE_PATH: Record<Shape, string> = {
  rond: 'M50 10 A40 40 0 1 1 49.9 10Z',
  carre: 'M14 14 L86 14 L86 86 L14 86Z',
  triangle: 'M50 12 L90 84 L10 84Z',
  rectangle: 'M6 28 L94 28 L94 72 L6 72Z',
  etoile: 'M50 6 L61 37 L94 38 L68 58 L77 90 L50 71 L23 90 L32 58 L6 38 L39 37Z',
};
export function dough(k: Pen, s: Shape, baked: boolean) { k.p(SHAPE_PATH[s], baked ? '#e09a4a' : '#fff0cf', INK, 5); if (baked) k.line('M38 44 L46 58 M54 44 L62 58', '#fff0cf', 5); else for (const [x, y] of [[44, 48], [56, 60], [58, 44]]) k.circ(x, y, 2.5, '#e8cfa0', null); }

// ---------- Icônes 80 × 80 ----------
const mini = (fn: (k: Pen) => void, x: number, y: number, s: number) => (k: Pen) => { k.at(x, y, s, () => fn(k)); };
export const ICONS2: Record<string, (k: Pen) => void> = {
  cow: mini((k) => cow(k, 'boubou'), -1, 12, 0.4),
  sheep: mini((k) => sheep(k, 'beatrice', false), 1, 7, 0.49),
  pig: mini((k) => pig(k, 'tirebouchon'), 1, 10, 0.44),
  craft: mini(mkMill, 0, 3, 0.5),
  orders: (k) => { k.rr(6, 18, 68, 48, 6, '#fff'); k.line('M8 22 L40 46 L72 22', INK, 4); k.circ(40, 48, 9, '#ef4b3a', INK, 3); },
  foin: (k) => { k.at(6, 14, 1.24, () => bale(k)); },
  pommes: (k) => { k.at(0, 24, 0.95, () => apple(k)); k.at(38, 24, 0.95, () => apple(k)); k.at(19, 4, 0.95, () => apple(k)); },
  stock: (k) => { k.at(4, 26, 0.4, () => { k.c.translate(0, 0); k.p('M8 48 L172 48 L154 112 Q90 122 26 112Z', '#d9a066', INK, 9); k.line('M20 74 L160 74 M24 96 L156 96', '#a56c40', 8); }); k.at(8, 8, 0.72, () => milk(k)); k.at(36, 12, 0.46, () => bread(k)); k.at(6, 34, 1, () => { k.p('M0 12 L70 12 L62 38 Q34 42 8 38Z', '#d9a066'); k.line('M6 24 L64 24', '#a56c40', 3); }); },
};
