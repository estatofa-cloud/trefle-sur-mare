/** Engins, bâtiments, plantes, objets et icônes. */
import { INK, seeded, type Pen } from './pen';

export const PAINTS: Record<string, [string, string]> = {
  coral: ['#ff6b4a', '#d94a2c'],
  blue: ['#3f9be8', '#2873b8'],
  violet: ['#9b6bdf', '#7546b8'],
};

function wheel(k: Pen, x: number, y: number, w: number, h: number) {
  k.rr(x, y, w, h, 6, '#3d3532');
  for (let i = x + 7; i < x + w - 3; i += 8) k.line(`M${i} ${y + 4} L${i} ${y + h - 4}`, '#6b615c', 3);
}

/** Patapouf vu du dessus, tourné vers la droite, 140 × 112. */
export function tractor(k: Pen, paint: string) {
  const [a, b] = PAINTS[paint];
  k.ell(70, 60, 62, 46, 'rgba(60,40,20,.18)', 0, null);
  wheel(k, 14, 4, 46, 24); wheel(k, 14, 84, 46, 24);
  wheel(k, 88, 12, 28, 17); wheel(k, 88, 83, 28, 17);
  k.line('M36 26 L36 86 M102 28 L102 84', INK, 8);
  k.rr(12, 30, 60, 52, 14, b);
  k.rr(58, 32, 70, 48, 18, a);
  k.rr(66, 38, 40, 7, 4, 'rgba(255,255,255,.45)', null);
  k.line('M76 56 L94 56 M76 64 L94 64', b, 4);
  k.circ(80, 73, 6, '#8b8580');
  k.eye(114, 43, 10, 0.3, 0).eye(114, 69, 10, 0.3, 0);
  k.line('M128 50 Q133 56 128 62', INK, 4);
  k.rr(16, 36, 40, 40, 16, '#4aa3e8');
  k.circ(60, 56, 9, null, '#2b1a12', 4);
}

/** Miam-Miam la moissonneuse, 170 × 150. */
export function combine(k: Pen) {
  k.ell(80, 80, 74, 58, 'rgba(60,40,20,.18)', 0, null);
  wheel(k, 76, 14, 44, 24); wheel(k, 76, 112, 44, 24); wheel(k, 18, 22, 28, 16); wheel(k, 18, 112, 28, 16);
  k.rr(10, 34, 112, 82, 18, '#ffc93c');
  k.rr(20, 42, 60, 8, 4, 'rgba(255,255,255,.5)', null);
  k.rr(18, 54, 44, 44, 10, '#b5712e'); k.ell(40, 76, 17, 15, '#ffe08a', 0, null);
  k.rr(72, 44, 40, 62, 12, '#8fdcf5');
  k.eye(108, 58, 10, 0.3).eye(108, 92, 10, 0.3);
  k.rr(130, 6, 30, 138, 10, '#ef4b3a');
  for (let y = 16; y < 140; y += 15) k.p(`M158 ${y} L168 ${y + 5} L158 ${y + 10}Z`, '#fff', INK, 2.5);
  for (let y = 20; y < 136; y += 16) k.line(`M137 ${y} L152 ${y + 8}`, '#ffd0c8', 4);
  k.rr(118, 62, 16, 26, 4, '#d9a321');
}

