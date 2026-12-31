/** L'atelier : blé → farine → pain, et lait → fromage. */
import Phaser from 'phaser';
import { Base, type Btn, type Img, type Won } from '../ui/base';
import { view } from '../core/view';
import { me, persist } from '../core/save';
import { record, RECIPES, rounds, type Machine } from '../core/state';
import { compareProblem, SHAPES, shapeProblem, type Shape } from '../core/problems';
import { ITEMS, MACHINES, words } from '../core/content';
import { sfx } from '../core/sfx';
import { say } from '../core/voice';

/** `n` : nombre de tournées choisies ; tant qu'il manque, on pose d'abord la petite question. */
interface CraftData extends Won { m?: Machine; n?: number; piles?: [number, number]; shape?: { want: Shape; choices: Shape[] }; tries?: number }
const LIST: Machine[] = ['mill', 'oven', 'dairy'];

export class Craft extends Base {
  private busy = false;
  private d!: CraftData;
  constructor() { super('Craft'); }

  create(d: CraftData) {
    this.d = d;
    this.setup('#f3d9ab');
    if (this.onward(d)) return;
    this.busy = false;
    const { W } = view;
    this.add.rectangle(0, 0, W, 480, 0xf3d9ab).setOrigin(0);
    const g = this.add.graphics().fillStyle(0xe8c48c);
    for (let y = 100, i = 0; y < 380; y += 46, i++) for (let x = i % 2 ? -50 : 0; x < W; x += 112) g.fillRoundedRect(x, y, 104, 38, 8);
    this.add.rectangle(0, 378, W, 102, 0xb5743e).setOrigin(0);
    g.lineStyle(5, 0x4b2e1e).lineBetween(0, 378, W, 378);
    if (!d.m) { this.menu(); return; }
    d.tries ??= 0;
    if (d.n) this.work(d.m, d.n);
    else if (d.m === 'oven') this.shapes();
    else this.piles();
  }

  // ---- Le choix de la machine ----
  private menu() {
    const { W, l, r } = view, p = me(), cw = (W - l - r - 24) / 3;
    this.header({ back: () => this.go('Farm'), icon: 'ic_craft', ...(this.petit ? { syl: "L'a·te·lier" } : { text: 'Choisis une machine.' }) });
    let ready: Machine | null = null;
    LIST.forEach((m, i) => {
      const rec = RECIPES[m], n = rounds(p, m), x = l + 12 + cw * (i + 0.5), info = MACHINES[m];
      if (n && !ready) ready = m;
      const b = this.btn(x, 282, cw - 12, 356, { fill: n ? '#fffaf0' : '#e6dccb', quiet: true, tap: () => this.pick(m) });
      const mac = this.fit(0, -88, info.tex, Math.min(150, cw - 40));
      b.add(mac);
      if (!n) mac.setAlpha(0.55); else this.pulse(mac, 1.05);
      if (this.petit) b.add(this.syllables(0, 8, info.syl, 26)); else b.add(this.txt(0, 8, info.name, 25));
      // La recette en images : 2 bouteilles → 1 fromage.
      const y = 68, inN = rec.per[p.level], outN = rec.out[p.level];
      b.add([this.txt(-cw * 0.36, y, String(inN), 34, '#e0452a'), this.fit(-cw * 0.2, y, ITEMS[rec.from].tex, Math.min(48, cw * 0.18)), this.fit(0, y, 'ic_arrow', Math.min(32, cw * 0.13)), this.txt(cw * 0.14, y, String(outN), 34, '#e0452a'), this.fit(cw * 0.3, y, ITEMS[rec.to].tex, Math.min(48, cw * 0.18))]);
      b.add([this.panel(0, 134, cw - 44, 54, n ? '#b6eb9a' : '#fff2d6', 4), this.fit(-24, 132, ITEMS[rec.from].tex, 38), this.txt(20, 132, String(p.stock[rec.from]), 30)]);
    });
    this.instruct(ready ? `Choisis une machine. ${MACHINES[ready as Machine].name} est ${ready === 'dairy' ? 'prête' : 'prêt'} !` : "Il n'y a plus rien à transformer. Rapporte du blé ou du lait !");
    if (!ready && !this.petit) this.toast("Il n'y a plus rien à transformer. Rapporte du blé ou du lait !");
  }
  private pick(m: Machine) {
    const p = me(), rec = RECIPES[m], n = rounds(p, m);
    if (!n) {
      sfx.oops();
      const how = { mill: 'Laboure, sème et récolte du blé.', oven: "Fais d'abord de la farine au moulin.", dairy: 'Occupe-toi des vaches.' }[m];
      const have = p.stock[rec.from], kept = have >= rec.per[p.level];
      void this.tell(kept ? 'Tu gardes tout pour la commande du village.' : `Il faut ${words(rec.from, rec.per[p.level])}. Tu en as ${have}. ${how}`);
      return;
    }
    sfx.pop();
    if (this.petit && m !== 'dairy') { this.go('Craft', { m, ...(m === 'mill' && n < 3 ? { n } : {}) }); return; }
    if (m === 'oven') { this.go('Craft', { m }); return; }
    // Partages : combien de farines ou de fromages avec tout ça ?
    const max = Math.min(n, this.petit ? 4 : [4, 6, 8, 9, 9][p.skills.partager.level]);
    this.go(max > 1 ? 'Choice' : 'Craft', max > 1 ? { use: m, rounds: max } : { m, n: 1 });
  }

