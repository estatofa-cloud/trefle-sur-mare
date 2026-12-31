/** Le Carnet du fermier : quatre pages d'autocollants, et une vraie info derrière chacun. */
import { Base, COLORS, type Box } from '../ui/base';
import { H, view } from '../core/view';
import { me, persist } from '../core/save';
import { PAGES, STICKERS, type Sticker } from '../core/book';
import { sfx } from '../core/sfx';

export class Book extends Base {
  private page = 0;
  private fresh: string[] = [];
  private zoom?: Box;
  constructor() { super('Book'); }

  create(d: { page?: number; fresh?: string[] }) {
    const p = me(), { W, l, r } = view;
    this.setup('#ffe6b0');
    this.zoom = undefined;
    // Les nouveautés brillent pendant cette visite ; le carnet s'ouvre à leur page.
    d.fresh ??= [...p.fresh];
    this.fresh = d.fresh;
    d.page ??= Math.max(0, PAGES.findIndex((g) => g.list.some((s) => s.id === d.fresh![d.fresh!.length - 1])));
    this.page = d.page;
    p.fresh = [];
    persist();
    const g = PAGES[this.page], left = l + 8, w = W - l - r - 118, cw = w / 4, ch = 188;
    this.add.rectangle(0, 0, W, H, 0xffe6b0).setOrigin(0);
    this.header({ back: () => this.go('Farm'), icon: 'ic_book', ...(this.petit ? { syl: g.syl } : { text: `${g.title} : ${p.stickers.length} autocollant${p.stickers.length > 1 ? 's' : ''} sur ${STICKERS.length}` }) });
    g.list.forEach((s, i) => this.card(s, left + cw * ((i % 4) + 0.5), 192 + Math.floor(i / 4) * (ch + 3), cw - 8, ch - 6));
    // Onglets à droite, comme dans un vrai carnet.
    PAGES.forEach((q, i) => {
      const b = this.btn(W - r - 54, 142 + i * 95, i === this.page ? 104 : 90, 90, { fill: i === this.page ? '#ffffff' : ['#b6eb9a', '#ffd0a8', '#bfe6ff', '#ffe08a'][i], icon: q.icon, iconSize: 58, tap: () => { if (i !== this.page) this.go('Book', { page: i, fresh: this.fresh }); } });
      if (q.list.some((s) => this.fresh.includes(s.id)) && i !== this.page) b.add(this.fit(34, -32, 'ic_star', 34));
    });
    const n = g.list.filter((s) => p.stickers.includes(s.id)).length;
    this.instruct(`${g.title}. Tu as ${n} ${n > 1 ? 'autocollants' : 'autocollant'} sur cette page. Touche une image pour apprendre un secret !`);
  }

  private card(s: Sticker, x: number, y: number, w: number, h: number) {
    const own = me().stickers.includes(s.id), isNew = this.fresh.includes(s.id);
    const b = this.btn(x, y, w, h, { fill: own ? '#ffffff' : '#f0d9a8', quiet: true, tap: () => this.touch(s) });
    const pic = this.fit(0, this.petit ? -8 : -20, s.tex, Math.min(this.petit ? 118 : 98, w - 34));
    // Pas encore gagné : on devine la silhouette.
    if (!own) pic.setTintFill(0xd3b67c);
    b.add(pic);
    if (!this.petit) { const t = this.txt(0, h / 2 - 34, own ? s.title : '?', 21); if (t.width > w - 16) t.setScale((w - 16) / t.width); b.add(t); }
    if (isNew) { b.add(this.fit(w / 2 - 22, -h / 2 + 22, 'ic_star', 38)); this.pulse(pic, 1.1); }
  }

  private touch(s: Sticker) {
    if (this.zoom) return;
    if (!me().stickers.includes(s.id)) { sfx.pop(); void this.tell(`Pour gagner cet autocollant : ${s.how.charAt(0).toLowerCase()}${s.how.slice(1)}`); return; }
    sfx.ok();
    const { W, l, r } = view, cx = (W + l - r) / 2, w = Math.min(860, W - l - r - 40), text = this.petit ? s.petit : s.grand;
    const veil = this.add.rectangle(0, 0, W, H, 0x4b2e1e, 0.55).setOrigin(0).setInteractive(), box = this.add.container(cx, 268, []).setDepth(9000);
    veil.setDepth(8999);
    const pw = w * 0.34, tw = w - pw - 50;
    const t = this.txt(pw / 2 + 5, 6, text, this.petit ? 34 : 28, '#4b2e1e', tw);
    if (t.height > 210) t.setScale(210 / t.height);
    box.add([this.panel(0, 0, w, 350, '#fffaf0'), this.fit(-w / 2 + pw / 2 + 12, -6, s.tex, Math.min(230, pw - 24)), this.txt(pw / 2 + 5, -132, s.title, 36, '#e0452a'), t]);
    const close = () => { this.zoom = undefined; box.destroy(); veil.destroy(); sfx.pop(); };
    const ok = this.btn(w / 2 - 74, 128, 116, 92, { fill: COLORS.green, icon: 'ic_check', tap: close });
    box.add(ok);
    veil.on('pointerup', () => { if (this.zoom && this.time.now - born > 400) close(); });
    const born = this.time.now;
    this.zoom = box;
    this.tweens.add({ targets: box, scale: { from: 0.7, to: 1 }, duration: 240, ease: 'Back.out' });
    this.instruct(`${s.title}. ${text}`);
  }
}