export function plough(k: Pen) {
  k.line('M96 60 L46 60', INK, 9); k.line('M96 60 L46 60', '#8b8580', 4);
  k.rr(34, 6, 15, 108, 7, '#ef4b3a');
  for (let y = 12; y < 110; y += 20) k.p(`M38 ${y} L38 ${y + 14} Q18 ${y + 16} 8 ${y + 6} Q22 ${y + 4} 38 ${y}Z`, '#cfd6dc', INK, 3);
}
export function seeder(k: Pen) {
  k.line('M96 60 L56 60', INK, 9); k.line('M96 60 L56 60', '#8b8580', 4);
  wheel(k, 26, 0, 28, 14); wheel(k, 26, 106, 28, 14);
  k.rr(20, 12, 42, 96, 10, '#58b947');
  k.rr(28, 20, 26, 80, 7, '#8f5b2e');
  const r = seeded(7);
  for (let i = 0; i < 26; i++) k.ell(33 + r() * 16, 25 + r() * 70, 4, 2.8, '#ffd86b', r() * 3, INK, 1.2);
  for (let y = 20; y < 108; y += 15) k.line(`M20 ${y} L8 ${y}`, '#6b615c', 5);
}
export function tanker(k: Pen) {
  k.line('M130 60 L100 60', INK, 9); k.line('M130 60 L100 60', '#8b8580', 4);
  k.rr(10, 6, 9, 108, 4, '#8b8580');
  for (let y = 12; y < 112; y += 16) k.circ(10, y, 4.5, '#6fd3f2', INK, 2.5);
  k.line('M18 60 L34 60', '#8b8580', 8);
  wheel(k, 52, 16, 34, 16); wheel(k, 52, 88, 34, 16);
  k.rr(30, 28, 82, 64, 30, '#4db8ea');
  k.rr(46, 36, 48, 9, 5, 'rgba(255,255,255,.6)', null);
  k.circ(71, 62, 13, '#2d8fc4'); k.dot(64, 60, 3.5).dot(78, 60, 3.5).smile(71, 65, 4, 2.5);
}

