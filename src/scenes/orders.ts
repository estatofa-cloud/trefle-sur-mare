/** Le panneau du village : lire une lettre, s'en occuper, préparer la caisse et livrer. */
import { Base, COLORS, type Btn, type Img, type Txt } from '../ui/base';
import { H, view } from '../core/view';
import { me, persist } from '../core/save';
import { deliver, fillOrders, lineTotal, missing, record, type Item, type Order } from '../core/state';
import { euros, ITEMS, LETTERS, listing, VILLAGERS, words } from '../core/content';
import { sfx } from '../core/sfx';
import { say } from '../core/voice';

interface OrdersData { i?: number; pack?: boolean; tries?: number }
const wish = (o: Order) => listing(o.lines.map((l) => words(l.item, l.qty)));
/** La lettre complète ; `plus` ajoute une deuxième phrase, donc une petite addition. */
export function letter(o: Order): string {
  const more = o.lines.filter((l) => l.plus);
  return `${LETTERS[o.who]} Il me faut : ${wish(o)}.${more.map((l) => ` Oh, j'ai un invité surprise ! Ajoute ${words(l.item, l.plus)} en plus.`).join('')} Merci !`;
}

export class Orders extends Base {
  private d!: OrdersData;
  private busy = false;
  private crate: { item: Item; o: Img }[] = [];
  private counts: Partial<Record<Item, Txt>> = {};
  constructor() { super('Orders'); }

  create(d: OrdersData) {
    this.d = d;
    this.setup('#d9a066');
    this.busy = false; this.crate = []; this.counts = {};
    fillOrders(me());
    persist();
    const { W } = view;
    this.add.rectangle(0, 0, W, H, 0xe0b077).setOrigin(0);
    const g = this.add.graphics().lineStyle(4, 0xc98d5e);
    for (let y = 100; y < H; y += 62) g.lineBetween(0, y, W, y);
    if (d.i === undefined) this.board(); else if (d.pack) this.packing(d.i); else this.open(d.i);
  }

  // ---- Le panneau ----
  private board() {
    const { W, l, r } = view, p = me(), cw = (W - l - r - 24) / 3;
    this.header({ back: () => this.go('Farm'), icon: 'ic_orders', ...(this.petit ? { syl: 'Le cour·rier' } : { text: 'Le courrier du village. Choisis une lettre.' }) });
    p.orders.forEach((o, i) => {
      const x = l + 12 + cw * (i + 0.5), can = !missing(p, o).length;
      const b = this.btn(x, 284, cw - 14, 352, { fill: i === p.active ? '#fff2b8' : ['#ffffff', '#fffaf0', '#eef9ff'][i], tap: () => this.go('Orders', { i }) });
      const name = this.txt(0, -12, VILLAGERS[o.who].name, 22);
      if (name.width > cw - 30) name.setScale((cw - 30) / name.width);
      b.add([this.fit(0, -96, VILLAGERS[o.who].key, 140), name]);
      this.lines(o, 0, 46, cw - 30, Math.min(52, cw / 5), !this.petit).forEach((c) => b.add(c));
      b.add([this.panel(0, 128, cw - 44, 56, can ? '#b6eb9a' : '#fff2d6', 4), this.fit(-38, 126, 'm2', 38), this.txt(18, 126, `${o.reward} €`, 28)]);
      if (i === p.active) b.add(this.fit(cw / 2 - 34, -150, 'ic_star', 46));
      if (can) this.pulse(b, 1.02);
    });
    this.instruct(p.active >= 0 ? `Tu prépares la commande de ${VILLAGERS[p.orders[p.active].who].name}. Touche sa lettre !` : 'Le village a besoin de toi ! Touche une lettre pour la lire.');
  }
  /** Images des produits. Le nombre est caché chez les grands : il faut lire la lettre. */
  private lines(o: Order, x: number, y: number, w: number, size: number, hide = false) {
    const step = Math.min(size * 2.1, w / o.lines.length);
    return o.lines.flatMap((l, j) => {
      const cx = x + (j - (o.lines.length - 1) / 2) * step;
      return hide ? [this.fit(cx, y, ITEMS[l.item].tex, size)] : [this.txt(cx - size * 0.5, y, String(lineTotal(l)), size * 0.8, '#e0452a'), this.fit(cx + size * 0.32, y, ITEMS[l.item].tex, size)];
    });
  }

