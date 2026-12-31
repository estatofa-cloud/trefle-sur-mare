/** Petits calculs de la ferme : charger les graines, ranger la récolte, emballer les œufs. */
import { Base, COLORS, type Btn, type Img, type Txt, type Won } from '../ui/base';
import { view } from '../core/view';
import { me, persist } from '../core/save';
import { finishStage, harvestSize, herd, record, RECIPES } from '../core/state';
import { ITEMS, words } from '../core/content';
import { addProblem, BALE, boxesProblem, countProblem, herdProblem, loadTarget, packProblem, rowsProblem, shareProblem, type Problem } from '../core/problems';
import { sfx } from '../core/sfx';
import { say } from '../core/voice';

function barn(s: Base) {
  const { W } = view;
  s.add.rectangle(0, 0, W, 480, 0xe9b676).setOrigin(0);
  const g = s.add.graphics().lineStyle(4, 0xcf955a);
  for (let x = 0; x < W; x += 78) g.lineBetween(x, 0, x, 372);
  s.add.rectangle(0, 372, W, 108, 0xb5743e).setOrigin(0);
  g.lineStyle(5, 0x4b2e1e).lineBetween(0, 372, W, 372);
}

interface LoadData extends Won { target?: number; unit?: 1 | 10; tries?: number }

/** Petit fermier : charger le bon nombre de sacs en comptant à voix haute. */
export class Load extends Base {
  private n = 0;
  private loaded: Img[] = [];
  private d!: LoadData;
  private busy = false;
  constructor() { super('Load'); }
  create(d: LoadData) {
    this.d = d;
    this.setup('#e9b676');
    if (this.onward(d)) return;
    if (!d.target) Object.assign(d, loadTarget(me().skills.compter.level), { tries: 0 });
    this.n = 0; this.loaded = []; this.busy = false;
    const { W, l, r } = view;
    barn(this);
    this.header({ back: () => this.go('Farm'), syl: 'Les grai·nes', icon: 'ic_sow' });
    // La carte du nombre à atteindre, avec ses points à compter.
    const cx = W - r - 96;
    this.panel(cx, 200, 160, 190, '#ffffff');
    this.txt(cx, 156, String(d.target), 76, '#e0452a');
    const dots = d.target! / d.unit!, g = this.add.graphics().fillStyle(0x3f9be8);
    for (let i = 0; i < dots; i++) g.fillCircle(cx - 48 + (i % 5) * 24, 214 + Math.floor(i / 5) * 21, 8);
    this.btn(cx, 418, 150, 100, { fill: COLORS.green, icon: 'ic_check', tap: () => this.check() });
    const pile = this.btn(l + 100, 250, 176, 200, { fill: '#ffe9b8', quiet: true, tap: () => this.add1() });
    const key = d.unit === 10 ? 'sack_ten' : 'sack_seed';
    pile.add([this.img(-34, 24, key, 0.95), this.img(34, 24, key, 0.95), this.img(0, -34, key, 0.95)]);
    this.pulse(pile, 1.05);
    const tx = (l + 196 + cx - 86) / 2;
    for (const dx of [-0.3, 0.3]) { const wx = tx + dx * (cx - l - 300); this.add.circle(wx, 416, 34, 0x3d3532).setStrokeStyle(5, 0x4b2e1e); this.add.circle(wx, 416, 13, 0xffffff).setStrokeStyle(4, 0x4b2e1e); }
    this.panel(tx, 258, cx - l - 300, 304, '#58b947');
    // Cases par rangées de 5 : on « voit » 5, 10, 15 sans tout recompter.
    // Si c'est encore difficile, les cases à remplir sont dorées.
    const slots = this.add.graphics(), sk = me().skills.compter;
    for (let i = 0; i < 20; i++) { const s = this.slot(i); slots.fillStyle(sk.help && i < d.target! / d.unit! ? 0xffd44d : i < 10 ? 0x3f8a33 : 0x347a2a).fillEllipse(s.x, s.y + 6, 66 * s.k * 1.25, 62); }
    this.instruct(d.unit === 10
      ? `Il faut ${d.target} graines. Chaque sac contient 10 graines. Touche les sacs pour les charger, puis le bouton vert.`
      : `Il faut ${d.target} sacs de graines. Touche les sacs pour les charger, puis le bouton vert.`);
  }
  private slot(i: number) {
    const { l, r, W } = view, x0 = l + 196, x1 = W - r - 182, step = Math.min(82, (x1 - x0 - 24) / 5);
    return { x: (x0 + x1) / 2 + ((i % 5) - 2) * step, y: 153 + Math.floor(i / 5) * 68, k: Math.min(0.72, step / 86) };
  }
  private add1() {
    if (this.busy) return;
    const { unit } = this.d;
    if (this.n >= 20) { sfx.oops(); return; }
    const s = this.slot(this.n++), o = this.img(view.l + 100, 230, unit === 10 ? 'sack_ten' : 'sack_seed', s.k);
    this.loaded.push(o);
    sfx.tick(this.n);
    void say(String(this.n * unit!));
    this.floatText(s.x, s.y - 20, String(this.n * unit!), 40);
    this.tweens.add({ targets: o, x: s.x, y: s.y, duration: 260, ease: 'Quad.out' });
    this.grab(o, 280, () => this.remove1());
  }
  private remove1() {
    if (this.busy) return;
    const o = this.loaded.pop();
    if (!o) return;
    this.n--;
    sfx.pop();
    this.tweens.add({ targets: o, x: view.l + 100, y: 230, alpha: 0, duration: 220, onComplete: () => o.destroy() });
    void say(String(this.n * this.d.unit!));
  }
  private async check() {
    if (this.busy) return;
    const { target, unit } = this.d, want = target! / unit!, sk = me().skills.compter;
    if (this.n === want) {
      this.busy = true;
      if (!this.d.tries) record(sk, true);
      me().field.seeds = true;
      me().tractor.tool = 'sow';
      this.won(this.d, 'Farm');
      await this.cheer(`${target} ${unit === 10 ? 'graines' : 'sacs'}, c'est parti !`);
      this.go('Farm');
      return;
    }
    sfx.oops();
    record(sk, false);
    this.d.tries!++;
    const diff = Math.abs(want - this.n), more = this.n < want;
    if (this.d.tries! < 2) {
      void this.tell(more ? `Tu en as ${this.n * unit!}. Il en faut ${target}. Ajoute encore des sacs !` : `Tu en as ${this.n * unit!}, c'est trop ! Touche un sac pour l'enlever.`);
      return;
    }
    // Démonstration : Biscotte termine le chargement en comptant.
    this.busy = true;
    await this.tell('Regarde, on compte ensemble !');
    this.busy = false;
    for (let i = 0; i < diff; i++) { if (more) this.add1(); else this.remove1(); await this.wait(750); }
    void this.tell(`Voilà ${target} ! À toi : touche le bouton vert.`);
  }
}