  // ---- Moulin des petits : comparer deux tas ----
  private piles() {
    const { W, l, r } = view, d = this.d, p = me(), sk = p.skills.compter;
    d.piles ??= compareProblem(rounds(p, 'mill'), sk.level);
    const [a, b] = d.piles, big = Math.max(a, b), cx = (W + l - r) / 2, w = Math.min(330, (W - l - r - 60) / 2);
    this.header({ back: () => this.go('Craft'), syl: 'Le plus grand', icon: 'ic_craft' });
    const sides: Btn[] = [];
    [a, b].forEach((n, i) => {
      const s = this.btn(cx + (i ? 1 : -1) * (w / 2 + 12), 240, w, 272, { fill: i ? '#d9f2ff' : '#fff2d6', quiet: true, tap: () => void choose(n) });
      const step = Math.min(78, (w - 24) / 4), rows = Math.ceil(n / 4);
      for (let j = 0; j < n; j++) s.add(this.fit(((j % 4) - (Math.min(4, n) - 1) / 2) * step, -4 + (Math.floor(j / 4) - (rows - 1) / 2) * step, 'sack_wheat', step * 0.92));
      sides.push(s);
    });
    this.fit(cx, 430, 'mk_mill', 100);
    const choose = async (n: number) => {
      if (this.busy) return;
      if (n === big) {
        if (!d.tries) record(sk, true);
        this.busy = true;
        this.hop(sides[n === a ? 0 : 1]);
        sfx.ok();
        await Promise.all([this.tell(`Oui ! ${big}, c'est plus que ${Math.min(a, b)}.`), this.wait(1200)]);
        this.go('Craft', { m: 'mill', n: big });
        return;
      }
      record(sk, false);
      sfx.oops();
      d.tries!++;
      this.busy = true;
      const good = sides[big === a ? 0 : 1];
      if (d.tries! < 2) await this.tell('Presque ! Compte les sacs de chaque côté.');
      else {
        // Démonstration : on compte les deux tas.
        await this.tell('Regarde, on compte ensemble !');
        for (const [i, k] of [a, b].entries()) for (let j = 1; j <= k; j++) { sfx.tick(j); void say(String(j)); this.floatText(sides[i].x, 230, String(j), 60); await this.wait(560); }
        this.pulse(good, 1.05);
        void this.tell(`${big}, c'est plus que ${Math.min(a, b)} ! Touche le tas de ${big}.`);
      }
      this.busy = false;
    };
    this.instruct('Le moulin a très faim ! Touche le tas où il y a le plus de sacs.');
  }

