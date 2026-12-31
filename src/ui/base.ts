/** Base commune à tous les écrans : boutons géants, voix, confettis, bulles. */
import Phaser from 'phaser';
import { density, tex } from '../art/textures';
import { INK } from '../art/pen';
import { H, view } from '../core/view';
import { say } from '../core/voice';
import { sfx } from '../core/sfx';
import { hasProfile, me, persist } from '../core/save';
import { BRAVOS, JOKES, pick } from '../core/content';
import { LAND } from '../art/nature';
import { earn, sticker } from '../core/book';

export type Img = Phaser.GameObjects.Image;
export type Box = Phaser.GameObjects.Container;
export type Txt = Phaser.GameObjects.Text;
export const COLORS = { coral: '#ff6b4a', green: '#58b947', blue: '#3f9be8', yellow: '#ffc93c', cream: '#fff6e0', violet: '#9b6bdf' };

export interface Btn extends Box { bg: Img; icon?: Img; label?: Txt; enabled: boolean }
/** Où aller une fois la réussite fêtée. */
export interface Won { won?: [string, object] }
interface BtnOpts { fill?: string; icon?: string; iconSize?: number; label?: string; size?: number; tap: () => void; quiet?: boolean }

export abstract class Base extends Phaser.Scene {
  protected leaving = false;
  /** Les bulles se posent sur le bandeau du haut, pour ne jamais cacher les boutons. */
  protected toastTop = true;
  private token = 0;
  private instruction = '';

  /** Couleurs du paysage selon la saison. */
  get land() { return LAND[hasProfile() ? me().season : 0]; }
  get petit() { return hasProfile() && me().level === 'petit'; }

  protected setup(bg: string) {
    this.leaving = false;
    this.token++;
    this.instruction = '';
    this.input.enabled = true;
    const cam = this.cameras.main;
    cam.setOrigin(0, 0).setZoom(view.R).setBackgroundColor(bg);
    cam.fadeIn(180, 255, 246, 224);
    this.events.once('shutdown', () => { this.token++; this.tweens.killAll(); });
  }

  go(key: string, data: object = {}) {
    if (this.leaving) return;
    this.leaving = true;
    this.input.enabled = false;
    if (hasProfile()) persist();
    this.cameras.main.fadeOut(160, 255, 246, 224);
    this.time.delayedCall(180, () => { this.scene.stop('Hud'); this.scene.start(key, data); });
  }

  /** Une réussite déjà comptée : si l'écran change de forme pendant les félicitations, on passe à la suite sans la recompter. */
  protected won(d: Won, key: string, data: object = {}) { d.won = [key, data]; }
  protected onward(d: Won) { if (!d.won) return false; this.go(...d.won); return true; }

  // ---- Dessin ----
  img(x: number, y: number, key: string, size = 1): Img {
    return this.add.image(x, y, key).setScale(size / density[key]);
  }
  /** Image ajustée pour tenir dans un carré. */
  fit(x: number, y: number, key: string, max: number): Img {
    const im = this.add.image(x, y, key);
    return im.setScale(max / Math.max(im.width, im.height));
  }
  txt(x: number, y: number, s: string, size = 26, color = INK, width = 0): Txt {
    // Espace insécable : jamais de « ! » ou de « € » seul en début de ligne.
    const t = this.add.text(x, y, s.replace(/ ([!?:;€»])/g, '\u00a0$1'), {
      fontFamily: 'Fredoka, sans-serif', fontStyle: '600', fontSize: `${size}px`, color, align: 'center',
      ...(width ? { wordWrap: { width } } : {}),
    });
    return t.setResolution(view.R).setOrigin(0.5);
  }
  /** Mot découpé en syllabes de deux couleurs : « La·bou·rer ». */
  syllables(x: number, y: number, s: string, size = 34): Box {
    const box = this.add.container(x, y);
    let w = 0, n = 0;
    const parts = s.split(/(·| )/).filter((p) => p !== '·').map((p) => {
      const t = this.txt(0, 0, p, size, n % 2 ? '#e0452a' : '#2873b8').setOrigin(0, 0.5);
      if (p !== ' ') n++;
      t.x = w;
      w += p === ' ' ? size * 0.28 : t.width;
      return t;
    });
    parts.forEach((t) => { t.x -= w / 2; });
    return box.add(parts);
  }
  /** Carte arrondie avec une petite épaisseur en bas, comme un jouet. */
  panel(x: number, y: number, w: number, h: number, fill = COLORS.cream, lip = 7): Img {
    w = Math.round(w); h = Math.round(h);
    const key = tex(this, `pn_${w}_${h}_${fill}_${lip}`, w + 6, h + 6, (k) => {
      k.rr(3, 3, w, h, 22, INK, INK, 5);
      k.rr(3, 3, w, h - lip, 22, fill, INK, 4);
      k.rr(14, 9, w - 22, 7, 4, 'rgba(255,255,255,.5)', null);
    });
    return this.img(x, y, key);
  }
  sky(top: number, bottom: number, y1 = H) {
    this.add.graphics().fillGradientStyle(top, top, bottom, bottom, 1).fillRect(0, 0, view.W, y1);
  }
  hills(y: number, color: number, amp = 26, phase = 0) {
    const g = this.add.graphics().fillStyle(color).beginPath().moveTo(0, H);
    for (let x = 0; x <= view.W + 20; x += 20) g.lineTo(x, y + Math.sin(x / 130 + phase) * amp);
    g.lineTo(view.W + 20, H).closePath().fillPath();
  }

