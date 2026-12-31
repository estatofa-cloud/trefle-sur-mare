/** Transforme les dessins en textures, une seule fois au démarrage. */
import type Phaser from 'phaser';
import { Pen, seeded, INK } from './pen';
import * as T from './things';
import * as G from './goods';
import { cow, COWS, pig, PIGS, sheep, SHEEP } from './animals';
import * as N from './nature';
import type { Shape } from '../core/problems';
import { ADULTS, bust, dog, face, hen, HEN_IDS, KIDS, mouse } from './people';
import { view } from '../core/view';

/** Échelle de dessin de chaque texture (pixels réels par unité de jeu). */
export const density: Record<string, number> = {};
export const CELL = 76;
export const WORLD = { w: 1700, h: 1290 };
export const FIELD = { x: 450, y: 380 };

export function tex(scene: Phaser.Scene, key: string, w: number, h: number, draw: (k: Pen) => void, d = view.R) {
  if (scene.textures.exists(key)) return key;
  const t = scene.textures.createCanvas(key, Math.ceil(w * d), Math.ceil(h * d))!;
  const c = t.getContext();
  c.scale(d, d);
  draw(new Pen(c));
  t.refresh();
  density[key] = d;
  return key;
}

export function makeTextures(s: Phaser.Scene) {
  KIDS.forEach((f, i) => tex(s, `kid${i}`, 120, 124, (k) => face(k, f)));
  ADULTS.forEach((f, i) => tex(s, `v${i}`, 160, 200, (k) => bust(k, f)));
  HEN_IDS.forEach((id) => tex(s, `hen_${id}`, 142, 140, (k) => hen(k, id)));
  tex(s, 'mouse', 130, 140, mouse);
  tex(s, 'dog', 132, 84, dog);
  for (const p of Object.keys(T.PAINTS)) tex(s, `tractor_${p}`, 140, 112, (k) => T.tractor(k, p));
  tex(s, 'combine', 172, 150, T.combine);
  tex(s, 'i_plough', 100, 120, T.plough);
  tex(s, 'i_sow', 100, 120, T.seeder);
  tex(s, 'i_water', 134, 120, T.tanker);
  tex(s, 'henhouse', 240, 220, T.henhouse);
  tex(s, 'house', 260, 222, T.house);
  tex(s, 'market', 260, 220, T.market);
  tex(s, 'shop', 260, 220, T.shop);
  tex(s, 'scarecrow', 120, 160, T.scarecrow);
  tex(s, 'mill', 180, 226, T.mill);
  tex(s, 'sails', 160, 160, T.sails);
  tex(s, 'pond', 204, 128, T.pond);
  tex(s, 'flowers', 126, 96, T.flowers);
  for (let q = 0; q < 4; q++) { tex(s, `tree1_${q}`, 140, 172, (k) => N.treeIn(k, q, '#ef4b3a')); tex(s, `tree2_${q}`, 140, 172, (k) => N.treeIn(k, q, '#ffb52e')); }
  tex(s, 'bush', 104, 62, T.bush);
  tex(s, 'fence', 100, 62, T.fence);
  for (const kind of ['fallow', 'ploughed', 'wet'] as const) tex(s, kind, CELL, CELL, (k) => T.soil(k, kind, CELL));
  for (const kind of ['seeds', 'sprout', 'thirsty', 'green', 'gold'] as const) tex(s, kind, 84, 110, (k) => T.crop(k, kind));
  tex(s, 'sack_wheat', 74, 90, (k) => T.sack(k, 'wheat'));
  tex(s, 'sack_seed', 74, 90, (k) => T.sack(k, 'seed'));
  tex(s, 'sack_ten', 74, 90, (k) => T.sack(k, 'ten'));
  tex(s, 'egg', 44, 54, T.egg);
  tex(s, 'bale', 56, 46, T.bale);
  tex(s, 'seed', 20, 16, (k) => k.ell(10, 8, 7, 5, '#ffd86b', 0.4, INK, 2.5));
  tex(s, 'trailer', 140, 94, T.trailer);
  tex(s, 'box4', 108, 112, (k) => T.eggbox(k, 4));
  tex(s, 'box6', 154, 112, (k) => T.eggbox(k, 6));
  tex(s, 'basket', 180, 122, T.basket);
  tex(s, 'crate', 140, 88, T.crate);
  tex(s, 'nest', 120, 66, T.nest);
  for (const v of [1, 2]) tex(s, `m${v}`, 70, 70, (k) => T.money(k, v));
  for (const v of [5, 10, 20, 50]) tex(s, `m${v}`, 110, 68, (k) => T.money(k, v));
  for (const [name, draw] of Object.entries(T.ICONS)) tex(s, `ic_${name}`, 80, 80, draw);
  for (const id of COWS) tex(s, `cow_${id}`, 202, 140, (k) => { k.c.translate(1, 4); k.c.scale(0.98, 0.98); cow(k, id); });
  for (const id of SHEEP) { tex(s, `sheep_${id}`, 164, 140, (k) => sheep(k, id, false)); tex(s, `sheep_${id}_shorn`, 164, 140, (k) => sheep(k, id, true)); }
  for (const id of PIGS) tex(s, `pig_${id}`, 180, 140, (k) => pig(k, id));
  for (const [key, draw] of Object.entries({ barn: G.barn, fold: G.fold, sty: G.sty, workshop: G.workshop, board: G.board })) tex(s, key, 260, 220, draw);
  tex(s, 'radis', 70, 86, N.radis);
  tex(s, 'tomate', 70, 66, N.tomate);
  tex(s, 'citrouille', 84, 74, N.citrouille);
  tex(s, 'poireau', 60, 98, N.poireau);
  for (const v of ['radis', 'tomate', 'citrouille', 'poireau'] as const) tex(s, `ripe_${v}`, 84, 110, (k) => N.ripe(k, v));
  for (const [name, draw] of Object.entries(N.NATURE_ICONS)) tex(s, `ic_${name}`, 80, 80, draw);
  tex(s, 'shade', 230, 110, N.shade, 1);
  tex(s, 'flake', 12, 12, (k) => k.circ(6, 6, 4.5, '#fff', '#b4cde0', 1.2));
  tex(s, 'leaf', 20, 14, (k) => k.ell(10, 7, 7.5, 4.5, '#ef7a3a', 0.3, INK, 1.8));
  tex(s, 'milk', 60, 90, G.milk);
  tex(s, 'wool', 82, 70, G.wool);
  tex(s, 'flour', 74, 90, G.flour);
  tex(s, 'bread', 90, 68, G.bread);
  tex(s, 'cheese', 84, 66, G.cheese);
  tex(s, 'apple', 44, 46, G.apple);
  tex(s, 'bucket', 130, 120, G.bucket);
  tex(s, 'stone', 240, 240, G.stone);
  tex(s, 'vat', 240, 240, G.vat);
  for (const [key, draw] of Object.entries({ mk_mill: G.mkMill, mk_oven: G.mkOven, mk_dairy: G.mkDairy })) tex(s, key, 160, 144, draw);
  for (const [key, draw] of Object.entries(G.WASTE_ART)) tex(s, key, 100, 100, draw);
  tex(s, 'bin_compost', 200, 122, G.binCompost);
  tex(s, 'bin_recycle', 200, 122, G.binRecycle);
  for (const f of Object.keys(G.SHAPE_PATH) as Shape[]) { tex(s, `dough_${f}`, 100, 100, (k) => G.dough(k, f, false)); tex(s, `baked_${f}`, 100, 100, (k) => G.dough(k, f, true)); }
  for (const [name, draw] of Object.entries(G.ICONS2)) tex(s, `ic_${name}`, 80, 80, draw);
  tex(s, 'dust', 24, 24, (k) => k.circ(12, 12, 10, '#c79a6a', null));
  tex(s, 'drop', 16, 20, (k) => k.ell(8, 10, 5, 7, '#6fd3f2', 0, '#2d8fc4', 2));
  tex(s, 'straw', 20, 8, (k) => k.rr(1, 1, 18, 6, 3, '#ffd44d', '#c98d1c', 1.5));
  tex(s, 'confetti', 14, 14, (k) => k.rr(1, 1, 12, 12, 3, '#ffffff', null));
  tex(s, 'pad', 130, 80, (k) => { k.ell(65, 40, 60, 34, 'rgba(255,212,77,.55)', 0, '#fff', 5); k.c.setLineDash([10, 10]); k.ell(65, 40, 46, 25, null, 0, '#fff', 4); });
}

