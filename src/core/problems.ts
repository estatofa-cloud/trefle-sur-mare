/** Fabrique les petits calculs de la ferme, selon le niveau atteint (0 à 4). */
import type { Skill } from './state';

export type Kind = 'rows' | 'add' | 'sub' | 'share' | 'boxes' | 'count' | 'pack';
export interface Problem {
  kind: Kind;
  skill: Skill;
  a: number;
  b: number;
  answer: number;
  choices: number[];
  eq: string;
  text: string;
  hint: string;
  /** Image des objets, si ce ne sont pas des graines, des bottes ou des œufs. */
  tex?: string;
}
type Rnd = () => number;
const int = (r: Rnd, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));

/** Trois réponses différentes, positives, dans le désordre. */
export function choicesFor(answer: number, near: number[], r: Rnd): number[] {
  const set = new Set([answer]);
  for (const n of [...near, answer + 1, answer - 1, answer + 2, answer + 3]) {
    if (set.size < 3 && n > 0) set.add(n);
  }
  const list = [...set];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

export function rowsProblem(level: number, r: Rnd = Math.random): Problem {
  const per = [[2, 5], [2, 3, 4, 5], [3, 4, 5, 6], [4, 6, 7, 8], [6, 7, 8, 9, 10]][level];
  const b = per[int(r, 0, per.length - 1)];
  const a = int(r, 3, [4, 5, 6, 8, 9][level]);
  return {
    kind: 'rows', skill: 'multiplier', a, b, answer: a * b,
    choices: choicesFor(a * b, [a * b + b, a * b - b, a + b], r),
    eq: `${a} × ${b}`,
    text: `Patapouf trace ${a} rangées. Il sème ${b} graines par rangée. Combien de graines faut-il ?`,
    hint: `Compte de ${b} en ${b}, une rangée à la fois.`,
  };
}

/** Ce qu'on range après la récolte : des bottes de paille, ou les légumes du champ. */
export interface Thing { tex: string; a: string; many: string }
export const BALE: Thing = { tex: 'bale', a: 'une botte', many: 'bottes' };

export function addProblem(level: number, r: Rnd = Math.random, t: Thing = BALE): Problem {
  const sub = level === 2 || level === 4;
  if (sub) {
    const a = level === 2 ? int(r, 5, 10) : int(r, 11, 20);
    const b = int(r, 1, level === 2 ? 4 : 6);
    return {
      kind: 'sub', skill: 'additionner', a, b, answer: a - b, tex: t.tex,
      choices: choicesFor(a - b, [a - b + 1, a - b - 1], r),
      eq: `${a} − ${b}`,
      text: `Il y a ${a} ${t.many}. Biscotte la souris en emprunte ${b}. Combien en reste-t-il ?`,
      hint: 'Compte seulement ce qui reste.',
    };
  }
  const max = [5, 10, 0, 20][level];
  const a = int(r, level === 3 ? 6 : 1, level === 3 ? 12 : Math.floor(max * 0.7));
  const b = int(r, 1, Math.min(8, max - a));
  return {
    kind: 'add', skill: 'additionner', a, b, answer: a + b, tex: t.tex,
    choices: choicesFor(a + b, [a + b + 1, a + b - 1], r),
    eq: `${a} + ${b}`,
    text: `${a} ${a > 1 ? t.many : t.a.split(' ')[1]} ici, et ${b} ${b > 1 ? t.many : t.a.split(' ')[1]} là. Combien en tout ?`,
    hint: 'Compte tout, sans en oublier.',
  };
}

export function shareProblem(level: number, r: Rnd = Math.random, t: Thing = BALE): Problem {
  const b = int(r, 2, [2, 3, 4, 5, 6][level]);
  const each = int(r, 3, [5, 6, 7, 8, 9][level]);
  return {
    kind: 'share', skill: 'partager', a: b * each, b, answer: each, tex: t.tex,
    choices: choicesFor(each, [each + 1, each - 1], r),
    eq: `${b * each} ÷ ${b}`,
    text: `Tu as ${b * each} ${t.many} et ${b} remorques. Mets-en autant dans chacune. Combien par remorque ?`,
    hint: `Donne ${t.a} à chaque remorque, puis recommence.`,
  };
}

export function boxesProblem(eggs: number, level: number, r: Rnd = Math.random): Problem {
  const b = level === 0 ? 4 : 6;
  const answer = Math.floor(eggs / b);
  return {
    kind: 'boxes', skill: 'partager', a: eggs, b, answer,
    choices: choicesFor(answer, [answer + 1, answer - 1], r),
    eq: `${eggs} œufs`,
    text: `Tu as ${eggs} œufs. Une boîte contient ${b} œufs. Combien de boîtes pleines peux-tu faire ?`,
    hint: `Remplis une boîte de ${b}, puis une autre.`,
  };
}

export function countProblem(n: number, r: Rnd = Math.random): Problem {
  return {
    kind: 'count', skill: 'compter', a: n, b: 0, answer: n,
    choices: choicesFor(n, [n + 1, n - 1], r),
    eq: '?',
    text: "Combien d'œufs y a-t-il dans le panier ?",
    hint: 'Touche chaque œuf avec ton doigt, et compte.',
  };
}

/** Traite et tonte : « 3 vaches donnent chacune 4 litres ». */
export function herdProblem(kind: 'cow' | 'sheep', a: number, b: number, r: Rnd = Math.random): Problem {
  const [who, what] = kind === 'cow' ? ['vaches', 'litres'] : ['moutons', 'pelotes'];
  return {
    kind: 'rows', skill: 'multiplier', a, b, answer: a * b, tex: kind === 'cow' ? 'milk' : 'wool',
    choices: choicesFor(a * b, [a * b + a, a * b - b, a + b], r),
    eq: `${a} × ${b}`,
    text: `${a} ${who} ont donné ${b} ${what} chacun${kind === 'cow' ? 'e' : ''}. Combien de ${what} en tout ?`,
    hint: `Compte de ${b} en ${b}, une rangée à la fois.`,
  };
}
/** Moulin et fromagerie : faire des paquets de `b`. */
export function packProblem(m: 'mill' | 'dairy', b: number, answer: number, r: Rnd = Math.random): Problem {
  const a = answer * b, [one, many, out, tex] = m === 'mill' ? ['sac de blé', 'sacs de blé', 'sacs de farine', 'sack_wheat'] : ['litre de lait', 'litres de lait', 'fromages', 'milk'];
  return {
    kind: 'pack', skill: 'partager', a, b, answer, tex,
    choices: choicesFor(answer, [answer + 1, answer - 1], r),
    eq: `${a} ÷ ${b}`,
    text: `Il faut ${b} ${b > 1 ? many : one} pour faire ${m === 'mill' ? 'un sac de farine' : 'un fromage'}. Tu as ${a} ${many}. Combien de ${out} peux-tu faire ?`,
    hint: `Fais des paquets de ${b}.`,
  };
}
/** Deux tas à comparer, sans dépasser la réserve. L'écart se resserre avec le niveau. */
export function compareProblem(stock: number, level: number, r: Rnd = Math.random): [number, number] {
  const gap = level >= 2 ? 1 : 2, big = Math.max(2, Math.min(level >= 2 ? 8 : 6, Math.floor((stock + gap) / 2))), small = Math.max(1, big - gap);
  return r() < 0.5 ? [big, small] : [small, big];
}

/** Nombre de graines à charger : jusqu'à 20 à l'unité, puis par sacs de 10 jusqu'à 100. */
export function loadTarget(level: number, r: Rnd = Math.random): { target: number; unit: 1 | 10 } {
  if (level >= 3) return { target: 10 * int(r, level === 3 ? 2 : 5, level === 3 ? 5 : 10), unit: 10 };
  const [lo, hi] = [[3, 5], [6, 10], [11, 15]][level];
  return { target: int(r, lo, hi), unit: 1 };
}

export interface Sale { qty: number; price: number; total: number; paid: number; change: number }
export function sale(price: number, stock: number, level: number, r: Rnd = Math.random): Sale {
  // Toujours moins de 50 €, pour pouvoir payer avec un seul billet.
  const hi = Math.min(stock, [4, 6, 8, 9, 10][level], Math.floor(49 / price));
  const qty = int(r, Math.min(2, hi), hi);
  const total = qty * price;
  const notes = [5, 10, 20, 50].filter((n) => n > total);
  const paid = notes[level >= 2 && notes.length > 1 ? int(r, 0, 1) : 0];
  return { qty, price, total, paid, change: paid - total };
}

export type Shape = 'rond' | 'carre' | 'triangle' | 'rectangle' | 'etoile';
export const SHAPES: Record<Shape, { name: string; riddle: string; why: string }> = {
  rond: { name: 'rond', riddle: "Je n'ai aucun coin et je roule. Qui suis-je ?", why: "Le rond n'a pas de coin." },
  carre: { name: 'carré', riddle: "J'ai 4 côtés, tous de la même longueur. Qui suis-je ?", why: 'Le carré a 4 côtés égaux.' },
  triangle: { name: 'triangle', riddle: "J'ai 3 côtés et 3 coins. Qui suis-je ?", why: 'Le triangle a 3 côtés.' },
  rectangle: { name: 'rectangle', riddle: "J'ai 4 coins droits : 2 grands côtés et 2 petits. Qui suis-je ?", why: 'Le rectangle a 2 grands côtés et 2 petits.' },
  etoile: { name: 'étoile', riddle: "J'ai 5 branches et je brille la nuit. Qui suis-je ?", why: "L'étoile a 5 branches." },
};
/** Une forme à trouver parmi 3 (4 à partir du niveau 2). */
export function shapeProblem(level: number, r: Rnd = Math.random): { want: Shape; choices: Shape[] } {
  const all = Object.keys(SHAPES) as Shape[];
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  const choices = all.slice(0, level >= 2 ? 4 : 3);
  return { want: choices[Math.floor(r() * choices.length)], choices };
}
