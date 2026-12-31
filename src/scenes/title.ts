/** Accueil, choix du profil, création d'un profil. */
import { Base, COLORS, type Btn, type Txt } from '../ui/base';
import { H, view } from '../core/view';
import { save, select, persist, me } from '../core/save';
import { dayOf, newProfile, timeLeft, type Level } from '../core/state';
import { KIDS } from '../art/people';
import { say, voiceConfig } from '../core/voice';
import { sfx } from '../core/sfx';

let started = false;

function backdrop(s: Base) {
  s.sky(0x6fd3f2, 0xd9f6ff);
  const { W } = view;
  s.add.circle(W - 120, 90, 46, 0xffd44d).setStrokeStyle(5, 0x4b2e1e);
  for (const [x, y, k] of [[140, 90, 1], [W * 0.55, 60, 0.8], [W * 0.8, 170, 0.7]]) {
    const c = s.add.container(x, y, [s.add.circle(-26, 6, 20, 0xffffff), s.add.circle(0, -4, 28, 0xffffff), s.add.circle(28, 6, 20, 0xffffff)]).setScale(k).setAlpha(0.9);
    s.tweens.add({ targets: c, x: x + 40, duration: 9000, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }
  s.hills(300, 0x9be07a, 24);
  s.hills(350, 0x7ac943, 20, 2);
}

export class Title extends Base {
  constructor() { super('Title'); }
  create() {
    this.setup('#7ac943');
    backdrop(this);
    if (started) this.profiles(); else this.home();
  }

  private home() {
    const { W } = view;
    this.img(W * 0.17, 318, 'henhouse', 0.8);
    this.img(W * 0.86, 322, 'mill', 0.85);
    const sails = this.img(W * 0.86, 262, 'sails', 0.85);
    this.tweens.add({ targets: sails, angle: 360, duration: 9000, repeat: -1 });
    const t = this.txt(W / 2, 82, 'Les Copains de', 40, '#ffffff').setStroke('#4b2e1e', 10);
    const u = this.txt(W / 2, 146, 'Trèfle-sur-Mare', 66, '#ffd44d').setStroke('#4b2e1e', 14);
    this.tweens.add({ targets: [t, u], y: '-=6', duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    const tr = this.add.container(-120, 420, [this.img(0, 0, 'tractor_coral'), this.img(-33, -10, 'kid1', 0.5)]);
    this.tweens.add({ targets: tr, x: W + 150, duration: 9000, repeat: -1 });
    const go = this.btn(W / 2, 290, 170, 130, {
      fill: COLORS.coral, icon: 'ic_play', iconSize: 88,
      tap: () => {
        started = true;
        // Premier toucher : c'est lui qui autorise le son et la voix sur téléphone.
        void say('Bienvenue à Trèfle-sur-Mare !');
        this.scene.restart();
      },
    });
    this.pulse(go, 1.07);
  }

  private profiles() {
    const { W } = view;
    this.speaker(W - view.r - 52, 50, 88);
    this.btn(view.l + 54, 50, 88, 88, { fill: '#ffffff', icon: 'ic_lock', tap: () => { void say('Ce coin est réservé aux parents.'); this.go('Parents'); } });
    this.txt(W / 2, 52, 'Qui joue ?', 46, '#ffffff').setStroke('#4b2e1e', 10);
    save.profiles.forEach((p, i) => {
      const x = W / 2 + (i ? 1 : -1) * Math.min(165, W * 0.23), y = 265, cw = Math.min(290, W * 0.42);
      if (!p) {
        const b = this.btn(x, y, cw, 300, { fill: '#ffffff', tap: () => this.go('Edit', { slot: i }) });
        b.add([this.fit(0, -30, 'ic_plus', 100), this.txt(0, 84, 'Nouvelle ferme', 28)]);
        this.pulse(b.list[1] as Phaser.GameObjects.Image, 1.1);
        return;
      }
      const b = this.btn(x, y, cw, 300, {
        fill: p.level === 'petit' ? '#ffe08a' : '#bfe6ff',
        tap: () => { select(i); voiceConfig.rate = me().level === 'petit' ? 0.88 : 1; if (timeLeft(me(), dayOf(new Date())) <= 0) { this.go('Night'); return; } void say('Bonjour !'); this.go('Farm'); },
      });
      const name = this.txt(0, 50, p.name, 38);
      if (name.width > cw - 24) name.setScale((cw - 24) / name.width);
      b.add([this.img(0, -56, `kid${p.avatar}`, 1.25), name, this.txt(0, 90, p.level === 'petit' ? 'Petit fermier' : 'Grand fermier', 21, '#8f5b2e'), this.img(-36, 122, 'm2', 0.5), this.txt(20, 121, `${p.money} €`, 26)]);
      this.btn(x + cw / 2 - 26, y - 136, 88, 84, { fill: '#ffffff', icon: 'ic_pencil', tap: () => this.go('Edit', { slot: i }) });
    });
    this.instruct(save.profiles.some(Boolean) ? 'Qui joue ? Touche ton visage !' : 'Bienvenue à Trèfle-sur-Mare ! Touche le plus pour créer ta ferme.', true);
  }
}

const KEYS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÉÈËÏÇ-'.split('');

interface EditData { slot: number; step?: number; name?: string; avatar?: number; level?: Level }
export class Edit extends Base {
  private d!: EditData;
  constructor() { super('Edit'); }
  create(d: EditData) {
    const old = save.profiles[d.slot];
    d.step ??= 0; d.name ??= old?.name ?? ''; d.avatar ??= old?.avatar ?? d.slot; d.level ??= old?.level;
    this.d = d;
    this.setup('#7ac943');
    backdrop(this);
    const back = () => { if (d.step === 0) this.go('Title'); else { d.step!--; this.scene.restart(d); } };
    if (d.step === 0) this.nameStep(back); else if (d.step === 1) this.avatarStep(back); else this.levelStep(back);
  }
  private next() { this.d.step!++; this.scene.restart(this.d); }

  private nameStep(back: () => void) {
    const { W, l, r } = view, d = this.d;
    this.header({ back, text: 'Écris ton prénom' });
    this.panel(W / 2 - 50, 136, Math.min(420, W - 260), 74, '#ffffff');
    const shown: Txt = this.txt(W / 2 - 50, 134, '', 44);
    let ok: Btn;
    const refresh = () => {
      shown.setText(d.name || '_ _ _');
      ok.enabled = d.name!.length > 0;
      ok.setAlpha(ok.enabled ? 1 : 0.4);
    };
    ok = this.btn(W / 2 + Math.min(420, W - 260) / 2 + 10, 136, 100, 84, { fill: COLORS.green, icon: 'ic_check', tap: () => this.next() });
    const cols = 11, kw = (W - l - r - 8) / cols, kh = 92;
    const press = (c: string) => {
      if (c === '<') d.name = d.name!.slice(0, -1);
      else if (d.name!.length < 12) { d.name += d.name && !d.name.endsWith('-') ? c.toLowerCase() : c; }
      void say(c === '<' ? 'effacé' : c === '-' ? 'tiret' : c.toLowerCase());
      refresh();
    };
    [...KEYS, '<'].forEach((c, i) => {
      this.btn(l + 4 + kw * ((i % cols) + 0.5), 232 + kh * Math.floor(i / cols), kw - 6, kh - 6, {
        fill: c === '<' ? COLORS.coral : 'AEIOUYÉÈËÏ'.includes(c) ? '#ffe08a' : '#ffffff', size: 36,
        ...(c === '<' ? { icon: 'ic_erase' } : { label: c }), tap: () => press(c),
      });
    });
    refresh();
    this.instruct('Écris ton prénom avec les lettres, puis touche le bouton vert.', true);
  }

  private avatarStep(back: () => void) {
    const { W } = view, d = this.d;
    this.header({ back, text: 'Choisis ta tête' });
    const gap = Math.min(150, (W - 40) / 4);
    KIDS.forEach((_, i) => {
      this.btn(W / 2 + (i % 4 - 1.5) * gap, 185 + Math.floor(i / 4) * 164, gap - 12, 150, {
        fill: i === d.avatar ? COLORS.yellow : '#ffffff', icon: `kid${i}`, iconSize: 118,
        // Le niveau d'une ferme déjà créée se change dans l'espace parents.
        tap: () => { d.avatar = i; if (save.profiles[d.slot]) this.finish(d.level!); else this.next(); },
      });
    });
    this.instruct('Choisis ta tête !', true);
  }

  private levelStep(back: () => void) {
    const { W } = view, d = this.d;
    this.header({ back, text: 'Choisis ton niveau' });
    const cw = Math.min(330, W * 0.45);
    ([['petit', 'Petit fermier', '6 ans : tout est lu à voix haute', '#ffe08a', 0.85], ['grand', 'Grand fermier', '8 ans : un peu de lecture, plus de calculs', '#bfe6ff', 1.25]] as const).forEach(([lv, label, sub, fill, k], i) => {
      const b = this.btn(W / 2 + (i ? 1 : -1) * (cw / 2 + 10), 285, cw, 340, { fill, tap: () => this.finish(lv) });
      b.add([this.img(0, -65, 'tractor_coral', k * 1.1), this.img(-32 * k, -72, `kid${d.avatar}`, 0.5 * k), this.txt(0, 50, label, 34), this.txt(0, 108, sub, 22, '#8f5b2e', cw - 40)]);
      if (d.level === lv) b.add(this.fit(cw / 2 - 36, -135, 'ic_star', 50));
    });
    this.instruct('Petit fermier, ou grand fermier ? Demande à un adulte si tu hésites.', true);
  }

  private finish(level: Level) {
    const d = this.d, old = save.profiles[d.slot];
    if (old) Object.assign(old, { name: d.name, avatar: d.avatar, level });
    else save.profiles[d.slot] = newProfile(d.name!, d.avatar!, level);
    persist();
    sfx.win();
    this.confetti(view.W / 2, H / 2);
    this.wait(600).then(() => this.go('Title'));
  }
}
