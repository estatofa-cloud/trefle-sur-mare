/** Le marché : préparer le panier du client, puis encaisser (et rendre la monnaie). */
import { Base, COLORS, type Btn, type Img, type Txt } from '../ui/base';
import { H, view } from '../core/view';
import { me, persist } from '../core/save';
import { free, PRICE, record, stockTotal, type Item } from '../core/state';
import { choicesFor, sale, type Sale } from '../core/problems';
import { euros, ITEMS, JOKES, pick, VILLAGERS, words } from '../core/content';
import { sfx } from '../core/sfx';
import { say } from '../core/voice';

const MAX_CLIENTS = 4;

export class Market extends Base {
  private served = 0;
  private who = 0;
  private item: Item = 'egg';
  private s!: Sale;
  private tries = 0;
  private busy = false;
  private client!: Img;
  private zone!: Phaser.GameObjects.Container;
  private talk!: Phaser.GameObjects.Container;
  private purse!: Txt;
  private inBasket: Img[] = [];
  private shelves: Partial<Record<Item, Txt>> = {};
  constructor() { super('Market'); }

  create() {
    this.setup('#ffe6b0');
    const { W, l } = view;
    this.served = 0; this.busy = false; this.shelves = {};
    this.who = Math.floor(Math.random() * VILLAGERS.length);
    this.sky(...this.land.sky, 340);
    this.hills(250, this.land.hill, 18);
    this.zone = this.add.container(0, 0);
    this.talk = this.add.container(0, 0);
    this.client = this.img(-200, 250, 'v0', 0.92);
    this.add.rectangle(0, 326, W, 154, 0xc98d5e).setOrigin(0);
    this.add.graphics().lineStyle(5, 0x4b2e1e).lineBetween(0, 326, W, 326).lineStyle(3, 0xa56c40).lineBetween(0, 376, W, 376).lineBetween(0, 430, W, 430);
    this.zone = this.add.container(0, 0);
    this.header({ back: () => this.go('Farm'), icon: 'ic_market', ...(this.petit ? { syl: 'Le mar·ché' } : { text: 'Prépare la commande de tes clients.' }) });
    this.panel(l + 66, H - 40, 116, 62, '#ffffff');
    this.img(l + 32, H - 43, 'm2', 0.5);
    this.purse = this.txt(l + 78, H - 43, String(me().money), 28);
    void this.next();
  }

  private async next() {
    const p = me();
    this.zone.removeAll(true);
    this.talk.removeAll(true);
    if (stockTotal(p) === 0 || this.served >= MAX_CLIENTS) {
      this.confetti(view.W / 2, 220, 70);
      sfx.win();
      const text = this.served ? `Le marché est fini ! Tu as ${euros(p.money)}. ${pick(JOKES)}` : "Ton étal est vide. Rapporte des produits de la ferme !";
      this.instruct(text, false);
      await this.tell(text);
      this.go('Farm');
      return;
    }
    const kinds = (Object.keys(ITEMS) as Item[]).filter((k) => free(p, k) > 0);
    this.item = pick(kinds);
    this.s = sale(PRICE[p.level][this.item], free(p, this.item), (this.petit ? p.skills.compter : p.skills.monnaie).level);
    this.tries = 0;
    this.who = (this.who + 1) % VILLAGERS.length;
    const v = VILLAGERS[this.who], { l } = view;
    this.client.setTexture(v.key).setPosition(-160, 250);
    this.tweens.add({ targets: this.client, x: l + 100, duration: 500, ease: 'Back.out' });
    this.basket();
    await this.wait(420);
    const want = words(this.item, this.s.qty);
    const ask = `Bonjour, c'est ${v.name} ! Je voudrais ${want}, s'il te plaît.`;
    this.bubble(ask, true);
    this.instruct(`${ask} Mets-les dans le panier, puis touche le bouton vert.`, false);
    if (this.petit) void say(`${ask} Mets-les dans le panier !`);
  }

