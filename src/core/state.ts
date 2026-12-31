/** État d'une ferme + règles pures (sans affichage), faciles à tester. */
export type Level = 'petit' | 'grand';
export type Stage = 'plough' | 'sow' | 'water' | 'grow' | 'water2' | 'grow2' | 'harvest';
export type Tool = 'plough' | 'sow' | 'water' | 'harvest';
export type Need = 'grain' | 'eau' | 'brosse' | 'soin';
export type Item = 'egg' | 'wheat' | 'milk' | 'wool' | 'flour' | 'bread' | 'cheese' | Veg;
export type Veg = 'radis' | 'tomate' | 'citrouille' | 'poireau';
/** Ce qu'on sème : du blé en toute saison, ou le légume de la saison. */
export type Crop = 'wheat' | Veg;
export type Weather = 'sun' | 'cloud' | 'rain' | 'wind' | 'snow' | 'rainbow';
export type Kind = 'hen' | 'cow' | 'sheep' | 'pig';
export type Machine = 'mill' | 'oven' | 'dairy';
export type Skill = 'compter' | 'additionner' | 'multiplier' | 'partager' | 'monnaie' | 'formes' | 'lire' | 'trier';
export type GoalId = Tool | 'hens' | 'eggs' | 'cow' | 'sheep' | 'pig' | 'craft' | 'orders' | 'market' | 'shop' | 'wait';

export interface SkillState { level: number; okRun: number; koRun: number; ok: number; ko: number; /** Vient de monter d'un niveau : à féliciter. */ up?: boolean; /** Déjà au plus facile et encore des erreurs : l'indice s'affiche d'office. */ help?: boolean }
export interface HenState { id: string; need: Need | null; n: number; readyAt: number }
export interface PenState { animals: HenState[]; /** Ce qu'il reste à récolter. */ ready: number }
/** Une lettre du village. `plus` : quantité ajoutée dans la deuxième phrase (petit problème). */
export interface OrderLine { item: Item; qty: number; plus: number }
export interface Order { who: number; lines: OrderLine[]; reward: number }
export interface Profile {
  name: string;
  avatar: number;
  level: Level;
  money: number;
  stock: Record<Item, number>;
  field: { crop: Crop; stage: Stage; done: boolean[]; t0: number; seeds: boolean; /** Terre nourrie au compost. */ rich?: boolean };
  hens: HenState[];
  nest: number;
  owned: string[];
  paint: string;
  shopSeen: number;
  skills: Record<Skill, SkillState>;
  tractor: { x: number; y: number; a: number; tool: Tool | null };
  harvests: number;
  pens: Record<Exclude<Kind, 'hen'>, PenState>;
  compost: number;
  orders: Order[];
  /** Commande en cours, dans `orders` ; -1 si aucune. */
  active: number;
  delivered: number;
  /** Soins faits depuis la dernière moisson : évite d'oublier le champ. */
  chores: number;
  /** 0 printemps, 1 été, 2 automne, 3 hiver. Une récolte = une saison. */
  season: number;
  newSeason: boolean;
  weather: { kind: Weather; until: number };
  stickers: string[];
  /** Autocollants gagnés, pas encore regardés dans le carnet. */
  fresh: string[];
  /** Minutes de jeu par jour choisies par les parents ; 0 : sans limite. */
  limit: number;
  /** Temps joué, pour le jour `day` (« 2026-12-31 »), et depuis toujours. */
  play: { day: string; ms: number; total: number; warned: boolean };
}

