// @ts-ignore : les types de Node ne sont pas installés
import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { keyOf, plan, sentences } from '../src/core/clips';
import { STICKERS } from '../src/core/book';
import { askPrice, BRAVOS, CROPS, euros, goalInfo, GOALS, ITEMS, JOKES, LETTERS, SHOP, words } from '../src/core/content';
import { addProblem, rowsProblem, shareProblem } from '../src/core/problems';
import { PRICE, type Crop, type Item } from '../src/core/state';

const file = 'public/voix/index.json', index: Record<string, number[]> = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
const gaps = (texts: string[]) => [...new Set(texts.flatMap((t) => plan(t, (k) => k in index).missing))];

describe('voix', () => {
  it('découpe en phrases, puis en morceaux', () => {
    expect(sentences('Bravo ! Il en faut 3. À toi…')).toHaveLength(3);
    expect(keyOf(' Bravo ! ')).toBe('bravo');
    const has = (k: string) => ['2 pains', '1 fromage', 'et 3 œufs'].includes(k);
    expect(plan('2 pains, 1 fromage et 3 œufs.', has)).toEqual({ keys: ['2 pains', '1 fromage', 'et 3 œufs'], missing: [] });
  });
  it('chaque texte fixe est enregistré', () => {
    const goals = (Object.keys(GOALS) as (keyof typeof GOALS)[]).flatMap((g) => (Object.keys(CROPS) as Crop[]).flatMap((c) => { const i = goalInfo(g, c); return [i.text, i.say]; }));
    expect(gaps([...goals, ...BRAVOS, ...JOKES, ...LETTERS, ...SHOP.map((s) => s.thanks), ...STICKERS.flatMap((s) => [`${s.title}. ${s.petit}`, s.grand])])).toEqual([]);
  });
  it('chaque nombre et chaque calcul aussi', () => {
    const t: string[] = [];
    for (let n = 0; n <= 230; n++) t.push(`Tu as ${euros(n)}.`);
    for (const k of Object.keys(ITEMS) as Item[]) for (let n = 1; n <= 12; n++) t.push(`Je voudrais ${words(k, n)}, s'il te plaît.`);
    for (let i = 0; i < 2000; i++) for (const q of [addProblem(i % 5), shareProblem(i % 5), rowsProblem(i % 5)]) t.push(q.text, q.hint, `Ça fait ${q.answer} ! Touche le ${q.answer}.`);
    // Au marché : chacun, chacune, ou un seul produit.
    for (const k of Object.keys(ITEMS) as Item[]) for (let n = 1; n <= 10; n++) t.push(askPrice(k, n, PRICE.grand[k]));
    expect(gaps(t)).toEqual([]);
  });
  it('les fichiers annoncés existent en entier', () => {
    const size = new Map<number, number>();
    for (const [n, at, len] of Object.values(index)) { expect(len).toBeGreaterThan(400); size.set(n, Math.max(size.get(n) ?? 0, at + len)); }
    for (const [n, s] of size) expect(statSync(`public/voix/${n}.mp3`).size).toBe(s);
  });
  it('le coucher des animaux aussi', () => {
    expect(gaps(["Bientôt, les animaux vont se coucher. Finis tranquillement !", 'Les animaux vont se coucher. Merci pour cette belle journée à la ferme !', "Tu retrouveras ta ferme comme tu l'as laissée. Bonne nuit !", 'Chut ! Les animaux dorment. Reviens les voir une autre fois. Touche un animal pour lui dire bonne nuit.', 'Chut ! Duchesse ronfle comme un tracteur, mais ne lui dis pas !', 'Ce coin est réservé aux parents.'])).toEqual([]);
  });
});
