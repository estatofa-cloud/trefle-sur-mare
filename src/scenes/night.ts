/** Fin du temps de jeu : les animaux vont se coucher, tout en douceur. */
import { Base } from '../ui/base';
import { H, view } from '../core/view';
import { me } from '../core/save';
import { HENS } from '../core/content';
import { tex } from '../art/textures';
import { cow, pig, sheep } from '../art/animals';
import { hen } from '../art/people';
import { tractor } from '../art/things';
import type { Pen } from '../art/pen';
import { sfx } from '../core/sfx';

type Sleeper = { key: string; id?: string; w: number; h: number; draw: (k: Pen) => void };
const MOONLIGHT = 0xb9bdf0;

export class Night extends Base {
  constructor() { super('Night'); }

  create(d: { arrive?: boolean }) {
    const p = me(), { W, l, r } = view;
    this.setup('#1d2355');
    this.sky(0x1d2355, 0x565aa6, 330);
    for (let i = 0; i < 46; i++) {
      const s = this.add.circle((i * 197) % W, (i * 83) % 230, 1.5 + (i % 3), 0xfff6c9);
      this.tweens.add({ targets: s, alpha: 0.25, duration: 900 + (i % 7) * 260, yoyo: true, repeat: -1 });
    }
    this.add.circle(W * 0.72, 158, 44, 0xfff2b8).setStrokeStyle(4, 0xe8d48a);
    for (const [x, y, q] of [[-14, -10, 8], [12, 8, 11], [16, -18, 5]]) this.add.circle(W * 0.72 + x, 158 + y, q, 0xeddc9c);
    this.hills(236, 0x35507a, 22); this.hills(286, 0x2c5a55, 14, 2);
    this.img(W * 0.2, 208, 'barn', 1).setTint(MOONLIGHT);
    this.img(W * 0.47, 226, 'henhouse', 0.7).setTint(MOONLIGHT);

    const nap = (key: string, w: number, h: number, draw: (k: Pen) => void, id?: string): Sleeper => ({ key, id, w, h, draw: (k) => { k.asleep = true; draw(k); } });
    const back = [
      ...p.pens.cow.animals.map((a) => nap(`cow_${a.id}`, 202, 140, (k) => { k.c.translate(1, 4); k.c.scale(0.98, 0.98); cow(k, a.id); }, a.id)),
      ...p.pens.sheep.animals.map((a) => nap(`sheep_${a.id}`, 164, 140, (k) => sheep(k, a.id, false), a.id)),
      ...p.pens.pig.animals.map((a) => nap(`pig_${a.id}`, 180, 140, (k) => pig(k, a.id), a.id)),
    ];
    const front = [...p.hens.map((a) => nap(`hen_${a.id}`, 142, 140, (k) => hen(k, a.id), a.id)), nap(`tractor_${p.paint}`, 140, 112, (k) => tractor(k, p.paint))];
    const wide = W - l - r;
    [back, front].forEach((row, j) => row.forEach((s, i) => this.lay(s, l + (wide / row.length) * (i + 0.5), j ? 450 : 352, Math.min(j ? 0.72 : 0.86, wide / row.length / s.w), !!d.arrive, (row.length - i) * 220 + j * 400)));

    // Le village s'assombrit doucement ; les boutons restent bien visibles.
    const veil = this.add.rectangle(0, 0, W, H, 0x0c1033, d.arrive ? 0 : 0.18).setOrigin(0).setDepth(700);
    if (d.arrive) this.tweens.add({ targets: veil, fillAlpha: 0.18, duration: 9000 });
    this.btn(l + 52, 50, 88, 88, { fill: '#ffffff', icon: `kid${p.avatar}`, iconSize: 66, tap: () => this.go('Title') }).setDepth(800);
    this.speaker(W - r - 52, 50, 88).setDepth(800);
    d.arrive ? void this.evening() : this.whisper();
    d.arrive = false; // tourner l'appareil ne rejoue pas le coucher
  }

  private lay(s: Sleeper, x: number, y: number, k: number, walk: boolean, delay: number) {
    const o = this.img(walk ? x - view.W : x, y, tex(this, `zz_${s.key}`, s.w, s.h, s.draw), k).setOrigin(0.5, 0.92).setTint(MOONLIGHT).setDepth(y);
    const sleep = () => {
      this.tweens.add({ targets: o, scaleY: o.scaleY * 0.95, duration: 1500 + (x % 5) * 90, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      const z = this.txt(x + s.w * k * 0.36, y - s.h * k * 0.8, 'z', 26, '#ffffff').setDepth(650).setAlpha(0);
      this.tweens.add({ targets: z, y: '-=30', alpha: { from: 0.95, to: 0 }, duration: 2300, delay: (x * 7) % 1900, repeat: -1 });
    };
    if (!walk) sleep();
    else {
      const awake = o.texture.key, up = s.key; // on marche les yeux ouverts
      o.setTexture(up);
      this.tweens.add({ targets: o, x, delay, duration: 3200, ease: 'Sine.out', onComplete: () => { o.setTexture(awake); sleep(); } });
      this.tweens.add({ targets: o, angle: { from: -3, to: 3 }, delay, duration: 170, yoyo: true, repeat: 9, onComplete: () => o.setAngle(0) });
    }
    o.setInteractive().on('pointerdown', () => {
      if (o.texture.key === s.key) return;
      sfx.snore();
      this.floatText(x, y - s.h * k * 0.7, s.id ? HENS[s.id].name : 'Patapouf', 24);
      if (s.id === 'duchesse') void this.tell('Chut ! Duchesse ronfle comme un tracteur, mais ne lui dis pas !');
    });
  }

  private async evening() {
    sfx.lullaby();
    this.instruct('Les animaux dorment. Bonne nuit !', false);
    await this.wait(400);
    await Promise.all([this.tell('Les animaux vont se coucher. Merci pour cette belle journée à la ferme !'), this.wait(6500)]);
    void this.tell("Tu retrouveras ta ferme comme tu l'as laissée. Bonne nuit !");
  }
  private whisper() {
    const text = 'Chut ! Les animaux dorment. Reviens les voir une autre fois.';
    this.instruct(`${text} Touche un animal pour lui dire bonne nuit.`, true);
    this.toast(text);
  }
}