export const COLS = 10;
export const ROWS = 5;
export const CELLS = COLS * ROWS;
export const MAX_LEVEL = 4;
/** Durée de pousse en millisecondes. */
export const GROW_MS: Record<Level, number> = { petit: 45000, grand: 28000 };
export const HEN_REST_MS = 90000;
export const PEN_REST_MS = 150000;
export const COMPOST_BONUS = 3;
export const BEE_BONUS = 2;
export const PRICE: Record<Level, Record<Item, number>> = {
  petit: { egg: 1, wheat: 2, milk: 2, wool: 2, flour: 3, bread: 4, cheese: 5, radis: 2, tomate: 3, citrouille: 3, poireau: 3 },
  grand: { egg: 2, wheat: 3, milk: 3, wool: 4, flour: 7, bread: 5, cheese: 10, radis: 4, tomate: 4, citrouille: 5, poireau: 4 },
};
export const HARVEST_SACKS = 8;

const skill = (): SkillState => ({ level: 0, okRun: 0, koRun: 0, ok: 0, ko: 0 });
const NEEDS: Need[] = ['grain', 'eau', 'brosse', 'soin'];

export const animal = (id: string, need: number): HenState => ({ id, need: NEEDS[need], n: 3, readyAt: 0 });

export function newProfile(name: string, avatar: number, level: Level): Profile {
  return {
    name, avatar, level, money: 0,
    stock: { egg: 0, wheat: 0, milk: 0, wool: 0, flour: 0, bread: 0, cheese: 0, radis: 0, tomate: 0, citrouille: 0, poireau: 0 },
    field: { crop: 'wheat', stage: 'plough', done: Array(CELLS).fill(false), t0: 0, seeds: false },
    hens: ['fusee', 'plumette', 'ronchonne', 'blablate'].map((id, i) => ({ id, need: NEEDS[i], n: 3 + i, readyAt: 0 })),
    nest: 0, owned: [], paint: 'coral', shopSeen: 0,
    skills: { compter: skill(), additionner: skill(), multiplier: skill(), partager: skill(), monnaie: skill(), formes: skill(), lire: skill(), trier: skill() },
    tractor: { x: 600, y: 330, a: 0, tool: null },
    harvests: 0,
    pens: {
      cow: { animals: [animal('duchesse', 0)], ready: 0 },
      sheep: { animals: [animal('nuage', 2)], ready: 0 },
      pig: { animals: [animal('gadoue', 1)], ready: 0 },
    },
    compost: 0, orders: [], active: -1, delivered: 0, chores: 0,
    season: 0, newSeason: true, weather: { kind: 'sun', until: 0 }, stickers: [], fresh: [],
    limit: 0, play: { day: '', ms: 0, total: 0, warned: false },
  };
}

/** Quel outil faut-il pour l'étape en cours ? (null : ça pousse tout seul) */
export function toolFor(stage: Stage): Tool | null {
  if (stage === 'grow' || stage === 'grow2') return null;
  return stage === 'water2' ? 'water' : stage;
}

export function setStage(p: Profile, stage: Stage, now: number) {
  p.field.stage = stage;
  p.field.done = Array(CELLS).fill(false);
  p.field.t0 = now;
  if (stage === 'plough') { p.field.seeds = p.field.rich = false; p.field.crop = 'wheat'; }
}

/** Passe à l'étape suivante du champ une fois le travail fini. */
export function finishStage(p: Profile, now: number) {
  const next: Record<Stage, Stage> = {
    plough: 'sow', sow: 'water', water: 'grow',
    grow: p.level === 'grand' ? 'water2' : 'harvest',
    water2: 'grow2', grow2: 'harvest', harvest: 'plough',
  };
  // Le compost en réserve enrichit la terre fraîchement labourée.
  if (p.field.stage === 'plough' && p.compost > 0) { p.compost--; p.field.rich = true; }
  if (p.field.stage === 'harvest') { p.season = (p.season + 1) % 4; p.newSeason = true; p.weather.until = now; }
  setStage(p, next[p.field.stage], now);
}

export function growth(p: Profile, now: number): number {
  return Math.max(0, Math.min(1, (now - p.field.t0) / GROW_MS[p.level]));
}

/** Portions à compter, selon le niveau en comptage. */
const FEED = [[2, 4], [3, 5], [4, 7], [5, 8], [6, 10]];