// ---------- Bâtiments (vus de face) ----------
export function henhouse(k: Pen) {
  k.ell(120, 206, 104, 12, 'rgba(60,40,20,.2)', 0, null);
  for (const x of [48, 180]) k.rr(x, 166, 12, 40, 4, '#8f5b2e');
  k.rr(34, 80, 172, 96, 10, '#e8574a');
  for (const x of [66, 98, 142, 174]) k.line(`M${x} 84 L${x} 172`, '#c4402f', 3);
  k.p('M14 92 L120 14 L226 92 L206 104 L120 44 L34 104Z', '#3cb6a6');
  k.p('M92 176 L92 128 Q92 104 120 104 Q148 104 148 128 L148 176Z', '#5a3420');
  k.p('M92 174 L148 174 L168 210 L72 210Z', '#c98d5e');
  for (const y of [184, 194, 203]) k.line(`M${94 - (y - 174) * 0.5} ${y} L${146 + (y - 174) * 0.5} ${y}`, INK, 3);
  k.circ(120, 74, 17, '#fff6e0'); k.ell(120, 75, 7, 9, '#ffd9a0', 0, INK, 3);
  k.rr(46, 112, 32, 28, 6, '#8fdcf5'); k.line('M62 112 L62 140 M46 126 L78 126', INK, 3);
  k.rr(162, 112, 32, 28, 6, '#8fdcf5'); k.line('M178 112 L178 140 M162 126 L194 126', INK, 3);
}
export function house(k: Pen) {
  k.ell(130, 208, 116, 12, 'rgba(60,40,20,.2)', 0, null);
  k.rr(176, 14, 26, 60, 4, '#c96a4a');
  k.rr(30, 88, 200, 118, 10, '#fff2d6');
  k.p('M10 100 L70 22 L190 22 L250 100Z', '#ff9a3c');
  for (const y of [48, 74]) k.line(`M${70 - (y - 22) * 0.62} ${y} Q130 ${y + 12} ${190 + (y - 22) * 0.62} ${y}`, '#e07b1f', 4);
  k.p('M106 206 L106 150 Q106 128 130 128 Q154 128 154 150 L154 206Z', '#5aa9e6'); k.circ(145, 172, 4, '#ffd86b', INK, 2.5);
  for (const x of [48, 172]) { k.rr(x, 122, 42, 38, 8, '#8fdcf5'); k.line(`M${x + 21} 122 L${x + 21} 160 M${x} 141 L${x + 42} 141`, INK, 3); k.rr(x - 4, 160, 50, 12, 5, '#c96a4a', INK, 3); for (const d of [6, 20, 34]) k.circ(x + d, 158, 6, ['#ff6fae', '#ffd44d', '#ff6fae'][(d - 6) / 14], INK, 2.5); }
}
function awning(k: Pen, x: number, y: number, w: number, a: string, b: string) {
  const n = 7, s = w / n;
  for (let i = 0; i < n; i++) k.p(`M${x + i * s} ${y} L${x + (i + 1) * s} ${y} L${x + (i + 1) * s} ${y + 34} Q${x + (i + 0.5) * s} ${y + 54} ${x + i * s} ${y + 34}Z`, i % 2 ? b : a, INK, 3.5);
}
export function market(k: Pen) {
  k.ell(130, 206, 116, 12, 'rgba(60,40,20,.2)', 0, null);
  for (const x of [28, 220]) k.rr(x, 50, 12, 152, 4, '#8f5b2e');
  k.rr(40, 70, 180, 70, 4, '#7a4a28');
  k.rr(16, 138, 228, 64, 8, '#c98d5e'); k.line('M18 160 L242 160 M18 182 L242 182', '#a56c40', 3);
  awning(k, 8, 30, 244, '#ff6b4a', '#fff6e0');
  k.rr(34, 116, 56, 26, 5, '#e0a865'); for (const d of [0, 13, 26, 39]) k.ell(43 + d, 114, 8, 10, '#ffe9cf', 0, INK, 2.5);
  k.rr(168, 116, 56, 26, 5, '#e0a865'); for (const d of [0, 13, 26, 39]) wheatEar(k, 177 + d, 122, 0.5);
  k.p('M130 30 L130 4 L160 12 L132 20', '#ffd44d');
}
export function shop(k: Pen) {
  k.ell(130, 206, 116, 12, 'rgba(60,40,20,.2)', 0, null);
  k.rr(26, 60, 208, 144, 10, '#b592ec');
  k.rr(46, 116, 100, 58, 8, '#fff2b8'); k.line('M96 116 L96 174', INK, 3);
  k.p('M166 204 L166 142 Q166 122 190 122 Q214 122 214 142 L214 204Z', '#3cb6a6'); k.circ(206, 168, 4, '#ffd86b', INK, 2.5);
  awning(k, 12, 70, 236, '#58b947', '#fff6e0');
  k.rr(66, 14, 128, 50, 14, '#ffd44d');
  k.at(130, 40, 0.5, () => barrow(k));
  k.at(70, 152, 0.34, () => { k.c.translate(-60, -80); scarecrow(k); });
  k.circ(120, 156, 11, '#ff6fae', INK, 3).circ(120, 156, 4, '#ffd44d', null);
}
function barrow(k: Pen) {
  k.line('M-10 20 L-64 -4 M-20 22 L-32 40', INK, 8);
  k.p('M-40 -22 L46 -22 L28 20 L-22 20Z', '#ef4b3a', INK, 6); k.circ(42, 28, 14, '#5a5350', INK, 6).circ(42, 28, 4, '#fff', null);
}
export function scarecrow(k: Pen) {
  k.rr(55, 60, 11, 96, 4, '#8f5b2e'); k.rr(8, 70, 104, 10, 4, '#8f5b2e');
  k.p('M22 62 L98 62 L104 86 L84 86 L88 124 L32 124 L36 86 L16 86Z', '#4aa3e8'); k.rr(66, 98, 16, 15, 3, '#ffd44d', INK, 3);
  k.line('M12 72 L2 62 M12 76 L0 76 M12 80 L2 90 M108 72 L118 62 M108 76 L120 76 M108 80 L118 90', '#ffd44d', 4);
  k.circ(60, 42, 23, '#ffe3a6'); k.dot(52, 40, 4).dot(68, 40, 4).smile(60, 47, 8, 3); k.p('M60 42 L68 46 L58 47Z', '#ff8f4a', INK, 2);
  k.ell(60, 24, 34, 8, '#a0643c'); k.p('M40 24 Q42 2 60 4 Q78 2 80 24Z', '#a0643c');
}
export function mill(k: Pen) {
  k.ell(90, 214, 66, 10, 'rgba(60,40,20,.2)', 0, null);
  k.p('M48 212 L62 72 L118 72 L132 212Z', '#fff2d6'); k.p('M52 78 Q58 30 90 28 Q122 30 128 78Z', '#ef6a4a');
  k.p('M74 212 L74 178 Q74 162 90 162 Q106 162 106 178 L106 212Z', '#8f5b2e'); k.circ(90, 128, 12, '#8fdcf5');
}
export function sails(k: Pen) {
  for (let i = 0; i < 4; i++) k.at(80, 80, 1, () => { k.line('M0 0 L0 -74', '#8f5b2e', 6); k.rr(2, -74, 24, 50, 4, '#fff6e0', INK, 3); k.line('M2 -58 L26 -58 M2 -41 L26 -41', INK, 2.5); }, (i * Math.PI) / 2);
  k.circ(80, 80, 9, '#ffd44d');
}
export function pond(k: Pen) {
  k.p('M14 74 Q10 24 74 18 Q150 4 186 38 Q214 74 176 104 Q110 132 52 116 Q16 104 14 74Z', '#b9d987');
  k.p('M28 72 Q26 36 78 32 Q146 18 174 46 Q194 74 166 94 Q110 116 60 104 Q30 96 28 72Z', '#6fd3f2');
  k.line('M60 60 Q72 54 84 60 M120 86 Q132 80 144 86', '#fff', 4);
  k.ell(60, 88, 14, 7, '#58b947', 0, INK, 3).circ(62, 84, 5, '#ff9fd0', INK, 2);
  k.at(116, 54, 1, () => { k.p('M-26 4 Q-34 -8 -20 -8 Q-4 -2 4 -10 Q0 -30 16 -30 Q32 -28 28 -10 Q30 16 0 16 Q-22 16 -26 4Z', '#ffd44d'); k.p('M28 -18 L42 -14 L28 -9Z', '#ff8f1c', INK, 3); k.dot(20, -18, 3.5); k.line('M-14 2 Q-2 10 10 0', INK, 3); });
}
export function flowers(k: Pen) {
  const cols = ['#ff6fae', '#ffd44d', '#ff8f4a', '#c9a0ff', '#ffffff'];
  [[24, 40], [54, 24], [84, 38], [40, 62], [72, 64], [102, 58]].forEach(([x, y], i) => {
    k.line(`M${x} ${y} L${x} ${y + 26}`, '#4c9a2a', 5); k.ell(x + 7, y + 20, 7, 4, '#7ac943', -0.5, INK, 2);
    for (let a = 0; a < 5; a++) k.circ(x + Math.cos(a * 1.257) * 8, y + Math.sin(a * 1.257) * 8, 6.5, cols[i % 5], INK, 2.5);
    k.circ(x, y, 5.5, '#ffb52e', INK, 2);
  });
}
export function tree(k: Pen, fruit: string) {
  k.ell(70, 160, 42, 9, 'rgba(60,40,20,.2)', 0, null);
  k.p('M58 160 L62 104 L78 104 L84 160Z', '#8f5b2e');
  k.p('M20 92 Q2 70 24 54 Q22 24 54 24 Q72 4 94 22 Q124 26 120 56 Q138 76 116 94 Q104 114 78 106 Q48 120 20 92Z', '#58b947');
  k.p('M34 58 Q38 36 60 36', null, '#9be07a', 7);
  for (const [x, y] of [[44, 78], [70, 58], [98, 72], [78, 90], [92, 42]]) k.circ(x, y, 7, fruit, INK, 3);
}
export function bush(k: Pen) {
  k.p('M8 56 Q0 34 22 30 Q28 8 50 16 Q74 6 82 28 Q104 34 94 56Z', '#6cc24a'); k.p('M26 40 Q30 28 42 28', null, '#a8e582', 5);
}
export function fence(k: Pen) {
  k.rr(0, 16, 100, 9, 3, '#d9a066', INK, 3).rr(0, 36, 100, 9, 3, '#d9a066', INK, 3);
  for (const x of [14, 62]) k.p(`M${x} 58 L${x} 10 L${x + 9} 2 L${x + 18} 10 L${x + 18} 58Z`, '#e8b67c', INK, 3);
}