interface ChoiceData extends Won { use: 'sow' | 'harvest' | 'eggs' | 'cow' | 'sheep' | 'mill' | 'dairy'; eggs?: number; rounds?: number; q?: Problem; tries?: number }

/** Une question posée par la situation, avec les objets à regarder et à compter. */
export class Choice extends Base {
  private d!: ChoiceData;
  private groups: Img[][] = [];
  private spots: { x: number; y: number }[] = [];
  private answers: Btn[] = [];
  private labels: Txt[] = [];
  private busy = false;
  constructor() { super('Choice'); }
  /** Ce qu'on range après la récolte. */
  private get thing() {
    const c = me().field.crop;
    return c === 'wheat' ? BALE : { tex: c, a: `${c === 'radis' || c === 'poireau' ? 'un' : 'une'} ${ITEMS[c].one}`, many: ITEMS[c].many };
  }

  create(d: ChoiceData) {
    this.d = d;
    this.setup('#e9b676');
    if (this.onward(d)) return;
    const p = me(), k = p.skills;
    d.tries ??= 0;
    const { use } = d;
    d.q ??= use === 'cow' || use === 'sheep' ? herdProblem(use, herd(p, use).length, Math.ceil(p.pens[use].ready / herd(p, use).length))
      : use === 'mill' || use === 'dairy' ? packProblem(use, RECIPES[use].per[p.level], d.rounds!)
      : d.use === 'sow' ? rowsProblem(k.multiplier.level)
      : d.use === 'harvest' ? (this.petit ? addProblem(k.additionner.level, Math.random, this.thing) : shareProblem(k.partager.level, Math.random, this.thing))
        : !this.petit && d.eggs! >= 6 ? boxesProblem(d.eggs!, k.partager.level) : countProblem(d.eggs!);
    const q = d.q, { W, l } = view;
    this.groups = []; this.spots = []; this.answers = []; this.labels = []; this.busy = false;
    barn(this);
    this.header({
      back: use === 'sow' ? () => this.go('Farm') : use === 'mill' || use === 'dairy' ? () => this.go('Craft') : undefined,
      icon: { sow: 'ic_sow', harvest: 'ic_harvest', eggs: 'ic_eggs', cow: 'ic_cow', sheep: 'ic_sheep', mill: 'ic_craft', dairy: 'ic_craft' }[use],
      ...(this.petit ? { syl: q.kind === 'count' || q.kind === 'pack' ? 'Com·bien ?' : `${q.eq} = ?` } : { text: q.text }),
    });
    this.draw(q);
    const mid = W / 2 + 40;
    q.choices.forEach((n, i) => this.answers.push(this.btn(mid + (i - 1) * 156, 425, 142, 94, { fill: [COLORS.yellow, '#8fdcf5', '#ffb3d1'][i], label: String(n), size: 54, tap: () => this.answer(n) })));
    const m = this.fit(l + 60, 414, 'mouse', 120);
    this.tweens.add({ targets: m, angle: { from: -3, to: 3 }, duration: 900, yoyo: true, repeat: -1 });
    this.instruct(q.text);
    // Encore difficile au niveau le plus simple : le début est montré d'office.
    if (k[q.skill].help && !d.tries) { this.busy = true; void this.wait(1500).then(() => this.show(false)).then(() => { this.busy = false; }); }
  }