  /** Bulle du client : image + nombre pour les petits, phrase à lire pour les grands. */
  private bubble(text: string, order = false) {
    const { W, l } = view, w = Math.min(350, W * 0.44), x = l + 200 + w / 2;
    this.talk.removeAll(true);
    this.talk.add(this.panel(x, 165, w, 124, '#ffffff'));
    this.talk.add(this.add.triangle(x - w / 2 - 10, 195, 0, 10, 24, 0, 24, 22, 0xffffff).setStrokeStyle(3, 0x4b2e1e));
    if (this.petit && order) {
      this.talk.add([this.txt(x - 50, 150, String(this.s.qty), 72, '#e0452a'), this.fit(x + 48, 148, ITEMS[this.item].tex, 72)]);
      // Débuts en comptage : des points à pointer du doigt sous le nombre.
      if (me().skills.compter.level < 2) { const n = this.s.qty, g = this.add.graphics().fillStyle(0x3f9be8); for (let i = 0; i < n; i++) g.fillCircle(x + (i - (n - 1) / 2) * 24, 208, 7); this.talk.add(g); }
    } else {
      const t = this.txt(x, 160, text, 22, '#4b2e1e', w - 30);
      if (t.height > 104) t.setScale(104 / t.height);
      this.talk.add(t);
    }
    this.talk.setScale(1).setAlpha(0);
    this.tweens.add({ targets: this.talk, alpha: 1, duration: 200 });
  }

  // ---- 1. Le panier ----
  private basket() {
    const { W, r } = view, p = me();
    this.inBasket = [];
    const bx = W * 0.44, z = this.zone;
    const b = this.img(bx, 408, 'basket', 1.05).setInteractive();
    b.on('pointerup', () => this.takeOut());
    z.add(b);
    const step = Math.min(150, W * 0.17);
    // Trois étals au plus : le produit demandé et d'autres produits de la réserve.
    const all = Object.keys(ITEMS) as Item[], rest = all.filter((k) => k !== this.item && free(p, k) > 0);
    while (rest.length > 2) rest.splice(Math.floor(Math.random() * rest.length), 1);
    if (!rest.length) rest.push(this.item === 'egg' ? 'wheat' : 'egg');
    const shown = all.filter((k) => k === this.item || rest.includes(k));
    shown.forEach((k, i) => {
      const x = W - r - 86 - (shown.length - 1 - i) * step, c = this.btn(x, shown.length > 2 ? 280 : 268, step - 8, 106, { fill: '#e8b67c', quiet: true, tap: () => this.putIn(k, x) });
      c.add([this.fit(-24, -8, ITEMS[k].tex, 58), this.fit(20, -4, ITEMS[k].tex, 58)]);
      const t = this.txt(step / 2 - 24, 32, String(free(p, k)), 26, '#ffffff').setStroke('#4b2e1e', 6);
      c.add(t);
      this.shelves[k] = t;
      if (!free(p, k)) c.setAlpha(0.4);
      z.add(c);
    });
    z.add(this.btn(W - r - 78, 416, 130, 96, { fill: COLORS.green, icon: 'ic_check', tap: () => void this.checkBasket() }));
  }
  private putIn(k: Item, x: number) {
    if (this.busy || !free(me(), k)) return;
    if (k !== this.item) { sfx.oops(); void this.tell(`Oh, merci ! Je voudrais ${words(this.item, this.s.qty)}, s'il te plaît.`, VILLAGERS[this.who].key); return; }
    const n = this.inBasket.length;
    if (n >= Math.min(12, free(me(), k))) { sfx.oops(); return; }
    const o = this.fit(x, 260, ITEMS[k].tex, 46);
    this.zone.add(o);
    this.inBasket.push(o);
    this.shelves[k]?.setText(String(free(me(), k) - n - 1));
    this.tweens.add({ targets: o, x: view.W * 0.44 - 62 + (n % 6) * 25, y: 384 - Math.floor(n / 6) * 28, duration: 260, ease: 'Quad.out' });
    sfx.tick(n + 1);
    this.floatText(view.W * 0.44, 330, String(n + 1), 42);
    if (this.petit) void say(String(n + 1));
  }
  private takeOut() {
    if (this.busy) return;
    const o = this.inBasket.pop();
    if (!o) return;
    sfx.pop();
    this.shelves[this.item]?.setText(String(free(me(), this.item) - this.inBasket.length));
    this.tweens.add({ targets: o, y: 250, alpha: 0, duration: 200, onComplete: () => o.destroy() });
  }
  private async checkBasket() {
    if (this.busy) return;
    const n = this.inBasket.length, { qty, total } = this.s, p = me();
    if (n !== qty) {
      sfx.oops();
      if (n === 0) { void this.tell(`Touche les ${ITEMS[this.item].many} pour les mettre dans le panier.`); return; }
      this.tries++;
      if (this.petit) record(p.skills.compter, false);
      if (this.tries < 2) { void this.tell(n < qty ? `Il y en a ${n}. J'en voudrais ${qty} : encore un peu !` : `Il y en a ${n}, c'est trop ! Touche le panier pour en enlever.`, VILLAGERS[this.who].key); return; }
      await this.tell('Regarde, on compte ensemble !');
      while (this.inBasket.length !== qty) { if (this.inBasket.length < qty) this.putIn(this.item, view.W * 0.8); else this.takeOut(); await this.wait(700); }
      void this.tell(`Voilà ${qty} ! Touche le bouton vert.`);
      return;
    }
    this.busy = true;
    if (this.petit && !this.tries) record(p.skills.compter, true);
    sfx.ok();
    this.hop(this.client, 14);
    this.tries = 0;
    if (this.petit) { await this.paid(total); return; }
    await this.wait(500);
    if (p.skills.monnaie.level >= 1) this.askTotal(); else this.giveChange();
  }