  // ---- Four : trouver la bonne forme ----
  private shapes() {
    const { W, l, r } = view, d = this.d, p = me(), sk = p.skills.formes;
    d.shape ??= shapeProblem(sk.level);
    const { want, choices } = d.shape, info = SHAPES[want], cx = (W + l - r) / 2;
    const ask = this.petit ? `Quel moule est un ${info.name} ?`.replace('un étoile', 'une étoile') : info.riddle;
    this.header({ back: () => this.go('Craft'), icon: 'ic_craft', ...(this.petit ? { syl: { rond: 'Le rond', carre: 'Le car·ré', triangle: 'Le tri·an·gle', rectangle: 'Le rec·tan·gle', etoile: "L'é·toi·le" }[want] } : { text: ask }) });
    this.fit(cx, 176, 'mk_oven', 150);
    const step = Math.min(170, (W - l - r - 40) / choices.length), btns: Btn[] = [];
    choices.forEach((s, i) => btns.push(this.btn(cx + (i - (choices.length - 1) / 2) * step, 370, step - 14, 150, { fill: '#8fdcf5', icon: `dough_${s}`, iconSize: Math.min(112, step - 36), quiet: true, tap: () => void choose(s) })));
    const choose = async (s: Shape) => {
      if (this.busy) return;
      const b = btns[choices.indexOf(s)];
      if (s === want) {
        if (!d.tries) record(sk, true);
        this.busy = true;
        sfx.ok();
        this.hop(b);
        await Promise.all([this.tell(info.why), this.wait(1100)]);
        this.go('Craft', { m: 'oven', n: Math.min(rounds(p, 'oven'), 4), shape: d.shape });
        return;
      }
      record(sk, false);
      sfx.oops();
      d.tries!++;
      b.enabled = false; b.setAlpha(0.45);
      if (d.tries! < 2) { void this.tell(`Ça, c'est ${s === 'etoile' ? 'une étoile' : `un ${SHAPES[s].name}`}. ${info.why}`); return; }
      const good = btns[choices.indexOf(want)], hand = this.fit(cx, 200, 'ic_hand', 76).setDepth(9600);
      this.tweens.add({ targets: hand, x: good.x + 10, y: good.y + 40, duration: 1000, onComplete: () => { this.pulse(good, 1.08); hand.destroy(); } });
      void this.tell(`${info.why} Le voilà ! Touche-le.`.replace(/(étoile a .*)Le voilà ! Touche-le/, '$1La voilà ! Touche-la'));
    };
    this.instruct(`${ask} Touche le bon moule pour faire ton pain.`);
  }