  /** Dispose des objets en rangées de `per`, centrées dans un rectangle. */
  private grid(key: string, n: number, per: number, cx: number, cy: number, w: number, h: number, max: number): Img[] {
    const rows = Math.ceil(n / per), step = Math.min(w / per, h / rows, max);
    return Array.from({ length: n }, (_, i) => this.fit(cx + ((i % per) - (Math.min(per, n) - 1) / 2) * step, cy + (Math.floor(i / per) - (rows - 1) / 2) * step, key, step * 0.9));
  }

  private draw(q: Problem) {
    const { W, l, r } = view, cx = (W + l - r) / 2, aw = W - l - r - 60;
    if (q.kind === 'rows') {
      const step = Math.min(250 / q.a, (aw - 60) / q.b, 62);
      for (let i = 0; i < q.a; i++) {
        const y = 232 + (i - (q.a - 1) / 2) * step;
        this.add.rectangle(cx, y, q.b * step + 26, step * 0.8, 0x7a4a28).setStrokeStyle(3, 0x4b2e1e);
        this.groups.push(Array.from({ length: q.b }, (_, j) => this.fit(cx + (j - (q.b - 1) / 2) * step, y, q.tex ?? 'seed', q.tex ? step * 0.8 : Math.min(34, step * 0.72))));
        this.spots.push({ x: cx + (q.b * step) / 2 + 44, y });
      }
    } else if (q.kind === 'add') {
      const w = aw / 2 - 40;
      this.panel(cx - aw / 4, 232, w + 20, 256, '#fff2d6'); this.panel(cx + aw / 4, 232, w + 20, 256, '#d9f2ff');
      this.txt(cx, 232, '+', 70, '#e0452a');
      this.groups.push(this.grid(q.tex ?? 'bale', q.a, q.a > 10 ? 5 : Math.min(q.a, 4), cx - aw / 4, 226, w - 10, 220, 74));
      this.groups.push(this.grid(q.tex ?? 'bale', q.b, Math.min(q.b, 4), cx + aw / 4, 226, w - 10, 220, 74));
    } else if (q.kind === 'sub') {
      this.panel(cx, 232, aw, 256, '#fff2d6');
      const all = this.grid(q.tex ?? 'bale', q.a, 5, cx, 226, aw - 60, 220, 74);
      const gone = all.splice(q.a - q.b);
      this.groups.push(all);
      gone.forEach((o) => { o.setAlpha(0.3); this.fit(o.x, o.y, 'mouse', o.displayWidth * 0.8); });
    } else if (q.kind === 'share') {
      const pile = this.grid(q.tex ?? 'bale', q.a, Math.min(q.a, 15), cx, 152, aw, 108, 62);
      const step = Math.min(210, aw / q.b);
      for (let i = 0; i < q.b; i++) {
        const x = cx + (i - (q.b - 1) / 2) * step;
        this.fit(x, 300, 'trailer', Math.min(190, step - 8));
        this.spots.push({ x, y: 300 });
      }
      this.groups.push(pile);
    } else if (q.kind === 'boxes') {
      this.groups.push(this.grid('egg', q.a, q.a, cx, 138, aw, 60, 48));
      const n = Math.ceil(q.a / q.b), step = Math.min(190, aw / n);
      for (let i = 0; i < n; i++) { const x = cx + (i - (n - 1) / 2) * step; this.fit(x, 270, `box${q.b}`, Math.min(q.b === 6 ? 170 : 128, step - 8)); this.spots.push({ x, y: 270 }); }
    } else if (q.kind === 'pack') {
      this.panel(cx, 232, aw, 256, '#fff2d6');
      this.groups.push(this.grid(q.tex!, q.a, q.a > 8 ? 9 : 4, cx, 226, aw - 40, 220, 78));
    } else {
      this.panel(cx, 232, aw, 256, '#a9dcf2');
      this.groups.push(this.grid('egg', q.a, Math.min(q.a, 5), cx, 226, aw - 60, 226, 78));
    }
    // Toucher un objet le fait sauter : on peut compter avec le doigt.
    let c = 0;
    for (const o of this.groups.flat()) {
      o.setInteractive();
      o.on('pointerdown', () => { if (this.busy || o.getData('seen')) return; o.setData('seen', 1); c++; sfx.tick(c); if (this.petit) void say(String(c)); this.mark(o.x, o.y, c); });
    }
  }
  private mark(x: number, y: number, n: number) {
    const t = this.txt(x, y, String(n), 28, '#ffffff').setStroke('#4b2e1e', 7);
    this.labels.push(t);
    this.tweens.add({ targets: t, scale: { from: 0.3, to: 1 }, duration: 200, ease: 'Back.out' });
  }