  // ---- 2. Le prix (grands) ----
  private askTotal() {
    const { qty, price, total } = this.s, z = this.zone, { W } = view;
    z.removeAll(true);
    this.busy = false;
    this.bubble(`${words(this.item, qty)} à ${price} € chacun. Combien je te dois ?`);
    this.instruct(`${words(this.item, qty)}, à ${euros(price)} chacun. Combien ça fait ?`);
    let miss = 0;
    const opts: Btn[] = [];
    const list = choicesFor(total, [total + price, total - price, qty + price], Math.random);
    list.forEach((n, i) => {
      const b = this.btn(W / 2 + 60 + (i - 1) * 156, 412, 142, 94, { fill: COLORS.yellow, label: `${n} €`, size: 44, tap: () => {
        if (this.busy) return;
        if (n === total) { if (!miss) record(me().skills.multiplier, true); sfx.ok(); this.giveChange(); return; }
        sfx.oops();
        miss++;
        record(me().skills.multiplier, false);
        b.enabled = false; b.setAlpha(0.4);
        if (miss < 2) void this.tell(`Compte de ${price} en ${price}, ${qty} fois.`);
        else { void this.tell(`${Array.from({ length: qty }, (_, j) => (j + 1) * price).join(', ')}. Ça fait ${euros(total)} !`); this.pulse(opts[list.indexOf(total)]); }
      } });
      opts.push(b);
      z.add(b);
    });
  }

