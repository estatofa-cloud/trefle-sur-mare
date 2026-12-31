import { describe, expect, it } from 'vitest';
import { addPlay, dayOf, MAX_LEVEL, shiftLevels, timeLeft, CELLS, COMPOST_BONUS, currentGoal, deliver, fillOrders, finishStage, free, GROW_MS, HARVEST_SACKS, harvestSize, needsWheat, VEG, type Item, lineTotal, missing, newProfile, PEN_REST_MS, PRICE, record, RECIPES, rounds, setStage, tick, toolFor } from '../src/core/state';
import { CROPS, goalInfo, ITEMS, SHOP } from '../src/core/content';
import { earn, PAGES, STICKERS } from '../src/core/book';
import { addProblem, boxesProblem, compareProblem, countProblem, herdProblem, loadTarget, packProblem, rowsProblem, sale, shapeProblem, shareProblem, type Problem } from '../src/core/problems';

const valid = (q: Problem) => {
  expect(new Set(q.choices).size).toBe(3);
  expect(q.choices).toContain(q.answer);
  expect(Math.min(...q.choices)).toBeGreaterThan(0);
};
describe('calculs', () => {
  it('toujours justes, avec 3 réponses différentes', () => {
    for (let level = 0; level <= 4; level++) for (let i = 0; i < 400; i++) {
      const m = rowsProblem(level); valid(m); expect(m.answer).toBe(m.a * m.b);
      const a = addProblem(level); valid(a); expect(a.answer).toBe(a.kind === 'add' ? a.a + a.b : a.a - a.b); expect(a.answer).toBeLessThanOrEqual(20); expect(a.b).toBeGreaterThan(0);
      const s = shareProblem(level); valid(s); expect(s.answer * s.b).toBe(s.a);
      const eggs = 6 + (i % 10), b = boxesProblem(eggs, level); valid(b); expect(b.answer).toBe(Math.floor(eggs / b.b));
      valid(countProblem(1 + (i % 15)));
      const l = loadTarget(level); expect(l.target % l.unit).toBe(0); expect(l.target / l.unit).toBeLessThanOrEqual(15); expect(l.target).toBeLessThanOrEqual(100);
    }
  });
  it('la vente respecte le stock et la monnaie tombe juste', () => {
    for (let level = 0; level <= 4; level++) for (let stock = 1; stock < 20; stock++) for (const price of [1, 2, 3, 4, 5, 7, 10]) for (let i = 0; i < 20; i++) {
      const s = sale(price, stock, level);
      expect(s.qty).toBeGreaterThan(0); expect(s.qty).toBeLessThanOrEqual(stock);
      expect(s.paid - s.total).toBe(s.change); expect(s.change).toBeGreaterThan(0);
    }
  });
});
describe('ferme', () => {
  it('le cycle du champ revient au labour, pour les deux niveaux', () => {
    for (const lv of ['petit', 'grand'] as const) {
      const p = newProfile('Test', 0, lv);
      let now = 1000, n = 0;
      do {
        if (toolFor(p.field.stage)) finishStage(p, now); else { now += GROW_MS[lv]; tick(p, now); }
        expect(p.field.done.length).toBe(CELLS);
      } while (p.field.stage !== 'plough' && ++n < 12);
      expect(p.field.stage).toBe('plough');
    }
  });
  it("une longue absence n'abîme rien", () => {
    const p = newProfile('Test', 0, 'grand');
    setStage(p, 'grow', 0);
    tick(p, 1e12);
    expect(p.field.stage).toBe('water2');
    expect(p.hens).toHaveLength(4);
  });
  it('il y a toujours un objectif, et le jeu enchaîne poules, marché, boutique', () => {
    const p = newProfile('Test', 0, 'petit');
    expect(currentGoal(p, 8)).toBe('plough');
    setStage(p, 'grow', 0);
    expect(currentGoal(p, 8)).toBe('hens');
    p.hens.forEach((h) => { h.need = null; });
    expect(currentGoal(p, 8)).toBe('wait');
    p.stock.egg = 6; expect(currentGoal(p, 8)).toBe('market');
    p.stock.egg = 0; p.money = 10; expect(currentGoal(p, 8)).toBe('shop');
  });
  it('après une récolte sur deux, l\'objectif mène aux cochons', () => {
    for (const lv of ['petit', 'grand'] as const) {
      const p = newProfile('Test', 0, lv);
      p.harvests = 1; expect(currentGoal(p, 8)).not.toBe('pig');
      p.harvests = 2; expect(currentGoal(p, 8)).toBe('pig');
      fillOrders(p); p.active = 0; expect(currentGoal(p, 8)).toBe('pig');
      p.compost = 1; expect(currentGoal(p, 8)).not.toBe('pig');
    }
  });
  it('plus dur après 5 réussites, plus facile après 2 erreurs', () => {
    const s = newProfile('T', 0, 'petit').skills.compter;
    for (let i = 0; i < 5; i++) record(s, true);
    expect(s.level).toBe(1);
    record(s, false); expect(s.level).toBe(1);
    record(s, false); expect(s.level).toBe(0);
    record(s, false); record(s, false); expect(s.level).toBe(0);
  });
});