  private async answer(n: number) {
    if (this.busy) return;
    this.busy = true;
    const { q, tries } = this.d, sk = me().skills[q!.skill];
    if (n === q!.answer) {
      if (!tries) record(sk, true);
      const b = this.answers[q!.choices.indexOf(n)];
      this.hop(b);
      await this.reward();
      return;
    }
    record(sk, false);
    this.d.tries = tries! + 1;
    sfx.oops();
    const b = this.answers[q!.choices.indexOf(n)];
    this.tweens.add({ targets: b, x: b.x + 8, duration: 60, yoyo: true, repeat: 3 });
    b.enabled = false;
    b.setAlpha(0.45);
    if (this.d.tries < 2) { await this.tell(`Presque ! ${q!.hint}`); await this.show(false); this.busy = false; return; }
    await this.tell('Regarde bien, je te montre !');
    await this.show(true);
    const good = this.answers[q!.choices.indexOf(q!.answer)];
    this.pulse(good, 1.12);
    void this.tell(`Ça fait ${q!.answer} ! Touche le ${q!.answer}.`);
    this.busy = false;
  }

  /** Indice (le début) ou démonstration (jusqu'au bout), avec les vrais objets. */
  private async show(full: boolean) {
    const q = this.d.q!;
    this.labels.forEach((t) => t.destroy());
    this.labels = [];
    const all = this.groups.flat();
    const count = async (n: number, text = String(n)) => { sfx.tick(n); void say(text); await this.wait(full ? 620 : 700); };
    if (q.kind === 'rows') {
      const stop = full ? q.a : Math.min(2, q.a);
      for (let i = 0; i < stop; i++) { this.groups[i].forEach((o) => this.hop(o, 8)); this.mark(this.spots[i].x, this.spots[i].y, (i + 1) * q.b); await count((i + 1) * q.b); }
    } else if (q.kind === 'pack') {
      // Les paquets se forment un par un, chacun sur son plateau.
      const { W, l, r } = view, cx = (W + l - r) / 2, cols = Math.min(q.answer, 5), w = Math.min(190, (W - l - r - 90) / cols), rows = Math.ceil(q.answer / 5), it = Math.min(56, (w - 16) / q.b);
      const stop = full ? q.answer : 1;
      if (full) all.forEach((o) => o.setAlpha(0.35));
      for (let g = 0; g < stop; g++) {
        const x = cx + ((g % 5) - (cols - 1) / 2) * w, y = 226 + (Math.floor(g / 5) - (rows - 1) / 2) * 112, pack = all.slice(g * q.b, (g + 1) * q.b);
        if (full) { this.panel(x, y, w - 8, 92, '#ffd9a0', 4); pack.forEach((o, j) => { this.children.bringToTop(o); o.setAlpha(1); this.tweens.add({ targets: o, x: x + (j - (q.b - 1) / 2) * it, y: y - 2, scale: (it * 0.95) / Math.max(o.width, o.height), duration: 260 }); }); await this.wait(280); }
        else pack.forEach((o) => this.hop(o, 12));
        this.mark(x, full ? y + 26 : pack[0].y, g + 1);
        await count(g + 1);
      }
    } else if (q.kind === 'share' || q.kind === 'boxes') {
      if (all[0].getData('home') === undefined) all.forEach((o) => o.setData('home', { x: o.x, y: o.y }));
      const share = q.kind === 'share', k = Math.min(30, (this.spots.length > 1 ? this.spots[1].x - this.spots[0].x : 200) / 6.6), per = q.answer, end = full ? (share ? q.a : q.b * q.answer) : q.b;
      for (let i = 0; i < end; i++) {
        const g = share ? i % q.b : Math.floor(i / q.b), j = share ? Math.floor(i / q.b) : i % q.b, s = this.spots[g], o = all[i];
        const to = share
          ? { x: s.x + ((j % 5) - 2) * k * 0.95, y: s.y + 2 - Math.floor(j / 5) * k * 0.86 }
          : { x: s.x + ((j % (q.b / 2)) - (q.b / 2 - 1) / 2) * (q.b === 6 ? 50 : 52), y: s.y - 26 + Math.floor(j / (q.b / 2)) * 54 };
        this.children.bringToTop(o);
        this.tweens.add({ targets: o, ...to, scale: (share ? k : 38) / Math.max(o.width, o.height), duration: 260 });
        sfx.tick(share ? j : i % q.b);
        await this.wait(q.a > 24 ? 90 : 190);
      }
      if (full) for (let g = 0; g < (share ? q.b : per); g++) { this.mark(this.spots[g].x, this.spots[g].y + 26, share ? per : g + 1); await count(share ? per : g + 1); }
    } else {
      const stop = full ? all.length : Math.min(3, all.length);
      for (let i = 0; i < stop; i++) { this.hop(all[i], 8); this.mark(all[i].x, all[i].y, i + 1); await count(i + 1); }
    }
  }