export const VEG: Veg[] = ['radis', 'tomate', 'citrouille', 'poireau'];
/** Chances de chaque temps, saison par saison. Il ne gêne jamais : il aide ou il décore. */
const SKY: Partial<Record<Weather, number>>[] = [
  { sun: 4, rain: 4, wind: 2, cloud: 1 },
  { sun: 7, cloud: 1, rain: 2, wind: 1 },
  { sun: 2, rain: 4, wind: 4, cloud: 2 },
  { snow: 6, sun: 3, cloud: 2 },
];
function changeWeather(p: Profile, now: number, rnd: () => number) {
  const w = p.weather;
  if (!w.until || w.until > now + 120000) { w.until = now + 45000; return; }
  if (now < w.until) return;
  const wet = w.kind === 'rain' && p.season !== 3 && rnd() < 0.6;
  const list = Object.entries(SKY[p.season]).filter(([k]) => k !== w.kind) as [Weather, number][];
  let r = rnd() * list.reduce((s, [, n]) => s + n, 0), kind: Weather = list[0][0];
  for (const [k, n] of list) { r -= n; if (r <= 0) { kind = k; break; } }
  if (wet) kind = 'rainbow';
  p.weather = { kind, until: now + (kind === 'rainbow' ? 25000 : 45000 + rnd() * 30000) };
}

/** Récolte du champ : le compost et les abeilles donnent un petit bonus. */
export function harvestSize(p: Profile) {
  const bees = p.owned.includes('ruche') && ['tomate', 'citrouille'].includes(p.field.crop);
  return { total: HARVEST_SACKS + (p.field.rich ? COMPOST_BONUS : 0) + (bees ? BEE_BONUS : 0), bees };
}

/** Fait avancer ce qui dépend du temps. Rien ne meurt, rien ne se perd. */
export function tick(p: Profile, now: number, rnd = Math.random) {
  if (p.field.t0 > now) p.field.t0 = now; // l'horloge de l'appareil a reculé
  changeWeather(p, now, rnd);
  if (toolFor(p.field.stage) === null && growth(p, now) >= 1) finishStage(p, now);
  const wake = (h: HenState) => {
    if (h.readyAt > now + PEN_REST_MS) h.readyAt = now;
    if (!h.need && now >= h.readyAt) {
      h.need = NEEDS[Math.floor(rnd() * NEEDS.length)];
      const [lo, hi] = p.level === 'petit' ? FEED[p.skills.compter.level] : [3, 6];
      h.n = lo + Math.floor(rnd() * (hi - lo + 1));
    }
  };
  p.hens.forEach(wake);
  // On ne redemande rien à un animal tant que son lait ou sa laine attend.
  for (const pen of Object.values(p.pens)) if (!pen.ready) pen.animals.forEach(wake);
}

export const herd = (p: Profile, kind: Kind) => (kind === 'hen' ? p.hens : p.pens[kind].animals);

// ---- Transformation ----
export interface Recipe { from: Item; to: Item; per: Record<Level, number>; out: Record<Level, number> }
export const RECIPES: Record<Machine, Recipe> = {
  mill: { from: 'wheat', to: 'flour', per: { petit: 1, grand: 2 }, out: { petit: 1, grand: 1 } },
  oven: { from: 'flour', to: 'bread', per: { petit: 1, grand: 1 }, out: { petit: 1, grand: 2 } },
  dairy: { from: 'milk', to: 'cheese', per: { petit: 2, grand: 3 }, out: { petit: 1, grand: 1 } },
};
/** Combien de fois on peut faire la recette avec ce qu'il y a en réserve. */
export const rounds = (p: Profile, m: Machine) => Math.floor(free(p, RECIPES[m].from) / RECIPES[m].per[p.level]);

