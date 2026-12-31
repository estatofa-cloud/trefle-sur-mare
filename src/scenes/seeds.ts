/** Que semer ? Du blé pour le pain, ou le légume de la saison pour le marché. */
import { Base } from '../ui/base';
import { view } from '../core/view';
import { me, persist } from '../core/save';
import { needsWheat, PRICE, VEG, type Crop } from '../core/state';
import { Crop1, CROPS, ITEMS, SEASONS, VILLAGERS } from '../core/content';

export class Seeds extends Base {
  constructor() { super('Seeds'); }
  create() {
    this.setup('#e9b676');
    const p = me(), { W, l, r } = view, cx = (W + l - r) / 2, w = Math.min(340, (W - l - r - 50) / 2), veg = VEG[p.season], need = needsWheat(p);
    this.add.rectangle(0, 0, W, 480, this.land.hill).setOrigin(0);
    this.sky(...this.land.sky, 220);
    this.hills(200, this.land.hill, 16);
    this.header({ back: () => this.go('Farm'), icon: 'ic_sow', ...(this.petit ? { syl: 'Que se·mer ?' } : { text: `${SEASONS[p.season].now} : que veux-tu semer ?` }) });
    (['wheat', veg] as Crop[]).forEach((c, i) => {
      const it = ITEMS[c], b = this.btn(cx + (i ? 1 : -1) * (w / 2 + 12), 284, w, 350, { fill: i ? '#eefbe2' : '#fff6d6', tap: () => { p.field.crop = c; persist(); this.go(this.petit ? 'Load' : 'Choice', { use: 'sow' }); } });
      const pic = this.fit(0, -62, it.tex, 150);
      b.add([pic, this.fit(w / 2 - 40, -134, i ? `ic_season${p.season}` : 'bread', 54)]);
      if (this.petit) { const s = this.syllables(0, 60, CROPS[c].syl, 34), sw = s.getBounds().width; if (sw > w - 24) s.setScale((w - 24) / sw); b.add(s); } else b.add([this.txt(0, 48, Crop1(c), 30), this.txt(0, 84, CROPS[c].use, 19, '#8f5b2e', w - 24)]);
      // Un villageois attend du blé : on le voit, mais on choisit librement.
      if (!i && need) { b.add([this.fit(-34, 132, VILLAGERS[p.orders[p.active].who].key, 74), this.fit(34, 132, 'ic_star', 46)]); this.pulse(pic, 1.06); }
      else b.add([this.fit(-24, 132, 'm2', 40), this.txt(26, 131, `${PRICE[p.level][c]} €`, 28)]);
    });
    const wait = need ? ` ${VILLAGERS[p.orders[p.active].who].name} a besoin de blé pour sa commande.` : '';
    this.instruct(`Que veux-tu semer ? Le blé, pour faire du pain, ou ${CROPS[veg].le}, à vendre au marché ?${wait}`);
    if (need && !this.petit) this.toast(wait.trim());
  }
}