  // ---- Le geste ----
  private work(m: Machine, n: number) {
    const { W, l, r } = view, rec = RECIPES[m], p = me(), info = MACHINES[m], cx = (W + l - r) / 2;
    const total = n * rec.out[p.level], each = rec.out[p.level];
    this.header({ back: () => this.go('Craft'), icon: 'ic_craft', ...(this.petit ? { syl: info.syl } : { text: m === 'oven' ? 'Touche chaque pain pour le mettre au four.' : info.doing }) });
    const shelf = (i: number) => ({ x: cx + (i - (total - 1) / 2) * Math.min(76, (W - l - r - 60) / total), y: 430 });
    let made = 0;
    const out = (x: number, y: number) => {
      for (let j = 0; j < each; j++) {
        const o = this.fit(x, y, ITEMS[rec.to].tex, 62).setDepth(30), to = shelf(made++);
        this.tweens.add({ targets: o, ...to, duration: 420, delay: j * 120, ease: 'Back.out' });
      }
      sfx.tick(made);
      if (this.petit) void say(String(made));
      this.floatText(x, y - 50, String(made), 44);
      if (made < total) return;
      this.busy = true;
      p.stock[rec.from] -= n * rec.per[p.level];
      p.stock[rec.to] += total;
      this.won(this.d, 'Craft');
      this.award({ mill: 'farine', oven: 'pain', dairy: 'fromage' }[m]);
      persist();
      void this.wait(800).then(async () => {
        await this.cheer(`${words(rec.to, total)} ! ${info.fact}`);
        this.go('Craft');
      });
    };
    if (m === 'oven') { this.bake(n, cx, out); return; }

    const R = 112, cy = 238, wheel = this.img(cx, cy, m === 'mill' ? 'stone' : 'vat', 1).setInteractive();
    const heap: Img[] = Array.from({ length: Math.min(n * rec.per[p.level], 24) }, (_, i) => this.fit(l + 50 + (i % 4) * 44, 330 - Math.floor(i / 4) * 40, ITEMS[rec.from].tex, 46));
    const bar = this.add.graphics(), wind = m === 'mill' && p.weather.kind === 'wind', NEED = Math.min(2.4, 11 / n) * (wind ? 0.55 : 1);
    let turn = 0, sound = 0;
    const paint = () => { bar.clear().fillStyle(0xfff6e0).fillRoundedRect(cx + 140, 228, 170, 20, 10).fillStyle(0x58b947).fillRoundedRect(cx + 140, 228, Math.max(20, 170 * Math.min(1, turn / (NEED * n))), 20, 10); };
    paint();
    // On tourne avec le doigt ; un geste maladroit compte aussi.
    this.input.on('pointermove', (q: Phaser.Input.Pointer) => {
      if (!q.isDown || this.busy) return;
      const x = q.x / view.R, y = q.y / view.R;
      if (Math.hypot(x - cx, y - cy) > R + 50) return;
      const a = Math.min(0.5, Math.hypot(q.x - q.prevPosition.x, q.y - q.prevPosition.y) / view.R / 90);
      wheel.rotation += a;
      turn += a;
      sound += a;
      if (sound > 0.7) { sound = 0; if (m === 'mill') sfx.grind(); else sfx.splash(); }
      paint();
      while (!this.busy && turn >= NEED * (made / each + 1)) {
        heap.splice(-rec.per[p.level]).forEach((o) => this.tweens.add({ targets: o, x: cx, y: cy, alpha: 0, duration: 260, onComplete: () => o.destroy() }));
        out(cx, cy);
      }
    });
    const hand = this.fit(cx, cy - 60, 'ic_hand', 74).setDepth(9600), o = { a: -1.6 };
    this.tweens.add({ targets: o, a: 4.7, duration: 1600, repeat: 1, onUpdate: () => hand.setPosition(cx + Math.cos(o.a) * 74, cy + 20 + Math.sin(o.a) * 74), onComplete: () => hand.destroy() });
    this.instruct(wind ? `Le vent pousse les ailes du moulin : c'est plus facile ! ${info.doing}` : info.doing);
    if (wind && !this.petit) this.toast("Le vent pousse les ailes du moulin : c'est plus facile !");
  }

  /** Chaque pâte touchée file au four, gonfle et ressort dorée. */
  private bake(n: number, cx: number, out: (x: number, y: number) => void) {
    const s = this.d.shape?.want ?? 'rond', oven = this.fit(cx, 176, 'mk_oven', 180), step = 116;
    let inside = false;
    for (let i = 0; i < n; i++) {
      const b = this.btn(cx + (i - (n - 1) / 2) * step, 322, 106, 100, { fill: '#8fdcf5', icon: `dough_${s}`, iconSize: 74, quiet: true, tap: () => {
        if (inside || this.busy) return;
        inside = true;
        b.enabled = false;
        const o = this.fit(b.x, b.y, `dough_${s}`, 74).setDepth(25), k = o.scale;
        b.setVisible(false);
        sfx.pop();
        this.tweens.add({ targets: o, x: cx, y: 200, scale: k * 0.7, duration: 380, onComplete: () => {
          this.tweens.add({ targets: oven, scaleX: oven.scaleX * 1.05, scaleY: oven.scaleY * 0.96, duration: 170, yoyo: true, repeat: 2, onComplete: () => {
            o.setTexture(`baked_${s}`);
            sfx.ok();
            this.tweens.add({ targets: o, scale: k * 1.5, y: 150, duration: 320, ease: 'Back.out', onComplete: () => { inside = false; this.time.delayedCall(260, () => { o.destroy(); out(cx, 170); }); } });
          } });
        } });
      } });
    }
    this.instruct('Touche chaque pain pour le mettre au four. Attention, la chaleur le fait gonfler !');
  }
}