  // ---- Boutons ----
  btn(x: number, y: number, w: number, h: number, o: BtnOpts): Btn {
    const b = this.add.container(x, y) as Btn;
    b.enabled = true;
    b.bg = this.panel(0, 0, w, h, o.fill ?? COLORS.yellow);
    b.add(b.bg);
    const both = o.icon && o.label;
    if (o.icon) { b.icon = this.fit(both ? -w / 2 + h * 0.5 : 0, -3, o.icon, o.iconSize ?? Math.min(w, h) * 0.62); b.add(b.icon); }
    if (o.label) {
      b.label = this.txt(both ? h * 0.32 : 0, -4, o.label, o.size ?? 30);
      const room = both ? w - h * 0.95 : w - 16;
      if (b.label.width > room) b.label.setScale(room / b.label.width);
      // Un texte long se décale pour ne pas mordre sur l'image.
      if (both) b.label.x = Math.min(w / 2 - 10 - b.label.displayWidth / 2, Math.max(b.label.x, b.icon!.x + b.icon!.displayWidth / 2 + 6 + b.label.displayWidth / 2));
      b.add(b.label);
    }
    b.setSize(w + 6, h + 6).setInteractive();
    b.on('pointerdown', (p: Phaser.Input.Pointer) => {
      this.tweens.add({ targets: b, scale: 0.92, duration: 60 });
      this.input.once('pointerup', (q: Phaser.Input.Pointer) => {
        this.tweens.add({ targets: b, scale: 1, duration: 220, ease: 'Back.out' });
        // Tolérant : un doigt d'enfant glisse souvent un peu avant de se lever.
        const slip = Math.hypot(q.x - p.downX, q.y - p.downY) / view.R;
        if (slip > 70 || !b.enabled || this.leaving) return;
        if (!o.quiet) sfx.pop();
        o.tap();
      });
    });
    return b;
  }
  /** Objet qu'on retire en le touchant, une fois posé (après `ms`) : en tapotant vite, on ne le reprend pas en plein vol. */
  grab<T extends Phaser.GameObjects.GameObject>(o: T, ms: number, tap: () => void): T {
    let held = false;
    this.time.delayedCall(ms, () => { if (o.active) o.setInteractive(); });
    o.on('pointerdown', () => { held = true; }).on('pointerout', () => { held = false; }).on('pointerup', () => { if (held) tap(); held = false; });
    return o;
  }
  /** Haut-parleur : toujours en haut à droite, réécoute la consigne. */
  speaker(x: number, y: number, size = 82): Btn {
    return this.btn(x, y, size, size, { fill: COLORS.blue, icon: 'ic_speaker', quiet: true, tap: () => this.repeat() });
  }
  repeat() { void say(this.instruction || 'Touche ce que tu veux !'); }
  /** Définit la consigne de l'écran et la lit (toujours chez les petits). */
  instruct(text: string, aloud = this.petit) {
    this.instruction = text;
    if (aloud) void say(text);
  }
  /** Bandeau du haut : retour, consigne, haut-parleur. */
  /** `room` : place gardée à droite du bandeau, par exemple pour le porte-monnaie. */
  header(o: { back?: () => void; syl?: string; text?: string; icon?: string; room?: number }): Box {
    const { W, l, r } = view;
    if (o.back) this.btn(l + 54, 50, 88, 88, { fill: COLORS.coral, icon: 'ic_back', tap: o.back });
    this.speaker(W - r - 52, 50, 88);
    const x0 = l + 106, x1 = W - r - 104 - (o.room ?? 0);
    const box = this.add.container((x0 + x1) / 2, 48);
    this.setBanner(box, x1 - x0, o);
    return box;
  }
  setBanner(box: Box, w: number, o: { syl?: string; text?: string; icon?: string }) {
    box.removeAll(true);
    box.add(this.panel(0, 0, w, 78));
    const shift = o.icon ? 34 : 0;
    if (o.icon) box.add(this.fit(-w / 2 + 44, -4, o.icon, 58));
    if (o.syl) { const s = this.syllables(shift, -4, o.syl); const sw = s.getBounds().width / (box.parentContainer ? 1 : 1); if (sw > w - 100) s.setScale((w - 100) / sw); box.add(s); }
    if (o.text) {
      const t = this.txt(shift, -4, o.text, 23, INK, w - 40 - shift * 2);
      if (t.height > 66) t.setScale(66 / t.height);
      box.add(t);
    }
  }