// ---------- Champ ----------
export function soil(k: Pen, kind: 'fallow' | 'ploughed' | 'wet', size: number) {
  const base = { fallow: '#d8b46a', ploughed: '#9a643c', wet: '#6e4429' }[kind];
  k.rr(-1, -1, size + 2, size + 2, 0, base, null);
  const r = seeded(kind.length * 13);
  if (kind === 'fallow') {
    for (let i = 0; i < 9; i++) { const x = 8 + r() * (size - 16), y = 14 + r() * (size - 20); k.line(`M${x} ${y} L${x - 4} ${y - 9} M${x} ${y} L${x + 1} ${y - 11} M${x} ${y} L${x + 5} ${y - 8}`, i % 3 ? '#b98f45' : '#8fb84a', 3); }
  } else {
    const dark = kind === 'wet' ? '#523019' : '#7d4d2b', light = kind === 'wet' ? '#865638' : '#b57d50';
    for (let y = 9; y < size; y += 19) { k.line(`M-2 ${y} L${size + 2} ${y}`, dark, 8); k.line(`M-2 ${y - 7} L${size + 2} ${y - 7}`, light, 4); }
  }
}
export function wheatEar(k: Pen, x: number, y: number, s: number, col = '#ffc93c') {
  k.at(x, y, s, () => {
    k.line('M0 30 L0 -20', '#d99a1c', 5);
    for (let i = 0; i < 4; i++) for (const d of [-1, 1]) k.ell(d * 6, -8 - i * 9, 5, 8, col, d * 0.45, INK, 2.5);
    k.ell(0, -46, 5, 9, col, 0, INK, 2.5);
  });
}
/** Pousses : cadre 84 × 110, pied en bas. */
export function crop(k: Pen, kind: 'seeds' | 'sprout' | 'thirsty' | 'green' | 'gold') {
  if (kind === 'seeds') { for (const [x, y] of [[16, 76], [38, 72], [62, 77], [24, 95], [48, 97], [70, 94]]) k.ell(x, y, 5, 3.4, '#ffd86b', 0.5, INK, 2); return; }
  const spots = [[18, 78], [44, 74], [68, 79], [28, 102], [56, 102]];
  for (const [x, y] of spots) {
    if (kind === 'sprout') k.p(`M${x} ${y} Q${x - 2} ${y - 12} ${x - 11} ${y - 16} Q${x - 12} ${y - 5} ${x} ${y} Q${x + 2} ${y - 16} ${x + 12} ${y - 19} Q${x + 13} ${y - 6} ${x} ${y}Z`, '#8bdc4a', INK, 2.5);
    if (kind === 'thirsty') { k.line(`M${x} ${y} Q${x} ${y - 20} ${x + 10} ${y - 14}`, '#b9a03a', 5); k.p(`M${x + 6} ${y - 18} Q${x + 18} ${y - 14} ${x + 14} ${y - 2} Q${x + 6} ${y - 6} ${x + 6} ${y - 18}Z`, '#d6c25a', INK, 2.5); }
    if (kind === 'green') k.p(`M${x} ${y} Q${x - 4} ${y - 26} ${x - 13} ${y - 34} Q${x - 1} ${y - 30} ${x} ${y - 14} Q${x - 1} ${y - 40} ${x + 3} ${y - 48} Q${x + 7} ${y - 34} ${x + 3} ${y - 14} Q${x + 6} ${y - 30} ${x + 15} ${y - 32} Q${x + 6} ${y - 18} ${x} ${y}Z`, '#5cc040', INK, 2.5);
    if (kind === 'gold') wheatEar(k, x, y - 24, 0.8);
  }
}