  private async reward() {
    const p = me(), { use, q } = this.d;
    let extra = '', after: [string, object] = ['Farm', {}];
    if (use === 'sow') { p.field.seeds = true; p.tractor.tool = 'sow'; extra = `${q!.a} fois ${q!.b}, ça fait ${q!.answer}. Le semoir est plein !`; }
    if (use === 'harvest') { const { total, bees } = harvestSize(p), { crop } = p.field; extra = `Tu gagnes ${words(crop, total)} !${p.field.rich ? ' Merci le compost !' : ''}${bees ? ' Merci les abeilles !' : ''}`; p.stock[crop] += total; this.award(crop === 'wheat' ? 'ble' : crop); p.harvests++; p.chores = 0; p.tractor.tool = null; finishStage(p, Date.now()); }
    if (use === 'cow' || use === 'sheep') { p.stock[use === 'cow' ? 'milk' : 'wool'] += q!.answer; p.pens[use].ready = 0; this.award(use === 'cow' ? 'lait' : 'laine'); extra = `${q!.a} fois ${q!.b}, ça fait ${q!.answer} !`; after = ['Pens', { kind: use }]; }
    if (use === 'mill' || use === 'dairy') { extra = use === 'mill' ? 'Au moulin !' : 'Au chaudron !'; after = ['Craft', { m: use, n: q!.answer }]; }
    if (use === 'eggs') { after = ['Pens', { kind: 'hen' }]; this.award('oeuf'); }
    if (use === 'eggs') extra = q!.kind === 'boxes' ? `${q!.answer} ${q!.answer > 1 ? 'boîtes pleines' : 'boîte pleine'} !` : `${words('egg', q!.a)}, tout frais !`;
    this.won(this.d, ...after);
    persist();
    await this.cheer(extra, use === 'harvest' || use === 'eggs');
    this.go(...after);
  }
}