// ---- Commandes ----
export const lineTotal = (l: OrderLine) => l.qty + l.plus;
export function makeOrder(p: Profile, slot: number, r = Math.random): Order {
  const int = (lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
  // Emplacement 0 : produits simples. 1 : un produit fabriqué. 2 : un mélange.
  const raw: Item[] = ['egg', 'milk', 'wool'], made: Item[] = ['bread', 'cheese', 'flour'];
  const take = (from: Item[]) => from.splice(int(0, from.length - 1), 1)[0];
  const made0 = [...made], items = slot === 0 ? [take(raw)] : slot === 1 ? [take(made)] : [take(raw), take(made)];
  if (p.level === 'grand' && slot < 2) items.push(take(raw));
  // Les quantités suivent le niveau, sans jamais dépasser ce qu'une tournée de soins peut donner.
  const max = (p.level === 'petit' ? [2, 3, 4, 5, 6] : [3, 4, 5, 6, 6])[p.skills[p.level === 'petit' ? 'compter' : 'lire'].level];
  const cap = (i: Item) => (made0.includes(i) ? 2 : i === 'milk' ? Math.min(max, p.pens.cow.animals.length * yieldOf(p)) : i === 'wool' ? Math.min(max, p.pens.sheep.animals.length * yieldOf(p)) : max);
  const lines = items.map((item, i) => ({
    item, qty: int(1, cap(item)),
    plus: p.level === 'grand' && i === 0 && p.skills.lire.level >= 1 ? int(1, 2) : 0,
  }));
  const worth = lines.reduce((s, l) => s + lineTotal(l) * PRICE[p.level][l.item], 0);
  const used = p.orders.map((o) => o.who);
  let who = int(0, 5);
  while (used.includes(who)) who = (who + 1) % 6;
  return { who, lines, reward: Math.round(worth * 1.5) + 2 };
}
export function fillOrders(p: Profile, r = Math.random) {
  while (p.orders.length < 3) p.orders.push(makeOrder(p, p.orders.length, r));
}
/** Ce qui manque en réserve pour une commande. */
export const missing = (p: Profile, o: Order) =>
  o.lines.map((l) => ({ item: l.item, n: lineTotal(l) - p.stock[l.item] })).filter((m) => m.n > 0);
export function deliver(p: Profile, i: number, r = Math.random) {
  const o = p.orders[i];
  for (const l of o.lines) p.stock[l.item] -= lineTotal(l);
  p.money += o.reward;
  p.delivered++;
  p.active = -1;
  p.orders[i] = makeOrder({ ...p, orders: p.orders.filter((_, j) => j !== i) }, i, r);
}
/** Réserve disponible pour le marché : on garde ce qui est promis à la commande en cours. */
export function free(p: Profile, item: Item) {
  const o = p.orders[p.active], kept = o?.lines.find((l) => l.item === item);
  return Math.max(0, p.stock[item] - (kept ? lineTotal(kept) : 0));
}

const penBusy = (p: Profile, k: Exclude<Kind, 'hen'>) => p.pens[k].ready > 0 || p.pens[k].animals.some((a) => a.need);
/** Remonte la chaîne : pain ← farine ← blé ← champ. null : rien à faire pour l'instant. */
function stepFor(p: Profile, item: Item): GoalId | null {
  switch (item) {
    case 'egg': return p.nest > 0 ? 'eggs' : p.hens.some((h) => h.need) ? 'hens' : null;
    case 'milk': return penBusy(p, 'cow') ? 'cow' : null;
    case 'wool': return penBusy(p, 'sheep') ? 'sheep' : null;
    case 'wheat': return toolFor(p.field.stage);
    case 'flour': return rounds(p, 'mill') ? 'craft' : stepFor(p, 'wheat');
    case 'bread': return rounds(p, 'oven') ? 'craft' : stepFor(p, 'flour');
    case 'cheese': return rounds(p, 'dairy') ? 'craft' : stepFor(p, 'milk');
    default: return null;
  }
}

/** La commande en cours a-t-elle besoin de blé ? Utile au moment de choisir quoi semer. */
export const needsWheat = (p: Profile) => !!p.orders[p.active] && missing(p, p.orders[p.active]).some((m) => ['wheat', 'flour', 'bread'].includes(m.item));
/** Litres ou pelotes par animal : chez les grands, la table à réviser suit le niveau. */
export const yieldOf = (p: Profile) => (p.level === 'petit' ? 3 : [3, 4, 4, 5, 6][p.skills.multiplier.level]);

export const stockTotal = (p: Profile) => (Object.keys(p.stock) as Item[]).reduce((s, k) => s + free(p, k), 0);

/** Le petit objectif du moment : il y en a toujours un, et il est toujours faisable. */
export function currentGoal(p: Profile, cheapest: number): GoalId {
  const s = p.field.stage, tool = toolFor(s);
  if (tool && s !== 'plough') return tool;
  const beginner = s === 'plough' && p.harvests === 0;
  if (beginner) return 'plough';
  const order = p.orders[p.active];
  // Une récolte sur deux, on passe voir les cochons avant de labourer : leur compost nourrit la terre.
  const pigs = s === 'plough' && p.harvests % 2 === 0 && !p.compost && penBusy(p, 'pig');
  if (order) {
    const lack = missing(p, order);
    if (!lack.length) return 'orders';
    if (pigs) return 'pig';
    for (const m of lack) { const g = stepFor(p, m.item); if (g) return g; }
  }
  const first = p.harvests === 0;
  if (p.nest > 0) return 'eggs';
  if (pigs) return 'pig';
  // Après deux tournées de soins, on retourne au champ : sinon il serait oublié.
  const care = s !== 'plough' || p.chores < 2;
  if (care && p.hens.some((h) => h.need)) return 'hens';
  // Les lettres passent avant le marché : sinon on vendrait le blé qu'elles vont demander.
  if (!first && !order) return 'orders';
  if (stockTotal(p) >= (first ? 4 : 8)) return 'market';
  if (care && !first) for (const k of ['cow', 'sheep', 'pig'] as const) if (penBusy(p, k)) return k;
  if (p.money >= cheapest && p.money >= p.shopSeen + 5) return 'shop';
  return tool ?? 'wait';
}

// ---- Temps de jeu ----
export const WARN_MS = 120000;
/** Une activité commencée peut se finir : on ne coupe jamais un enfant en plein calcul. */
export const GRACE_MS = 180000;
export const dayOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** Ouvre un nouveau jour si la date a changé. */
export function today(p: Profile, day: string) { if (p.play.day !== day) p.play = { ...p.play, day, ms: 0, warned: false }; }
export function addPlay(p: Profile, ms: number, day: string) { today(p, day); p.play.ms += ms; p.play.total += ms; }
/** Millisecondes restantes aujourd'hui ; Infinity sans limite. */
export function timeLeft(p: Profile, day: string) { today(p, day); return p.limit ? p.limit * 60000 - p.play.ms : Infinity; }
/** Parents : tous les défis un cran plus faciles ou plus durs. */
export function shiftLevels(p: Profile, by: number) {
  for (const s of Object.values(p.skills)) Object.assign(s, { level: Math.max(0, Math.min(MAX_LEVEL, s.level + by)), okRun: 0, koRun: 0, up: false, help: false });
}

/** Plus facile après 2 erreurs, plus dur après 5 réussites de suite. */
export function record(s: SkillState, success: boolean) {
  if (success) {
    s.ok++; s.okRun++; s.koRun = 0; s.help = false;
    if (s.okRun >= 5) { s.okRun = 0; s.up = s.level < MAX_LEVEL; s.level = Math.min(MAX_LEVEL, s.level + 1); }
  } else {
    s.ko++; s.koRun++; s.okRun = 0;
    if (s.koRun >= 2) { s.koRun = 0; s.help = s.level === 0; s.level = Math.max(0, s.level - 1); }
  }
}