// ---------- Objets ----------
export function sack(k: Pen, icon: 'wheat' | 'seed' | 'ten') {
  k.p('M14 30 Q2 60 12 82 Q36 92 62 82 Q72 58 60 30 Q36 38 14 30Z', '#e8c48c'); k.p('M18 30 Q8 12 26 14 Q37 6 48 14 Q66 12 56 30 Q36 40 18 30Z', '#f5dcae'); k.line('M17 31 Q37 40 57 31', '#ef4b3a', 5);
  if (icon === 'wheat') wheatEar(k, 37, 66, 0.55);
  if (icon === 'seed') for (const [x, y] of [[28, 58], [44, 56], [36, 70]]) k.ell(x, y, 6, 4.4, '#ffd86b', 0.5, INK, 2);
  if (icon === 'ten') k.text('10', 37, 62, 27);
}
export function egg(k: Pen) { k.p('M22 3 C33 3 41 21 41 33 C41 44 33 51 22 51 C11 51 3 44 3 33 C3 21 11 3 22 3Z', '#fff0da', INK, 3.5); k.ell(15, 22, 4, 7, '#fff', 0.4, null); }
export function bale(k: Pen) { k.rr(3, 6, 50, 34, 8, '#ffcf4d', INK, 3.5); k.line('M12 14 L24 14 M32 13 L44 14 M10 23 L20 22 M26 24 L46 23 M14 32 L30 32', '#dba022', 3); k.line('M19 7 L19 39 M37 7 L37 39', '#ef4b3a', 3.5); }
export function trailer(k: Pen) { k.circ(34, 78, 13, '#3d3532').circ(106, 78, 13, '#3d3532').circ(34, 78, 5, '#fff', null).circ(106, 78, 5, '#fff', null); k.rr(6, 8, 128, 62, 10, '#58b947'); k.rr(16, 16, 108, 44, 6, '#3f8a33', null); }
export function eggbox(k: Pen, slots: number) { const n = slots / 2; k.rr(3, 3, n * 46 + 10, 106, 12, '#9ab8d8'); for (let i = 0; i < slots; i++) k.ell(31 + (i % n) * 46, 31 + Math.floor(i / n) * 50, 18, 20, '#7b9abf', 0, INK, 3); }
export function basket(k: Pen) { k.p('M30 50 Q34 11 90 11 Q146 11 150 50', null, INK, 13); k.p('M30 50 Q34 11 90 11 Q146 11 150 50', null, '#c98d5e', 6); k.p('M8 48 L172 48 L154 112 Q90 122 26 112Z', '#d9a066'); k.line('M16 66 L164 66 M20 84 L160 84 M25 101 L155 101', '#a56c40', 4); k.line('M50 50 L58 114 M90 50 L90 116 M130 50 L122 114', '#a56c40', 4); }
export function crate(k: Pen) { k.rr(3, 3, 134, 82, 8, '#d9a066'); k.line('M5 30 L135 30 M5 58 L135 58', '#a56c40', 4); }
export function nest(k: Pen) { k.p('M6 30 Q60 6 114 30 Q112 62 60 62 Q8 62 6 30Z', '#e0a840'); k.line('M14 40 L44 34 M34 52 L70 42 M62 56 L98 40 M80 34 L108 38 M20 50 L10 40', '#b5782a', 4); }
export function money(k: Pen, v: number) {
  if (v >= 5) { const c = { 5: '#a9c7b2', 10: '#ffa08a', 20: '#8fc4f0', 50: '#ffc27a' }[v]!; k.rr(3, 3, 104, 62, 9, c); k.rr(11, 11, 88, 46, 6, null, 'rgba(255,255,255,.8)', 3); k.text(`${v} €`, 55, 35, 28); return; }
  k.circ(35, 35, 31, v === 1 ? '#e3e6ea' : '#ffc93c'); k.circ(35, 35, 22, v === 1 ? '#ffc93c' : '#e3e6ea', INK, 2.5); k.text(String(v), 35, 37, 28);
}