  // ---- La lettre ----
  private open(i: number) {
    const { W, l, r } = view, p = me(), o = p.orders[i], v = VILLAGERS[o.who], lack = missing(p, o), can = !lack.length, cx = (W + l - r) / 2;
    this.header({ back: () => this.go('Orders'), icon: 'ic_orders', ...(this.petit ? { syl: 'La let·tre' } : { text: `La lettre de ${v.name}` }) });
    this.fit(l + 96, 236, v.key, 210);
    const pw = W - l - r - 214, px = l + 196 + pw / 2;
    this.panel(px, 222, pw, 246, '#fffaf0');
    if (this.petit) {
      // Une image, un nombre, et le mot à lire dessous.
      const step = pw / o.lines.length;
      o.lines.forEach((q, j) => {
        const x = px + (j - (o.lines.length - 1) / 2) * step, have = p.stock[q.item] >= lineTotal(q);
        this.txt(x - 50, 176, String(lineTotal(q)), 84, '#e0452a');
        this.fit(x + 38, 176, ITEMS[q.item].tex, 92);
        this.syllables(x, 262, { egg: 'œuf', wheat: 'blé', milk: 'lait', wool: 'lai·ne', flour: 'fa·ri·ne', bread: 'pain', cheese: 'fro·mage', radis: 'ra·dis', tomate: 'to·ma·te', citrouille: 'ci·trouille', poireau: 'poi·reau' }[q.item] + (lineTotal(q) > 1 && ['egg', 'bread', 'cheese'].includes(q.item) ? 's' : ''), 34);
        this.fit(x + 84, 130, have ? 'ic_star' : 'ic_wait', 36);
      });
    } else {
      const t = this.txt(px, 214, letter(o), 29, '#4b2e1e', pw - 40);
      if (t.height > 214) t.setScale(214 / t.height);
    }
    this.panel(l + 96, 418, 150, 76, '#ffffff'); this.fit(l + 56, 414, 'm2', 44); this.txt(l + 116, 414, `${o.reward} €`, 30);
    const act = () => {
      p.active = i;
      persist();
      if (can) { this.go('Orders', { i, pack: true }); return; }
      if (this.busy) return;
      this.busy = true;
      sfx.ok();
      const text = `Je garde la lettre ! Il manque : ${listing(lack.map((m) => words(m.item, m.n)))}.`;
      void Promise.all([this.tell(text), this.wait(1800)]).then(() => this.go('Farm'));
    };
    const b = this.btn(cx + 100, 418, Math.min(400, pw), 98, { fill: COLORS.green, icon: can ? 'crate' : 'ic_check', iconSize: 68, label: this.petit ? undefined : can ? 'Préparer la caisse' : "Je m'en occupe !", size: 28, tap: act });
    if (this.petit) this.pulse(b, 1.04);
    // Chez les grands, le haut-parleur relit la lettre à la demande ; elle n'est pas lue d'office.
    this.instruct(this.petit ? `${v.name} voudrait : ${listing(o.lines.map((q) => words(q.item, lineTotal(q))))}. ${can ? 'Tu as tout ! Touche le bouton vert.' : 'Touche le bouton vert pour dire oui.'}` : letter(o));
  }