/** Le sol de la saison : grande image, donc une seule gardée en mémoire. */
export function groundFor(s: Phaser.Scene, season: number) {
  const key = `ground_${season}`;
  for (let q = 0; q < 4; q++) if (q !== season && s.textures.exists(`ground_${q}`)) s.textures.remove(`ground_${q}`);
  return tex(s, key, WORLD.w, WORLD.h, (k) => ground(k, season), Math.min(view.R, 1.25));
}
/** Prairie, chemins et petites touffes d'herbe. */
function ground(k: Pen, season: number) {
  const c = N.LAND[season];
  const { w, h } = WORLD, r = seeded(42);
  k.rr(0, 0, w, h, 0, c.base, null);
  for (let i = 0; i < 70; i++) k.ell(r() * w, r() * h, 40 + r() * 90, 20 + r() * 40, i % 2 ? c.light : c.dark, 0, null);
  const road = 'M-20 322 L1720 322 M330 322 Q330 560 340 700 Q360 860 620 860 L1200 860 Q1330 850 1330 700 L1330 322 M-20 1160 L1720 1160 M345 730 Q350 950 372 1160 M1326 740 Q1322 960 1302 1160';
  k.line(road, c.road[0], 88); k.line(road, c.road[1], 74); k.c.setLineDash([26, 34]); k.line(road, c.road[2], 7); k.c.setLineDash([]);
  k.rr(FIELD.x - 14, FIELD.y - 14, CELL * 10 + 28, CELL * 5 + 28, 18, '#7a4a28', INK, 5);
  for (let i = 0; i < 170; i++) {
    const x = r() * w, y = r() * h;
    if (y > 270 && y < 380) continue;
    if ((x > 270 && x < 1400 && y > 270 && y < 1100) || (y > 1090 && y < 1220)) continue;
    if (i % 4) k.line(`M${x} ${y} l-4 -10 M${x} ${y} l1 -13 M${x} ${y} l6 -9`, c.tuft, 3.5);
    else { for (let a = 0; a < 5; a++) k.circ(x + Math.cos(a * 1.257) * 5, y + Math.sin(a * 1.257) * 5, 4, c.bloom[i % 8 ? 0 : 1], null); k.circ(x, y, 3.5, '#ffc93c', null); }
  }
}