describe('étape 2', () => {
  it('nouveaux calculs justes', () => {
    for (let i = 0; i < 300; i++) {
      for (const n of [2, 3]) { const q = herdProblem(i % 2 ? 'cow' : 'sheep', n, 4); valid(q); expect(q.answer).toBe(n * 4); }
      for (let n = 1; n <= 9; n++) { const q = packProblem(i % 2 ? 'mill' : 'dairy', 2 + (i % 2), n); valid(q); expect(q.answer * q.b).toBe(q.a); }
      for (let stock = 3; stock < 20; stock++) { const [a, b] = compareProblem(stock, i % 5); expect(a).not.toBe(b); expect(Math.min(a, b)).toBeGreaterThan(0); expect(a + b).toBeLessThanOrEqual(stock); }
      const s = shapeProblem(i % 5); expect(new Set(s.choices).size).toBe(s.choices.length); expect(s.choices).toContain(s.want);
    }
  });
  it('transformer rapporte toujours plus que vendre brut', () => {
    for (const lv of ['petit', 'grand'] as const) for (const r of Object.values(RECIPES)) expect(PRICE[lv][r.to] * r.out[lv]).toBeGreaterThan(PRICE[lv][r.from] * r.per[lv]);
  });
  it('une commande se livre, paie mieux que le marché, et trois lettres restent affichées', () => {
    for (const lv of ['petit', 'grand'] as const) for (let i = 0; i < 300; i++) {
      const p = newProfile('T', 0, lv);
      p.skills.lire.level = i % 5;
      fillOrders(p);
      expect(new Set(p.orders.map((o) => o.who)).size).toBe(3);
      const n = i % 3, o = p.orders[n];
      expect(new Set(o.lines.map((l) => l.item)).size).toBe(o.lines.length);
      expect(o.reward).toBeGreaterThan(o.lines.reduce((s, l) => s + lineTotal(l) * PRICE[lv][l.item], 0));
      p.active = n;
      for (const l of o.lines) { p.stock[l.item] = lineTotal(l); expect(free(p, l.item)).toBe(0); }
      expect(missing(p, o)).toHaveLength(0);
      deliver(p, n);
      expect(p.money).toBe(o.reward);
      expect(Math.min(...Object.values(p.stock))).toBe(0);
      expect(p.orders).toHaveLength(3); expect(p.active).toBe(-1);
      expect(new Set(p.orders.map((q) => q.who)).size).toBe(3);
    }
  });
  it('toute commande finit par être livrée en suivant seulement les objectifs', () => {
    for (const lv of ['petit', 'grand'] as const) for (let run = 0; run < 60; run++) {
      const p = newProfile('T', 0, lv);
      let now = 1000, steps = 0;
      p.harvests = 1;
      const care = (list: typeof p.hens, rest: number) => { list.forEach((h) => { h.need = null; h.readyAt = now + rest; }); p.chores++; };
      while (p.delivered < 3 && steps++ < 400) {
        now += 5000;
        tick(p, now);
        const g = currentGoal(p, Infinity);
        if (g === 'orders') { fillOrders(p); if (p.active < 0) p.active = run % 3; else { expect(missing(p, p.orders[p.active])).toHaveLength(0); deliver(p, p.active); } }
        else if (g === 'hens') { care(p.hens, 90000); p.nest = 9; }
        else if (g === 'eggs') { p.stock.egg += p.nest; p.nest = 0; }
        else if (g === 'cow' || g === 'sheep') { const pen = p.pens[g]; if (!pen.ready) { care(pen.animals, PEN_REST_MS); pen.ready = 3; } p.stock[g === 'cow' ? 'milk' : 'wool'] += pen.ready; pen.ready = 0; }
        else if (g === 'pig') { care(p.pens.pig.animals, PEN_REST_MS); p.compost++; }
        else if (g === 'craft') {
          const m = (['oven', 'mill', 'dairy'] as const).find((k) => rounds(p, k) > 0);
          expect(m).toBeTruthy();
          const r = RECIPES[m!], n = rounds(p, m!);
          p.stock[r.from] -= n * r.per[lv]; p.stock[r.to] += n * r.out[lv];
        } else if (g === 'market') { for (const k of Object.keys(p.stock) as Item[]) p.stock[k] -= Math.min(4, free(p, k)); }
        else if (toolFor(p.field.stage)) { if (p.field.stage === 'harvest') { p.stock.wheat += 8; p.harvests++; p.chores = 0; } finishStage(p, now); }
      }
      expect(p.delivered).toBe(3);
    }
  });
  it('le compost enrichit un seul champ', () => {
    const p = newProfile('T', 0, 'petit');
    p.compost = 1;
    finishStage(p, 0); expect(p.field.rich).toBe(true); expect(p.compost).toBe(0);
    setStage(p, 'harvest', 0); finishStage(p, 0); expect(p.field.rich).toBe(false);
    finishStage(p, 0); expect(p.field.rich).toBe(false);
  });
});

