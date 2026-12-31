/** La boutique « La Brouette Magique » : économiser, choisir, acheter. */
import { Base, COLORS, type Btn } from '../ui/base';
import { view } from '../core/view';
import { me, persist } from '../core/save';
import { herd } from '../core/state';
import { euros, SHOP, type ShopItem } from '../core/content';
import { sfx } from '../core/sfx';

export class Shop extends Base {
  private chosen: string | null = null;
  private page = 0;
  constructor() { super('Shop'); }

  create(d: { chosen?: string; page?: number } = {}) {
    this.setup('#b592ec');
    const p = me(), { W, l, r } = view;
    this.chosen = d.chosen ?? null;
    this.page = d.page ?? 0;
    p.shopSeen = p.money;
    this.sky(0xcdb4f5, 0xf0e4ff);
    this.header({ back: () => this.go('Farm'), icon: 'ic_shop', room: 128, ...(this.petit ? { syl: 'La bou·tique' } : { text: 'La Brouette Magique' }) });
    this.panel(W - r - 170, 48, 112, 62, '#ffffff');
    this.img(W - r - 202, 45, 'm2', 0.5);
    this.txt(W - r - 154, 45, String(p.money), 28);
    // Deux pages : la ferme, puis les nouveaux animaux.
    const turn = this.btn(W - r - 54, 288, 92, 180, { fill: COLORS.yellow, icon: this.page ? 'ic_back' : 'ic_cow', iconSize: 64, tap: () => { this.page = 1 - this.page; this.chosen = null; this.redraw(); } });
    if (!this.page) turn.add(this.fit(0, 58, 'ic_arrow', 36));
    const cw = (W - l - r - 116) / 4, ch = 190;
    SHOP.slice(this.page * 8, this.page * 8 + 8).forEach((it, i) => this.card(it, l + 10 + cw * ((i % 4) + 0.5), 192 + Math.floor(i / 4) * (ch + 3), cw - 10, ch - 8));
    if (!this.chosen) this.instruct(`Tu as ${euros(p.money)}. Touche un objet pour connaître son prix.`);
  }

  private card(it: ShopItem, x: number, y: number, w: number, h: number) {
    const p = me(), own = p.owned.includes(it.id), can = p.money >= it.price, sel = this.chosen === it.id;
    const b: Btn = this.btn(x, y, w, h, { fill: own ? '#d8f5c4' : sel ? '#ffe08a' : '#ffffff', quiet: true, tap: () => this.touch(it) });
    const pic = this.fit(0, this.petit ? -26 : -38, it.tex, Math.min(98, w - 30));
    b.add(pic);
    if (!this.petit && !(sel && can && !own)) {
      const t = this.txt(0, 20, it.name, 18, '#4b2e1e', w - 12);
      // Nom sur deux lignes (cartes étroites de l'iPad) : l'image se serre, le texte reste lisible.
      if (t.height > 26) { t.setY(11).setScale(Math.min(1, 42 / t.height)); pic.setScale(pic.scale * 0.76).setY(-52); }
      b.add(t);
    }
    if (own) { b.add(this.fit(0, h / 2 - 34, it.paint && p.paint === it.paint ? 'ic_star' : 'ic_check', 44)); return; }
    if (sel && can) {
      const buy = this.panel(0, h / 2 - 40, w - 20, 60, COLORS.green, 5);
      b.add([buy, this.fit(-26, h / 2 - 42, 'ic_check', 38), this.txt(22, h / 2 - 42, `${it.price} €`, 26, '#ffffff')]);
      this.pulse(pic, 1.08);
      return;
    }
    b.add(this.txt(0, h / 2 - 46, `${it.price} €`, 30, can ? '#2f8a2a' : '#8f5b2e'));
    // Tirelire : on voit ce qu'il reste à économiser.
    const g = this.add.graphics(), bw = w - 36, part = Math.min(1, p.money / it.price);
    g.fillStyle(0xe5d5b0).fillRoundedRect(-bw / 2, h / 2 - 26, bw, 10, 5);
    if (part > 0) g.fillStyle(can ? 0x58b947 : 0xffc93c).fillRoundedRect(-bw / 2, h / 2 - 26, Math.max(10, bw * part), 10, 5);
    b.add(g);
  }

  private touch(it: ShopItem) {
    const p = me();
    if (p.owned.includes(it.id)) {
      sfx.pop();
      if (!it.paint) { void this.tell(it.thanks); return; }
      p.paint = p.paint === it.paint ? 'coral' : it.paint;
      persist();
      this.redraw();
      void this.tell(p.paint === 'coral' ? 'Patapouf reprend sa couleur orange !' : it.thanks);
      return;
    }
    if (p.money < it.price) {
      sfx.pop();
      const miss = it.price - p.money;
      void this.tell(`${it.name} : ${it.price} euros. Tu as ${euros(p.money)}. Il manque ${euros(miss)}. Continue d'économiser !`);
      return;
    }
    if (this.chosen !== it.id) {
      this.chosen = it.id;
      sfx.pop();
      this.redraw();
      const text = `${it.name} : ${it.price} euros. Après, il te restera ${euros(p.money - it.price, 100)}. Touche encore pour acheter, ou garde tes sous.`;
      this.instruct(text, false);
      void this.tell(text);
      return;
    }
    p.money -= it.price;
    p.owned.push(it.id);
    if (it.paint) p.paint = it.paint;
    if (it.animal) herd(p, it.animal.kind).push({ id: it.animal.id, need: 'brosse', n: 3, readyAt: 0 });
    persist();
    this.chosen = null;
    this.redraw();
    sfx.coin();
    this.award('tirelire');
    if (it.id === 'mare') this.award('canard');
    if (it.id === 'chien') this.award('chien');
    void this.cheer(it.thanks);
  }
  private redraw() {
    this.children.removeAll(true);
    this.tweens.killAll();
    this.create({ chosen: this.chosen ?? undefined, page: this.page });
    this.cameras.main.resetFX();
  }
}