// ---------- Icônes (cadre 80 × 80) ----------
export const ICONS: Record<string, (k: Pen) => void> = {
  plough: (k) => { k.p('M4 62 Q20 52 40 62 Q58 52 76 62 L76 74 L4 74Z', '#9a643c'); k.line('M12 18 L52 18 L60 32', '#ef4b3a', 9); for (const x of [18, 38]) k.p(`M${x} 18 L${x + 8} 18 Q${x + 24} 42 ${x + 12} 58 Q${x + 12} 40 ${x} 18Z`, '#cfd6dc', INK, 3); },
  sow: (k) => { k.at(40, 34, 0.72, () => { k.c.translate(-37, -46); sack(k, 'seed'); }); for (const [x, y] of [[12, 70], [30, 72], [50, 72], [68, 70]]) k.ell(x, y, 5, 3.6, '#ffd86b', 0.4, INK, 2); },
  water: (k) => { k.p('M40 6 Q66 38 62 54 Q58 74 40 74 Q22 74 18 54 Q14 38 40 6Z', '#4db8ea'); k.line('M28 52 Q30 62 38 64', '#fff', 5); },
  harvest: (k) => { wheatEar(k, 20, 50, 0.8); wheatEar(k, 60, 50, 0.8); wheatEar(k, 40, 50, 0.84); k.line('M18 66 Q40 74 62 66', '#ef4b3a', 7); },
  hens: (k) => k.at(38, 40, 0.54, () => { k.c.translate(-70, -70); hen0(k); }) && undefined,
  eggs: (k) => { k.at(16, 18, 0.95, () => egg(k), -0.15); k.at(36, 22, 0.95, () => egg(k), 0.1); },
  market: (k) => { k.rr(14, 34, 52, 38, 4, '#c98d5e'); awning(k, 6, 12, 68, '#ff6b4a', '#fff6e0'); },
  shop: (k) => k.at(42, 38, 0.6, () => barrow(k)) && undefined,
  wait: (k) => { k.p('M8 74 Q40 54 72 74Z', '#9a643c'); k.line('M40 62 L40 36', '#4c9a2a', 6); k.p('M40 42 Q16 44 14 20 Q38 18 40 42Z', '#8bdc4a'); k.p('M40 36 Q42 10 66 8 Q68 34 40 36Z', '#8bdc4a'); },
  speaker: (k) => { k.p('M8 30 L24 30 L42 14 L42 66 L24 50 L8 50Z', '#fff'); k.line('M52 28 Q60 40 52 52 M60 18 Q76 40 60 62', '#fff', 6); },
  lock: (k) => { k.line('M26 38 L26 26 Q26 10 40 10 Q54 10 54 26 L54 38', INK, 13); k.line('M26 38 L26 26 Q26 10 40 10 Q54 10 54 26 L54 38', '#c9d3dc', 6); k.rr(14, 36, 52, 38, 9, '#ffc93c'); k.circ(40, 52, 5, INK, null); k.line('M40 54 L40 63', INK, 5); },
  gear: (k) => { for (let i = 0; i < 8; i++) k.at(40, 40, 1, () => k.rr(-7, -35, 14, 18, 4, '#a9b6c2'), (i * Math.PI) / 4); k.circ(40, 40, 24, '#a9b6c2'); k.circ(40, 40, 22, '#a9b6c2', null); k.circ(40, 40, 9, '#fff6e0'); },
  chart: (k) => { k.rr(10, 44, 16, 28, 4, '#ff6b4a'); k.rr(32, 28, 16, 44, 4, '#ffc93c'); k.rr(54, 10, 16, 62, 4, '#58b947'); },
  check: (k) => { k.line('M14 42 L32 60 L66 20', INK, 19); k.line('M14 42 L32 60 L66 20', '#fff', 11); },
  back: (k) => { k.line('M46 14 L20 40 L46 66 M22 40 L66 40', INK, 19); k.line('M46 14 L20 40 L46 66 M22 40 L66 40', '#fff', 11); },
  play: (k) => k.p('M22 10 L68 40 L22 70Z', '#fff', INK, 5) && undefined,
  plus: (k) => { k.line('M40 12 L40 68 M12 40 L68 40', INK, 20); k.line('M40 12 L40 68 M12 40 L68 40', '#fff', 12); },
  pencil: (k) => { k.p('M14 66 L20 46 L54 12 L68 26 L34 60Z', '#ffd44d'); k.p('M14 66 L20 46 L34 60Z', '#f5dcae'); k.p('M54 12 L60 6 Q66 4 72 12 Q76 18 74 20 L68 26Z', '#ff7f95'); },
  erase: (k) => { k.p('M4 40 L26 14 L74 14 L74 66 L26 66Z', '#fff'); k.line('M38 28 L60 52 M60 28 L38 52', '#ef4b3a', 7); },
  grain: (k) => { k.p('M8 40 L72 40 Q68 72 40 72 Q12 72 8 40Z', '#4aa3e8'); k.p('M12 40 Q24 16 40 20 Q58 14 68 40Z', '#ffd86b'); for (const [x, y] of [[28, 32], [40, 27], [52, 33]]) k.circ(x, y, 2.5, '#c98d1c', null); },
  eau: (k) => { k.p('M10 34 L52 34 L48 72 L14 72Z', '#4db8ea'); k.line('M50 56 L72 26', INK, 12); k.line('M50 56 L72 26', '#4db8ea', 5); k.line('M12 34 Q30 4 50 34', INK, 5); for (const [x, y] of [[66, 44], [76, 40], [72, 56]]) k.ell(x, y, 3, 5, '#6fd3f2', 0, INK, 1.8); },
  brosse: (k) => { k.at(40, 40, 1, () => { k.rr(-34, -12, 68, 20, 10, '#c98d5e'); for (let x = -26; x < 30; x += 10) k.line(`M${x} 9 L${x} 24`, '#ff6fae', 6); }, -0.4); },
  soin: (k) => { k.at(40, 40, 1, () => { k.rr(-35, -14, 70, 28, 14, '#f5c79a'); k.rr(-13, -14, 26, 28, 3, '#fff2d6', INK, 3); k.line('M-6 0 L6 0 M0 -6 L0 6', '#ef4b3a', 5); }, -0.6); },
  heart: (k) => k.p('M40 70 Q4 44 10 24 Q16 6 34 14 L40 22 L46 14 Q64 6 70 24 Q76 44 40 70Z', '#ff5f7e') && undefined,
  star: (k) => k.p('M40 6 L50 30 L75 32 L56 48 L62 73 L40 59 L18 73 L24 48 L5 32 L30 30Z', '#ffd44d') && undefined,
  arrow: (k) => k.p('M6 30 L40 30 L40 12 L74 40 L40 68 L40 50 L6 50Z', '#ffd44d', INK, 5) && undefined,
  hand: (k) => k.p('M28 74 Q10 56 6 44 Q12 36 24 46 L24 14 Q30 4 37 14 L37 36 Q62 34 68 44 Q74 62 60 74Z', '#ffe0c2', INK, 5) && undefined,
};
function hen0(k: Pen) {
  k.p('M34 74 Q6 70 8 40 Q26 44 48 64Z', '#e6e0f5', INK, 6);
  k.p('M24 78 Q26 54 54 56 Q74 58 78 38 Q82 18 100 18 Q122 20 120 46 Q118 60 116 78 Q114 118 70 118 Q26 118 24 78Z', '#fff', INK, 6);
  k.p('M86 20 Q84 4 94 8 Q98 0 104 7 Q116 4 114 20Z', '#ef3e3e', INK, 6); k.p('M117 32 L140 41 L116 49Z', '#ffa01c', INK, 6);
  k.dot(102, 37, 7); k.p('M40 78 Q58 66 78 78 Q76 100 56 100 Q40 96 40 78Z', '#e6e0f5', INK, 6);
}
