/** Les enclos : nourrir, abreuver, brosser, soigner, puis ramasser, traire, tondre ou trier. */
import type Phaser from 'phaser';
import { Base, type Box, type Btn, type Img, type Txt, type Won } from '../ui/base';
import { H, view } from '../core/view';
import { me, persist } from '../core/save';
import { HEN_REST_MS, herd, PEN_REST_MS, record, tick, yieldOf, type HenState, type Kind, type Need } from '../core/state';
import { askFor, HENS, NEED_TEXT, PENS, WASTE, words } from '../core/content';
import { sfx } from '../core/sfx';
import { say } from '../core/voice';

const TOOLS: Need[] = ['grain', 'eau', 'brosse', 'soin'];
const LABEL: Record<Exclude<Need, 'grain'>, string> = { eau: "L'eau", brosse: 'La brosse', soin: 'Le pansement' };
interface HenView { h: HenState; box: Box; body: Img; bubble?: Box; x: number; y: number; rub: number; dirt: Phaser.GameObjects.Graphics; /** Litres ou pelotes à récolter. */ left: number }

export class Pens extends Base {
  private kind: Kind = 'hen';
  private mode: 'care' | 'milk' | 'wool' = 'care';
  private got = 0;
  private pot?: Img;
  private tally?: Txt;
  private tool: Need | null = null;
  private btns!: Record<Need, Btn>;
  private birds: HenView[] = [];
  private wrong = 0;
  private busy = false;
  constructor() { super('Pens'); }

  private get herd() { return herd(me(), this.kind); }

  create(d: { kind?: Kind }) {
    this.kind = d.kind ?? 'hen';
    const p = me(), { W, l, r } = view, info = PENS[this.kind], kind = this.kind;
    if (kind === 'pig' && p.pens.pig.ready) { this.scene.start('Compost'); return; }
    this.setup('#8ed653');
    tick(p, Date.now());
    this.mode = 'care'; this.got = 0; this.pot = undefined; this.tally = undefined;
    this.birds = []; this.tool = null; this.wrong = 0; this.busy = false;
    this.sky(...this.land.sky, 200);
    this.hills(150, this.land.hill, 16);
    this.add.rectangle(0, 190, W, 290, this.land.floor).setOrigin(0);
    for (let x = 48; x < W + 60; x += 97) this.img(x, 176, 'fence');
    this.img(W - r - 130, 118, info.art, 0.62);
    this.header({ back: () => this.go('Farm'), icon: kind === 'hen' ? 'ic_hens' : `ic_${kind}`, ...(this.petit ? { syl: info.syl } : { text: info.title }) });
    this.herd.forEach((h, i) => this.addHen(h, i, this.herd.length));
    this.btns = {} as Record<Need, Btn>;
    const gap = Math.min(150, (W - l - r - 20) / 4);
    TOOLS.forEach((t, i) => { this.btns[t] = this.btn(W / 2 + (i - 1.5) * gap, H - 50, gap - 14, 88, { fill: '#ffffff', icon: this.icon(t), iconSize: 64, tap: () => this.pickTool(t) }); });
    if (kind === 'hen' ? p.nest : p.pens[kind].ready) { this.harvest(false); return; }
    const busyHens = this.herd.filter((h) => h.need);
    if (busyHens.length) {
      this.instruct(`${askFor(kind, busyHens[0])} Choisis le bon outil, puis touche ${{ hen: 'la poule', cow: 'la vache', sheep: 'le mouton', pig: 'le cochon' }[kind]}.`);
    } else {
      this.instruct(`${info.happy} Touche-les pour leur dire bonjour.`);
      this.toast(info.fact && !this.petit ? `${info.happy} Le savais-tu ? ${info.fact}` : info.happy);
    }
  }

  private icon(t: Need) { return t === 'grain' ? PENS[this.kind].feed : `ic_${t}`; }
  private tex(id: string, shorn = false) { return `${this.kind}_${id}${shorn ? '_shorn' : ''}`; }