describe('étape 3', () => {
  it('une récolte, une saison : le tour complet fait quatre récoltes', () => {
    const p = newProfile('T', 0, 'petit'), seen = [p.season];
    for (let i = 0; i < 4; i++) { setStage(p, 'harvest', 0); finishStage(p, 1000); seen.push(p.season); expect(p.newSeason).toBe(true); expect(p.field.crop).toBe('wheat'); }
    expect(seen).toEqual([0, 1, 2, 3, 0]);
  });
  it('la météo suit la saison : jamais de neige hors hiver, jamais de pluie en hiver', () => {
    for (let season = 0; season < 4; season++) {
      const p = newProfile('T', 0, 'petit'); p.season = season;
      const seen = new Set<string>();
      for (let t = 1, i = 0; i < 4000; i++) { t += 20000; tick(p, t); if (i > 10) seen.add(p.weather.kind); }
      expect(seen.has('snow')).toBe(season === 3);
      expect(seen.has('rain')).toBe(season !== 3);
      expect(seen.has('rainbow')).toBe(season !== 3);
    }
  });
  it('une très longue absence ou une horloge reculée ne bloque pas la météo', () => {
    const p = newProfile('T', 0, 'petit');
    tick(p, 1e12); tick(p, 5e11); expect(p.weather.until).toBeLessThanOrEqual(5e11 + 120000);
  });
  it('compost et abeilles augmentent la récolte, jamais ne la diminuent', () => {
    const p = newProfile('T', 0, 'petit');
    expect(harvestSize(p).total).toBe(HARVEST_SACKS);
    p.owned.push('ruche'); expect(harvestSize(p).bees).toBe(false); // le blé n'a pas besoin des abeilles
    p.field.crop = 'tomate'; p.field.rich = true;
    expect(harvestSize(p).bees).toBe(true); expect(harvestSize(p).total).toBeGreaterThan(HARVEST_SACKS + COMPOST_BONUS);
  });
  it('le carnet : 32 autocollants uniques, gagnés une seule fois', () => {
    expect(STICKERS).toHaveLength(32); expect(new Set(STICKERS.map((s) => s.id)).size).toBe(32);
    for (const g of PAGES) expect(g.list).toHaveLength(8);
    for (const s of STICKERS) { expect(s.petit.length).toBeLessThan(75); expect(s.grand.length).toBeLessThan(200); expect(s.how).toMatch(/\.$/); }
    const p = newProfile('T', 0, 'petit');
    expect(earn(p, 'ble')).toBe(true); expect(earn(p, 'ble')).toBe(false); expect(p.stickers).toEqual(['ble']);
    for (const v of VEG) { expect(ITEMS[v].tex).toBe(v); expect(STICKERS.some((s) => s.id === v)).toBe(true); expect(PRICE.grand[v]).toBeGreaterThan(0); }
    expect(SHOP.length).toBeLessThanOrEqual(16);
  });
  it('les consignes sont accordées avec la culture', () => {
    expect(goalInfo('water', 'wheat').text).toBe('Le blé a soif : arrose tout le champ.');
    expect(goalInfo('water', 'tomate').text).toBe('Les tomates ont soif : arrose tout le champ.');
    expect(Object.keys(CROPS)).toHaveLength(5);
  });
  it('erreurs répétées au plus facile : aide affichée, puis retirée ; réussites : bravo', () => {
    const s = newProfile('T', 0, 'petit').skills.compter;
    record(s, false); record(s, false); expect(s.help).toBe(true);
    record(s, true); expect(s.help).toBe(false);
    for (let i = 0; i < 4; i++) record(s, true);
    expect(s.up).toBe(true); expect(s.level).toBe(1);
  });
  it('une commande signale quand elle attend du blé', () => {
    const p = newProfile('T', 0, 'petit');
    p.orders = [{ who: 0, lines: [{ item: 'bread', qty: 2, plus: 0 }], reward: 10 }]; p.active = 0;
    expect(needsWheat(p)).toBe(true); p.stock.bread = 2; expect(needsWheat(p)).toBe(false);
  });
  it('problèmes avec des légumes : la phrase nomme la bonne chose', () => {
    const t = { tex: 'tomate', a: 'une tomate', many: 'tomates' };
    for (let i = 0; i < 100; i++) { const q = addProblem(i % 5, Math.random, t); expect(q.text).toMatch(/tomate/); expect(q.text).not.toMatch(/botte/); expect(q.tex).toBe('tomate'); }
  });
});

describe('temps de jeu et réglages des parents', () => {
  it('compte par jour, repart à zéro le lendemain, sans toucher au total', () => {
    const p = newProfile('Léo', 0, 'petit');
    expect(timeLeft(p, '2026-12-31')).toBe(Infinity);
    p.limit = 10;
    addPlay(p, 11 * 60000, '2026-12-31');
    expect(timeLeft(p, '2026-12-31')).toBe(-60000);
    p.play.warned = true;
    expect(timeLeft(p, '2027-01-01')).toBe(600000);
    expect(p.play).toMatchObject({ ms: 0, warned: false, total: 660000 });
    expect(dayOf(new Date(2027, 0, 5))).toBe('2027-01-05');
  });
  it('décale les défis sans sortir des bornes', () => {
    const p = newProfile('Zoé', 1, 'grand');
    shiftLevels(p, -1); expect(p.skills.lire.level).toBe(0);
    for (let i = 0; i < 9; i++) shiftLevels(p, 1);
    expect(p.skills.lire.level).toBe(MAX_LEVEL);
  });
});