  // ---- 3. Rendre la monnaie (grands) ----
  private giveChange() {
    const { total, paid, change } = this.s, z = this.zone, { W, l, r } = view, sk = me().skills.monnaie;
    z.removeAll(true);
    this.busy = false;
    this.tries = 0;
    const text = `Ça coûte ${total} €. Voici ${paid} €. Tu me rends combien ?`;
    this.bubble(text);
    this.instruct(`Ça coûte ${euros(total)}. Je te donne ${paid} euros. Rends-moi la monnaie, s'il te plaît.`, false);
    const note = this.fit(l + 130, 250, `m${paid}`, 110);
    z.add(note);
    this.tweens.add({ targets: note, x: W < 860 ? W - r - 64 : W * 0.72, y: W < 860 ? 160 : 180, duration: 500, ease: 'Back.out' });
    // La soucoupe où l'on pose la monnaie.
    const px = W * 0.72;
    z.add(this.add.ellipse(px, 280, 250, 72, 0xffffff).setStrokeStyle(4, 0x4b2e1e));
    const sum = this.txt(px, 338, '0 €', 36, '#ffffff').setStroke('#4b2e1e', 8);
    z.add(sum);
    let given: { v: number; o: Img }[] = [];
    const refresh = () => sum.setText(`${given.reduce((a, g) => a + g.v, 0)} €`);
    const put = (v: number, x: number) => {
      if (given.length >= 14) { sfx.oops(); return; }
      const n = given.length, o = this.fit(x, 410, `m${v}`, v >= 5 ? 58 : 42).setInteractive();
      z.add(o);
      given.push({ v, o });
      o.on('pointerup', () => { if (this.busy) return; given = given.filter((g) => g.o !== o); o.destroy(); sfx.pop(); refresh(); });
      this.tweens.add({ targets: o, x: px - 90 + (n % 7) * 30, y: 268 + Math.floor(n / 7) * 24, duration: 240 });
      sfx.coin();
      refresh();
    };
    const x0 = l + 190, room = W - r - 150 - x0, step = room / 4;
    [1, 2, 5, 10].forEach((v, i) => { const x = x0 + step * (i + 0.5); z.add(this.btn(x, 418, Math.min(120, step - 6), 92, { fill: '#ffe9b8', icon: `m${v}`, iconSize: Math.min(v >= 5 ? 88 : 62, step - 24), quiet: true, tap: () => { if (!this.busy) put(v, x); } })); });
    z.add(this.btn(W - r - 72, 418, 120, 96, { fill: COLORS.green, icon: 'ic_check', tap: async () => {
      if (this.busy) return;
      const got = given.reduce((a, g) => a + g.v, 0);
      if (got === change) {
        this.busy = true;
        if (!this.tries) record(sk, true);
        await this.paid(total);
        return;
      }
      sfx.oops();
      this.tries++;
      record(sk, false);
      if (this.tries < 2) { void this.tell(`Pars de ${total}, et avance jusqu'à ${paid}. ${got < change ? 'Il manque des sous.' : "C'est un peu trop !"}`, VILLAGERS[this.who].key); return; }
      this.busy = true;
      given.forEach((g) => g.o.destroy());
      given = [];
      refresh();
      await this.tell(`Regarde : je pars de ${total}...`);
      let at = total;
      for (const v of [10, 5, 2, 1]) while (paid - at >= v) { at += v; put(v, x0); void say(String(at)); await this.wait(900); }
      this.busy = false;
      void this.tell(`${total}, plus ${change}, ça fait ${paid}. On rend ${euros(change)}. Touche le bouton vert !`);
    } }));
  }

  // ---- 4. Merci ! ----
  private async paid(total: number) {
    const p = me(), { l } = view;
    p.stock[this.item] -= this.s.qty;
    p.money += total;
    this.served++;
    persist();
    const coins = Math.min(total, 10);
    for (let i = 0; i < coins; i++) {
      const o = this.img(this.client.x + 40, 260, total > 10 ? 'm2' : 'm1', 0.6).setDepth(50);
      this.tweens.add({ targets: o, x: l + 40, y: H - 43, delay: i * 90, duration: 420, ease: 'Quad.in', onComplete: () => { o.destroy(); sfx.coin(); } });
    }
    this.bubble('Merci beaucoup ! À bientôt !');
    this.time.delayedCall(coins * 90 + 400, () => { this.purse.setText(String(p.money)); this.floatText(l + 90, H - 90, `+${total} €`, 34); });
    this.confetti(this.client.x, 180, 24);
    await Promise.all([this.speak(`Voilà ${euros(total)}. Merci beaucoup !`), this.wait(coins * 90 + 700)]);
    this.tweens.add({ targets: this.client, x: -180, duration: 400 });
    await this.wait(420);
    this.busy = false;
    void this.next();
  }
}