  // ---- La caisse ----
  private packing(i: number) {
    const { W, l, r } = view, p = me(), o = p.orders[i], v = VILLAGERS[o.who];
    if (missing(p, o).length) { this.d.pack = false; this.open(i); return; }
    this.d.tries ??= 0;
    this.header({ back: () => this.go('Orders', { i }), icon: 'ic_orders', ...(this.petit ? { syl: 'La cais·se' } : { text: 'Mets dans la caisse ce que demande la lettre.' }) });
    const lw = Math.min(330, W * 0.36), lx = l + 12 + lw / 2;
    this.panel(lx, 206, lw, 214, '#fffaf0');
    if (this.petit) o.lines.forEach((q, j) => { const y = 200 + (j - (o.lines.length - 1) / 2) * 92; this.txt(lx - 44, y, String(lineTotal(q)), 72, '#e0452a'); this.fit(lx + 44, y, ITEMS[q.item].tex, 78); });
    else { const t = this.txt(lx, 200, letter(o), 21, '#4b2e1e', lw - 28); if (t.height > 190) t.setScale(190 / t.height); }
    // Les étagères : ce qui est demandé, plus quelques autres produits en réserve.
    const wanted = o.lines.map((q) => q.item), others = (Object.keys(ITEMS) as Item[]).filter((k) => !wanted.includes(k) && p.stock[k] > 0).slice(0, 5 - wanted.length);
    const shelf = (Object.keys(ITEMS) as Item[]).filter((k) => wanted.includes(k) || others.includes(k));
    const x0 = l + lw + 24, room = W - r - 12 - x0, step = room / shelf.length;
    shelf.forEach((k, j) => {
      const x = x0 + step * (j + 0.5), b = this.btn(x, 154, step - 8, 110, { fill: '#e8b67c', quiet: true, tap: () => this.putIn(k, x) });
      b.add(this.fit(0, -14, ITEMS[k].tex, Math.min(60, step - 26)));
      const t = this.txt(0, 36, String(p.stock[k]), 24, '#ffffff').setStroke('#4b2e1e', 6);
      b.add(t);
      this.counts[k] = t;
    });
    this.fit(x0 + room / 2, 294, 'crate', 1).setScale(Math.min(260, room - 10) / this.textures.get('crate').getSourceImage().width).setInteractive().on('pointerup', () => this.takeOut());
    this.fit(l + 60, 404, v.key, 130);
    const ok = this.btn(W - r - 78, 424, 134, 98, { fill: COLORS.green, icon: 'ic_check', tap: () => void this.check(i, ok) });
    this.instruct(this.petit ? `Mets dans la caisse : ${listing(o.lines.map((q) => words(q.item, lineTotal(q))))}. Puis touche le bouton vert.` : letter(o));
  }
  private spot(n: number) { const { W, l, r } = view, lw = Math.min(330, W * 0.36), x0 = l + lw + 24, cx = x0 + (W - r - 12 - x0) / 2; return { x: cx - 94 + (n % 5) * 47, y: 340 - Math.floor(n / 5) * 46 }; }
  private inside(k: Item) { return this.crate.filter((c) => c.item === k).length; }
  private putIn(k: Item, x: number) {
    if (this.busy) return;
    const n = this.inside(k);
    if (n >= me().stock[k] || this.crate.length >= 15) { sfx.oops(); return; }
    const o = this.fit(x, 150, ITEMS[k].tex, 46).setInteractive();
    this.crate.push({ item: k, o });
    this.tweens.add({ targets: o, ...this.spot(this.crate.length - 1), duration: 260, ease: 'Quad.out' });
    o.on('pointerup', () => this.takeOut(k));
    this.counts[k]?.setText(String(me().stock[k] - n - 1));
    sfx.tick(n + 1);
    this.floatText(x, 230, String(n + 1), 40);
    if (this.petit) void say(String(n + 1));
  }
  private takeOut(k?: Item) {
    if (this.busy || !this.crate.length) return;
    const at = this.crate.map((c) => c.item).lastIndexOf(k ?? this.crate[this.crate.length - 1].item), [c] = this.crate.splice(at, 1);
    sfx.pop();
    c.o.destroy();
    this.counts[c.item]?.setText(String(me().stock[c.item] - this.inside(c.item)));
    this.crate.forEach((q, n) => this.tweens.add({ targets: q.o, ...this.spot(n), duration: 160 }));
  }
  private async check(i: number, ok: Btn) {
    if (this.busy) return;
    const p = me(), o = p.orders[i], v = VILLAGERS[o.who], sk = this.petit ? p.skills.compter : p.skills.lire;
    const extra = this.crate.find((c) => !o.lines.some((l) => l.item === c.item)), bad = o.lines.find((l) => this.inside(l.item) !== lineTotal(l));
    if (!this.crate.length) { sfx.oops(); void this.tell('Touche les produits pour les mettre dans la caisse.'); return; }
    if (extra || bad) {
      sfx.oops();
      record(sk, false);
      this.d.tries!++;
      if (this.d.tries! < 2) {
        const hint = extra ? `Merci, mais je n'ai pas demandé de ${ITEMS[extra.item].many} !`.replace(/de œufs/, "d'œufs")
          : bad!.plus && this.inside(bad!.item) === bad!.qty ? "Tu as oublié mon invité ! Relis la fin de ma lettre."
            : `Il y a ${words(bad!.item, this.inside(bad!.item))}. ${this.inside(bad!.item) < lineTotal(bad!) ? 'Il en manque !' : "C'est trop !"}`;
        void this.tell(hint, v.key);
        return;
      }
      // Démonstration : Biscotte corrige la caisse en comptant.
      const plus = o.lines.find((l) => l.plus);
      await this.tell(plus ? `Regarde : ${plus.qty}, plus ${plus.plus}, ça fait ${lineTotal(plus)}.` : 'Regarde, on compte ensemble !');
      for (const c of [...this.crate]) if (!o.lines.some((l) => l.item === c.item)) { this.takeOut(c.item); await this.wait(350); }
      for (const l of o.lines) while (this.inside(l.item) !== lineTotal(l)) { if (this.inside(l.item) < lineTotal(l)) this.putIn(l.item, view.W * 0.7); else this.takeOut(l.item); await this.wait(650); }
      this.pulse(ok, 1.1);
      void this.tell('Voilà ! Touche le bouton vert.');
      return;
    }
    this.busy = true;
    if (!this.d.tries) record(sk, true);
    const gain = o.reward;
    deliver(p, i);
    persist();
    for (let c = 0; c < Math.min(8, gain); c++) { const m = this.img(view.l + 90, 390, 'm2', 0.7).setDepth(50); this.tweens.add({ targets: m, x: view.W / 2, y: -40, delay: c * 90, duration: 600, onStart: () => sfx.coin(), onComplete: () => m.destroy() }); }
    this.award('courrier');
    await this.cheer(`${v.name} est aux anges ! Tu gagnes ${euros(gain)}.`, true);
    this.go('Orders');
  }
}