  // ---- Ambiance ----
  pulse(o: Phaser.GameObjects.GameObject & { scale: number }, k = 1.12) {
    return this.tweens.add({ targets: o, scale: o.scale * k, duration: 380, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }
  hop(o: Phaser.GameObjects.GameObject & { y: number }, h = 22) {
    this.tweens.add({ targets: o, y: o.y - h, duration: 150, yoyo: true, repeat: 1, ease: 'Quad.out' });
  }
  confetti(x: number, y: number, n = 40) {
    const em = this.add.particles(x, y, 'confetti', {
      speed: { min: 120, max: 420 }, angle: { min: 200, max: 340 }, gravityY: 620, lifespan: 1500, emitting: false,
      scale: { start: 1 / density.confetti, end: 0.3 / density.confetti }, rotate: { start: 0, end: 540 },
      tint: [0xff6b4a, 0xffc93c, 0x58b947, 0x3f9be8, 0x9b6bdf, 0xff7fc0],
    }).setDepth(9000);
    em.explode(n);
    this.time.delayedCall(1700, () => em.destroy());
  }
  floatText(x: number, y: number, s: string, size = 34, color = '#ffffff') {
    const t = this.txt(x, y, s, size, color).setStroke(INK, 7).setDepth(9001);
    this.tweens.add({ targets: t, y: y - 46, alpha: { from: 1, to: 0 }, duration: 1100, ease: 'Quad.in', onComplete: () => t.destroy() });
  }
  /** Bulle de dialogue au-dessus de tout, qui disparaît seule. */
  toast(text: string, who = 'mouse') {
    this.children.getByName('toast')?.destroy();
    const { W, l, r } = view, top = this.toastTop, wide = W - l - r > 850, w = top ? W - l - r - 210 : wide ? Math.min(W - l - r - 390, 560) : W - 190;
    const box = this.add.container(top ? (W + l - r) / 2 : wide ? (l + 272 + W - r - 110) / 2 : W / 2 - 20, 400).setDepth(9500).setName('toast');
    const t = this.txt(38, -4, text, 23, INK, w - 130);
    const h = Math.max(82, t.height + 30);
    box.add([this.panel(0, 0, w, h, '#ffffff'), t, this.fit(-w / 2 + (top ? 44 : 32), top ? -4 : -14, who, top ? 76 : 104)]);
    box.y = top ? h / 2 + 7 : H - h / 2 - 12;
    box.setScale(0.6);
    this.tweens.add({ targets: box, scale: 1, duration: 260, ease: 'Back.out' });
    this.time.delayedCall(1800 + text.length * 60, () => { if (box.active) this.tweens.add({ targets: box, alpha: 0, duration: 300, onComplete: () => box.destroy() }); });
  }
  /** La souris Biscotte parle : bulle + voix. */
  tell(text: string, who = 'mouse') { this.toast(text, who); return this.speak(text); }
  /** Nouvel autocollant pour le carnet : une petite carte apparaît, sans rien interrompre. */
  award(id: string) {
    if (!earn(me(), id)) return false;
    persist();
    const { W, r } = view, s = sticker(id), box = this.add.container(W - r - (this.toastTop ? 92 : 192), 236).setDepth(9400);
    box.add([this.panel(0, 0, 150, 160, '#fffaf0'), this.fit(0, -10, s.tex, 96), this.fit(-56, -62, 'ic_star', 44), this.fit(54, 58, 'ic_book', 50)]);
    this.tweens.add({ targets: box, scale: { from: 0, to: 1 }, angle: { from: -25, to: 4 }, duration: 380, ease: 'Back.out' });
    this.tweens.add({ targets: box, scale: 0, y: 430, delay: 2300, duration: 350, onComplete: () => box.destroy() });
    return true;
  }
  /** Félicitations, parfois avec une blague. */
  cheer(extra = '', joke = false) {
    sfx.win();
    this.confetti(view.W / 2, 210, 60);
    // Un niveau de plus dans une compétence : on le dit, c'est une vraie fierté.
    const up = Object.values(me().skills).filter((s) => s.up);
    up.forEach((s) => { s.up = false; });
    if (up.length) { extra += ' Cinq réussites de suite ! La prochaine fois, je te donne un défi plus grand.'; joke = false; }
    const said = this.tell([pick(BRAVOS), extra, joke ? pick(JOKES) : ''].filter(Boolean).join(' '));
    // Toucher l'écran passe à la suite, sans attendre la fin de la blague.
    const skip = this.wait(1800).then(() => new Promise<void>((r) => { this.input.once('pointerdown', () => r()); void said.then(r); }));
    return Promise.race([Promise.all([said, this.wait(1800)]), skip]);
  }

  // ---- Attentes (annulées d'office si on change d'écran) ----
  wait(ms: number) { return new Promise<void>((r) => { this.time.delayedCall(ms, r); }); }
  speak(text: string) {
    const tok = this.token;
    return new Promise<void>((r) => { void say(text).then(() => { if (tok === this.token) r(); }); });
  }
}