  private addHen(h: HenState, i: number, n: number) {
    const { W, l, r } = view, w = W - l - r;
    const x = l + (w / n) * (i + 0.5), y = 305 + (i % 2 ? 26 : 0), k = Math.min(0.95, w / n / (this.kind === 'hen' ? 150 : 210));
    const body = this.img(0, 0, this.tex(h.id), k).setOrigin(0.5, 0.92);
    const dirt = this.add.graphics().fillStyle(0x4f3018, 0.8);
    for (const [dx, dy, q] of this.kind === 'hen' ? [[-20, -40, 9], [6, -52, 7], [-2, -26, 8], [18, -34, 6]] : [[-42, -58, 12], [-14, -72, 9], [-22, -44, 11], [8, -54, 10], [-54, -42, 7]]) dirt.fillCircle(dx * k, dy * k, q * k);
    dirt.setVisible(h.need === 'brosse');
    const box = this.add.container(x, y, [this.add.ellipse(0, 0, (this.kind === 'hen' ? 88 : 140) * k, 20, 0x4b2e1e, 0.18), body, dirt]);
    if (!this.petit) box.add(this.txt(0, 18, HENS[h.id].name, 20));
    box.setSize(w / n - 6, 190);
    const v: HenView = { h, box, body, x, y, rub: 0, dirt, left: 0 };
    // Zone tactile centrée sur la poule, bulle comprise.
    const zone = this.add.zone(x, y - 60, w / n - 4, 200).setInteractive();
    zone.on('pointerdown', () => this.touch(v));
    zone.on('pointermove', (q: Phaser.Input.Pointer) => {
      if (!q.isDown || (this.mode !== 'wool' && (this.tool !== 'brosse' || h.need !== 'brosse'))) return;
      v.rub += Math.hypot(q.x - q.prevPosition.x, q.y - q.prevPosition.y) / view.R;
      if (v.rub > 70) { v.rub = 0; if (this.mode === 'wool') this.collect(v); else this.apply(v); }
    });
    this.tweens.add({ targets: body, scaleY: body.scaleY * 1.04, duration: 380 + i * 60, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.birds.push(v);
    this.showBubble(v);
  }
  private showBubble(v: HenView) {
    v.bubble?.destroy();
    v.bubble = undefined;
    if (!v.h.need) return;
    const num = v.h.need === 'grain', b = this.add.container(v.x + 6, v.y - 150);
    b.add([this.panel(0, 0, num ? 104 : 74, 64, '#ffffff'), this.fit(num ? 24 : 0, -4, this.icon(v.h.need), 46)]);
    if (num) b.add(this.txt(-26, -5, String(v.h.n), 40, '#e0452a'));
    v.bubble = b;
    this.tweens.add({ targets: b, y: b.y - 6, duration: 600 + v.x % 200, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }
  private pickTool(t: Need) {
    this.tool = t;
    TOOLS.forEach((k) => this.btns[k].bg.setTint(k === t ? 0xffd44d : 0xffffff));
    if (this.petit) void say(t === 'grain' ? { hen: 'Les graines', cow: 'Le foin', sheep: 'Le foin', pig: 'Les pommes' }[this.kind] : LABEL[t]);
  }

  private cry() { sfx[PENS[this.kind].sound](); }
  private touch(v: HenView) {
    if (this.busy) return;
    if (this.mode === 'milk') { this.collect(v); return; }
    if (this.mode === 'wool') return; // la laine se tond en frottant
    const { h } = v, info = HENS[h.id];
    if (!h.need) { this.cry(); this.hop(v.box, 16); void this.tell(info.line, this.tex(h.id)); return; }
    if (this.tool === h.need) { this.apply(v); return; }
    this.hop(v.box, 8);
    if (!this.tool) { void this.tell(askFor(this.kind, h), this.tex(h.id)); this.hop(this.btns[h.need], 14); return; }
    sfx.oops();
    this.wrong++;
    void this.tell(info.wrong, this.tex(h.id));
    if (this.wrong >= 2) {
      // Démonstration : une main va chercher le bon outil.
      this.wrong = 0;
      const need = h.need, b = this.btns[need], hand = this.fit(v.x, v.y - 150, 'ic_hand', 70).setDepth(9600);
      this.tweens.add({ targets: hand, x: b.x, y: b.y + 16, duration: 1000, delay: 500, onComplete: () => { this.pickTool(need); sfx.pop(); this.hop(b, 14); } });
      this.tweens.add({ targets: hand, x: v.x, y: v.y - 30, duration: 800, delay: 1900, onComplete: () => hand.destroy() });
    }
  }

  private apply(v: HenView) {
    const { h } = v;
    if (h.need === 'grain') {
      h.n--;
      const s = this.img(v.x + 60, v.y - 170, PENS[this.kind].feedTex, this.kind === 'hen' ? 1.4 : 0.8);
      this.tweens.add({ targets: s, x: v.x + 42, y: v.y - 6, duration: 260, ease: 'Quad.in', onComplete: () => s.destroy() });
      this.tweens.add({ targets: v.body, angle: this.kind === 'hen' ? 24 : 7, duration: 110, yoyo: true, delay: 200 });
      v.rub++;
      sfx.tick(v.rub);
      if (this.petit) void say(String(v.rub));
      this.floatText(v.x - 20, v.y - 110, String(v.rub), 34);
      if (h.n > 0) { this.showBubble(v); return; }
    } else if (h.need === 'brosse') {
      sfx.brush();
      this.tweens.add({ targets: v.body, angle: { from: -6, to: 6 }, duration: 70, yoyo: true, repeat: 1, onComplete: () => v.body.setAngle(0) });
      v.dirt.alpha -= 0.34;
      if (v.dirt.alpha > 0.1) return;
      v.dirt.setVisible(false);
    } else if (h.need === 'eau') {
      sfx.splash();
      for (let i = 0; i < 8; i++) { const d = this.img(v.x + 30 + i * 4, v.y - 130, 'drop', 1.2); this.tweens.add({ targets: d, y: v.y - 10, x: d.x + (i - 4) * 4, delay: i * 40, duration: 300, onComplete: () => d.destroy() }); }
    } else v.box.add(this.fit(-14, -46, 'ic_soin', 34));
    this.happy(v);
  }

  private happy(v: HenView) {
    const need = v.h.need!;
    v.h.need = null;
    v.h.readyAt = Date.now() + (this.kind === 'hen' ? HEN_REST_MS : PEN_REST_MS);
    v.rub = 0;
    this.wrong = 0;
    this.showBubble(v);
    this.cry();
    this.hop(v.box, 26);
    for (let i = 0; i < 4; i++) { const o = this.fit(v.x - 30 + i * 20, v.y - 90, 'ic_heart', 24); this.tweens.add({ targets: o, y: o.y - 60, alpha: 0, delay: i * 80, duration: 800, onComplete: () => o.destroy() }); }
    persist();
    const left = this.herd.filter((h) => h.need);
    if (left.length) {
      void this.speak(NEED_TEXT[need].done).then(() => {
        const n = this.herd.find((h) => h.need);
        if (n) this.instruct(askFor(this.kind, n));
      });
      return;
    }
    this.busy = true;
    void this.wait(900).then(() => {
      const p = me();
      p.chores++;
      if (this.kind === 'hen') p.nest = Math.ceil(p.hens.length * (this.petit && p.skills.compter.level < 2 ? 1 + p.skills.compter.level * 0.5 : 2)) + Math.floor(Math.random() * 4);
      else p.pens[this.kind].ready = this.kind === 'pig' ? 1 : this.herd.length * yieldOf(p);
      this.award({ hen: 'poule', cow: 'vache', sheep: 'mouton', pig: 'cochon' }[this.kind]);
      persist();
      this.busy = false;
      this.harvest(true);
    });
  }

  /** Les animaux contents donnent quelque chose : œufs, lait, laine ou fumier à trier. */
  private harvest(fresh: boolean) {
    if (this.kind === 'hen') { this.layEggs(fresh); return; }
    if (this.kind === 'pig') { this.go('Compost'); return; }
    const milk = this.kind === 'cow', { W, l } = view;
    this.mode = milk ? 'milk' : 'wool';
    this.tool = null;
    Object.values(this.btns).forEach((b) => { b.enabled = false; b.setVisible(false); });
    if (fresh) { sfx.win(); this.confetti(W / 2, 200); }
    this.pot = this.img(W / 2, H - 58, milk ? 'bucket' : 'basket', 0.85).setDepth(20);
    this.tally = this.txt(W / 2 + 110, H - 56, '0', 52, '#ffffff').setStroke('#4b2e1e', 9).setDepth(21);
    this.fit(W / 2 + 178, H - 56, milk ? 'milk' : 'wool', 58).setDepth(21);
    for (const v of this.birds) { v.left = Math.ceil(me().pens[this.kind].ready / this.birds.length); v.rub = 0; }
    const hand = this.fit(this.birds[0].x - 20, this.birds[0].y - 40, 'ic_hand', 70).setDepth(9600);
    this.tweens.add({ targets: hand, ...(milk ? { y: hand.y + 18 } : { x: hand.x + 70 }), duration: 380, yoyo: true, repeat: 4, onComplete: () => hand.destroy() });
    this.instruct(PENS[this.kind].ready);
    this.toast(PENS[this.kind].ready, this.tex(this.birds[0].h.id));
    this.fit(l + 64, H - 58, 'mouse', 100);
  }
  /** Un litre de lait ou une pelote de plus, en comptant. */
  private collect(v: HenView) {
    if (this.busy) return;
    if (!v.left) { this.cry(); this.hop(v.box, 8); const n = this.birds.find((b) => b.left); if (n) this.hop(n.box, 18); return; }
    const milk = this.kind === 'cow', pot = this.pot!, p = me();
    v.left--;
    this.got++;
    if (milk) sfx.splash(); else sfx.brush();
    sfx.tick(this.got);
    if (this.petit) void say(String(this.got));
    this.tally!.setText(String(this.got));
    this.tweens.add({ targets: v.body, angle: { from: -3, to: 3 }, duration: 70, yoyo: true, onComplete: () => v.body.setAngle(0) });
    const o = this.fit(v.x - 10, v.y - 50, milk ? 'milk' : 'wool', 44).setDepth(22);
    this.tweens.add({ targets: o, x: pot.x + (Math.random() - 0.5) * 60, y: pot.y - 30, duration: 380, ease: 'Quad.in', onComplete: () => { o.destroy(); this.hop(pot, 5); } });
    if (!v.left) {
      if (!milk) { v.body.setTexture(this.tex(v.h.id, true)); this.floatText(v.x, v.y - 130, 'Oh, il fait frais !', 24); }
      this.cry();
    }
    if (this.birds.some((b) => b.left)) return;
    this.busy = true;
    void this.wait(900).then(async () => {
      const kind = this.kind as 'cow' | 'sheep', item = milk ? 'milk' : 'wool';
      // Chez les grands, à partir de deux animaux, on vérifie avec une multiplication.
      if (!this.petit && this.birds.length > 1) { this.go('Choice', { use: kind }); return; }
      p.stock[item] += this.got;
      p.pens[kind].ready = 0;
      this.award(milk ? 'lait' : 'laine');
      persist();
      await this.cheer(`${words(item, this.got)} ! ${this.petit ? '' : PENS[kind].fact}`, this.petit);
      this.go('Pens', { kind });
    });
  }

  /** Les poules contentes pondent : on touche chaque œuf pour le ramasser. */
  private layEggs(fresh: boolean) {
    this.busy = true;
    Object.values(this.btns).forEach((b) => { b.enabled = false; b.setVisible(false); });
    const total = me().nest, { W, l, r } = view, basket = this.img(W / 2, H - 52, 'basket', 0.8).setDepth(20);
    let got = 0;
    if (fresh) { sfx.win(); this.confetti(W / 2, 200); }
    const cols = Math.ceil(total / 2), step = Math.min(84, (W - l - r - 40) / cols);
    for (let i = 0; i < total; i++) {
      const from = this.birds[i % this.birds.length], x = W / 2 + ((i % cols) - (cols - 1) / 2) * step, y = 270 + Math.floor(i / cols) * 70;
      const e = this.img(fresh ? from.x : x, fresh ? from.y - 30 : y, 'egg', 1.15).setDepth(19);
      if (fresh) { e.setScale(0); this.tweens.add({ targets: e, x, y, scale: this.fitScale(e, 62), duration: 420, delay: i * 90, ease: 'Back.out' }); }
      const z = this.add.zone(x, y, step, 70).setDepth(30).setInteractive();
      z.on('pointerdown', () => {
        z.destroy();
        got++;
        sfx.tick(got);
        if (this.petit) void say(String(got));
        this.tweens.killTweensOf(e);
        this.floatText(x, y - 20, String(got), 38);
        this.tweens.add({ targets: e, x: basket.x + (Math.random() - 0.5) * 80, y: basket.y - 22, scale: this.fitScale(e, 36), duration: 300, ease: 'Quad.in' });
        if (got < total) return;
        me().stock.egg += total;
        me().nest = 0;
        void this.wait(700).then(() => this.go('Choice', { use: 'eggs', eggs: total }));
      });
    }
    this.instruct(`Oh, des œufs ! Touche-les pour les ramasser, et compte.`);
    this.toast(this.petit ? 'Oh, des œufs !' : 'Oh, des œufs ! Ramasse-les tous.');
  }
  private fitScale(o: Img, max: number) { return max / Math.max(o.width, o.height); }
}

interface Sorting extends Won { list?: number[]; at?: number; miss?: number }
/** La porcherie propre : trier ce qui devient de la terre et ce qui se recycle. */
export class Compost extends Base {
  private busy = false;
  private d!: Sorting;
  private thing?: Img;
  private name?: Txt;
  private bins!: Record<'yes' | 'no', Btn>;
  private count!: Txt;
  constructor() { super('Compost'); }

  create(d: Sorting) {
    this.d = d;
    this.setup('#8ed653');
    if (this.onward(d)) return;
    this.busy = false;
    if (!d.list) {
      // Toujours un mélange des deux familles.
      const mix = (l: number[]) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
      const of = (rots: boolean) => mix(WASTE.map((_, i) => i).filter((i) => WASTE[i].rots === rots)), half = this.petit && me().skills.trier.level < 2 ? 2 : 3;
      d.list = mix([...of(true).slice(0, half), ...of(false).slice(0, half)]);
      d.at = 0; d.miss = 0;
    }
    const { W, l, r } = view, cx = (W + l - r) / 2;
    this.sky(...this.land.sky, 220);
    this.hills(170, this.land.hill, 16);
    this.add.rectangle(0, 210, W, 270, 0xc99a5e).setOrigin(0);
    this.img(W - r - 120, 176, 'sty', 0.8);
    this.img(l + 100, 240, `pig_${me().pens.pig.animals[0].id}`, 0.9);
    this.header({ back: () => this.go('Farm'), icon: 'ic_pig', ...(this.petit ? { syl: 'Le com·post' } : { text: 'Ce qui pourrit va au compost. Le reste se recycle.' }) });
    const bw = Math.min(290, (W - l - r - 40) / 2);
    const bin = (x: number, key: string, label: string, yes: boolean) => {
      const b = this.btn(x, 400, bw, 144, { fill: '#fff2d6', quiet: true, tap: () => void this.put(yes) });
      b.add([this.fit(0, -20, key, 146), this.txt(0, 44, label, 23)]);
      return b;
    };
    this.bins = { yes: bin(cx - bw / 2 - 8, 'bin_compost', 'Le compost', true), no: bin(cx + bw / 2 + 8, 'bin_recycle', 'Le recyclage', false) };
    this.count = this.txt(cx + 96, 132, '', 26, '#ffffff').setStroke('#4b2e1e', 7);
    this.show();
    this.instruct('Aide-moi à trier ! Les épluchures, la paille et les feuilles pourrissent : elles vont au compost. Le plastique, le métal et le verre se recyclent.');
  }
  private show() {
    const { W, l, r } = view, cx = (W + l - r) / 2, { list, at } = this.d, w = WASTE[list![at!]];
    this.thing?.destroy(); this.name?.destroy();
    this.thing = this.fit(cx, 200, w.tex, 130);
    const s = this.thing.scale;
    this.tweens.add({ targets: this.thing, scale: { from: 0, to: s }, duration: 260, ease: 'Back.out' });
    this.name = this.txt(cx, 292, w.name, 26, '#ffffff').setStroke('#4b2e1e', 7);
    this.count.setText(`${at! + 1} / ${list!.length}`);
  }
  private async put(yes: boolean) {
    if (this.busy) return;
    const d = this.d, w = WASTE[d.list![d.at!]], sk = me().skills.trier, right = this.bins[w.rots ? 'yes' : 'no'];
    if (yes !== w.rots) {
      record(sk, false);
      sfx.oops();
      d.miss!++;
      if (d.miss! < 2) { void this.tell(w.why); return; }
      this.busy = true;
      await this.tell(`${w.why} Regarde !`);
      this.busy = false;
      this.hop(right, 10);
    } else if (!d.miss) record(sk, true);
    this.busy = true;
    sfx.ok();
    this.tweens.add({ targets: this.thing, x: right.x, y: right.y - 20, scale: this.thing!.scale * 0.4, angle: 200, duration: 420, ease: 'Quad.in' });
    await Promise.all([d.miss ? this.wait(700) : Promise.race([this.tell(w.why), this.wait(2600)]), this.wait(700)]);
    d.miss = 0;
    d.at!++;
    if (d.at! < d.list!.length) { this.show(); this.busy = false; if (this.petit) void say(WASTE[d.list![d.at!]].name); return; }
    const p = me();
    p.pens.pig.ready = 0;
    p.compost++;
    this.won(d, 'Pens', { kind: 'pig' });
    this.award('tri');
    persist();
    this.thing?.setVisible(false); this.name?.setVisible(false);
    await this.cheer('Ton compost va nourrir la terre. La prochaine récolte sera plus grosse !');
    this.go('Pens', { kind: 'pig' });
  }
}
