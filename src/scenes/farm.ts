/** La ferme : on conduit Patapouf au doigt, on travaille le champ, on va aux bâtiments. */
import Phaser from 'phaser';
import { Base, type Box, type Btn, type Img, type Txt } from '../ui/base';
import { CELL, density, FIELD, groundFor, WORLD } from '../art/textures';
import { H, view } from '../core/view';
import { me, persist } from '../core/save';
import { sfx } from '../core/sfx';
import { say } from '../core/voice';
import { CELLS, COLS, currentGoal, dayOf, finishStage, growth, timeLeft, WARN_MS, lineTotal, tick, toolFor, VEG, type GoalId, type Item, type Tool, type Veg } from '../core/state';
import { CROPS, goalInfo, GROW_LINES, ITEMS, SEASONS, SHOP, VILLAGERS, STAGE_DONE, WEATHER, TOOL_NAMES, TOOL_WHY, pick } from '../core/content';

const PADS: { scene: string; data?: object; goals: GoalId[]; x: number; y: number; art: string; bx: number }[] = [
  { scene: 'Pens', data: { kind: 'hen' }, goals: ['hens', 'eggs'], x: 200, y: 330, art: 'henhouse', bx: 200 },
  { scene: 'Market', goals: ['market'], x: 1130, y: 330, art: 'market', bx: 1130 },
  { scene: 'Shop', goals: ['shop'], x: 1480, y: 330, art: 'shop', bx: 1480 },
  // La rue du sud.
  { scene: 'Pens', data: { kind: 'cow' }, goals: ['cow'], x: 180, y: 1168, art: 'barn', bx: 180 },
  { scene: 'Pens', data: { kind: 'sheep' }, goals: ['sheep'], x: 550, y: 1168, art: 'fold', bx: 550 },
  { scene: 'Pens', data: { kind: 'pig' }, goals: ['pig'], x: 830, y: 1168, art: 'sty', bx: 830 },
  { scene: 'Craft', goals: ['craft'], x: 1110, y: 1168, art: 'workshop', bx: 1110 },
  { scene: 'Orders', goals: ['orders'], x: 1490, y: 1168, art: 'board', bx: 1490 },
];
/** La ruche, au bord du champ. */
const HIVE = { x: 1448, y: 490 };
const CENTER = { x: FIELD.x + (COLS * CELL) / 2, y: FIELD.y + 2.5 * CELL };

/** Dernier bâtiment visité : en repartant, on ne s'y fait pas happer. */
let lastPad: (typeof PADS)[number] | undefined;

export const cheapest = () => Math.min(...SHOP.filter((s) => !me().owned.includes(s.id)).map((s) => s.price), Infinity);

export class Farm extends Base {
  private pos = new Phaser.Math.Vector2();
  private head = 0;
  private speed = 0;
  private target: Phaser.Math.Vector2 | null = null;
  private finger = -1;
  private pressAt = 0;
  /** Bâtiment touché exprès, et arrêt volontaire en levant le doigt : les deux façons d'entrer hors objectif. */
  private aimed: (typeof PADS)[number] | null = null;
  private parked = false;
  /** Point visé, distance la plus courte atteinte, et depuis quand elle ne baisse plus. */
  private chase = { x: 0, y: 0, best: 0, at: 0 };
  private body!: Img;
  private driver!: Img;
  private impl!: Img;
  private implPos = new Phaser.Math.Vector2();
  private arrow!: Img;
  private soils: Img[] = [];
  private crops: Img[] = [];
  private solids: { x: number; y: number; r: number; o: Img }[] = [];
  private armed = false;
  /** Heure d'arrivée au champ : les premières secondes sont pour l'annonce de la saison ou de la météo. */
  since = 0;
  private finishing = false;
  private grownStep = -1;
  private wrong = 0;
  private fx!: Record<Tool, Phaser.GameObjects.Particles.ParticleEmitter>;
  private lastWork = 0;
  private dog?: Img;
  private pads: Img[] = [];
  /** Bâtiments du sud : on peut passer derrière, ils deviennent alors transparents. */
  private south: { x: number; o: Img }[] = [];

  /** Le soir tombe pendant les deux dernières minutes. */
  private dusk!: Phaser.GameObjects.Rectangle;
  private weather = '';
  private air: Phaser.GameObjects.GameObject[] = [];
  private bees: { o: Img; a: number; r: number }[] = [];
  private rainAt = 0;
  /** Prochain point du chemin : la flèche suit la route au lieu de viser à travers les bâtiments. */
  way: { x: number; y: number } | null = null;
  constructor() { super('Farm'); }
  get hud() { return this.scene.get('Hud') as Hud; }

  create() {
    const p = me();
    this.since = Date.now();
    this.setup(this.land.base);
    this.weather = ''; this.air = []; this.bees = []; this.way = null;
    tick(p, Date.now());
    this.soils = []; this.crops = []; this.solids = []; this.pads = []; this.south = [];
    this.target = null; this.finger = -1; this.speed = 0; this.armed = false; this.aimed = null; this.parked = false; this.finishing = false; this.wrong = 0; this.dog = undefined;
    this.grownStep = Math.floor(growth(p, Date.now()) * 20);

    this.img(0, 0, groundFor(this, p.season)).setOrigin(0);
    this.scenery();
    for (let i = 0; i < CELLS; i++) {
      const x = FIELD.x + (i % COLS) * CELL + CELL / 2, y = FIELD.y + Math.floor(i / COLS) * CELL + CELL / 2;
      this.soils.push(this.img(x, y, 'fallow').setDepth(1));
      this.crops.push(this.img(x, y + CELL / 2 - 2, 'sprout').setOrigin(0.5, 1).setDepth(10 + y / 100).setVisible(false));
    }
    this.paintField();

    this.pos.set(p.tractor.x, p.tractor.y);
    this.head = p.tractor.a;
    this.implPos.set(this.pos.x - Math.cos(this.head) * 90, this.pos.y - Math.sin(this.head) * 90);
    this.impl = this.img(0, 0, 'i_plough').setDepth(50);
    this.body = this.img(0, 0, 'tractor_coral').setDepth(51);
    this.driver = this.img(0, 0, `kid${p.avatar}`, 0.5).setDepth(52);
    this.arrow = this.img(0, 0, 'ic_arrow', 0.8).setDepth(800);
    const e = (key: string, o: object) => this.add.particles(0, 0, key, { emitting: false, lifespan: 600, speed: { min: 20, max: 110 }, scale: { start: 1 / density[key], end: 0.2 / density[key] }, ...o }).setDepth(49);
    this.fx = {
      plough: e('dust', { alpha: { start: 0.8, end: 0 } }),
      sow: e('seed', { gravityY: 200 }),
      water: e('drop', { gravityY: 160 }),
      harvest: e('straw', { gravityY: 260, speed: { min: 60, max: 200 }, rotate: { min: 0, max: 360 } }).setDepth(60),
    };
    this.dusk = this.add.rectangle(-10, -10, view.W + 20, H + 20, 0x2a2f7b, 0).setOrigin(0).setScrollFactor(0).setDepth(795);
    this.dress();
    this.place();
    this.follow(1);

    this.input.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
      if (this.finger !== -1 && this.input.manager.pointers.some((q) => q.id === this.finger && q.isDown)) return;
      this.finger = ptr.id;
      this.aimed = null; this.parked = false;
      this.chase = { x: NaN, y: NaN, best: 0, at: 0 }; // nouvel appui, nouveau trajet
      this.pressAt = this.time.now;
      this.aim(ptr);
      const w = this.world(ptr);
      if (this.touchHive(w)) { this.target = null; this.finger = -1; return; }
      if (w.distance(this.pos) < 56) {
        // Garé devant un bâtiment, toucher le tracteur fait aussi entrer.
        this.aimed = this.nearPad() ?? null;
        this.honk();
      }
      else {
        const s = this.solids.find((o) => Math.hypot(w.x - o.x, w.y - o.y) < o.r + 30);
        if (s) this.wobble(s.o);
        const pad = PADS.find((q) => this.touches(w, q));
        if (pad) { this.aimed = pad; this.target = new Phaser.Math.Vector2(pad.x, pad.y); this.finger = -1; }
      }
    });
    this.input.on('pointerup', (ptr: Phaser.Input.Pointer) => {
      if (ptr.id !== this.finger) return;
      this.finger = -1;
      if (this.time.now - this.pressAt > 350) { this.target = null; this.parked = true; } // appui long : on s'arrête en levant le doigt
    });
    this.events.once('shutdown', () => { sfx.engine(0); p.tractor = { x: this.pos.x, y: this.pos.y, a: this.head, tool: p.tractor.tool }; });
    this.scene.launch('Hud');
    this.arrive();
    // Partie quittée juste à la fin d'un travail : on le termine au retour.
    const need = toolFor(p.field.stage);
    if (need && p.field.done.filter(Boolean).length >= CELLS * 0.88) this.time.delayedCall(400, () => this.complete(need));
  }

  private world(ptr: Phaser.Input.Pointer) {
    const c = this.cameras.main;
    return new Phaser.Math.Vector2(ptr.x / view.R + c.scrollX, ptr.y / view.R + c.scrollY);
  }
  private aim(ptr: Phaser.Input.Pointer) { this.target = this.world(ptr); }

  /** Une nouvelle saison se présente ; les anciens achats donnent aussi leur autocollant. */
  private arrive() {
    const p = me();
    this.time.delayedCall(700, () => {
      if (p.owned.includes('mare')) this.hud.award('canard');
      if (p.owned.includes('chien')) this.hud.award('chien');
      if (!p.newSeason) return;
      p.newSeason = false;
      this.hud.award(`saison${p.season}`);
      persist();
      // Toute première partie : on commence par le tracteur, le reste viendra.
      if (p.harvests) this.hud.note(SEASONS[p.season].arrive, true);
    });
  }
  /** Temps de jeu écoulé : au lit, sauf si un travail est juste en train de se finir. */
  sleepy() { if (!this.finishing) this.go('Night', { arrive: true }); }
  // ---- Le ciel ----
  private weatherNow() {
    const p = me(), kind = p.weather.kind;
    if (kind === this.weather) { this.weatherWork(); return; }
    const first = this.weather === '';
    this.weather = kind;
    this.air.forEach((o) => o.destroy());
    this.air = [];
    const { W } = view, keep = <T extends Phaser.GameObjects.GameObject>(o: T) => { this.air.push(o); return o; };
    const fall = (key: string, o: object) => keep(this.add.particles(0, 0, key, { x: { min: -60, max: W + 160 }, y: -20, scale: 1 / density[key], ...o }).setScrollFactor(0).setDepth(790));
    if (kind === 'rain') {
      keep(this.add.rectangle(-10, -10, W + 20, H + 20, 0x2f5f9a, 0.14).setOrigin(0).setScrollFactor(0).setDepth(780));
      fall('drop', { speedY: { min: 560, max: 720 }, speedX: -110, rotate: 10, alpha: 0.85, scale: 1.5 / density.drop, lifespan: 950, frequency: 14 });
    } else if (kind === 'snow') fall('flake', { speedY: { min: 55, max: 110 }, speedX: { min: -35, max: 25 }, lifespan: 9000, frequency: 110, advance: 6000 });
    else if (kind === 'wind' || (p.season === 2 && kind !== 'rainbow')) fall('leaf', { x: -30, y: { min: -60, max: H }, speedX: { min: kind === 'wind' ? 260 : 60, max: kind === 'wind' ? 420 : 120 }, speedY: { min: 10, max: 90 }, rotate: { start: 0, end: 720 }, lifespan: 9000, frequency: kind === 'wind' ? 150 : 600 });
    else if (kind === 'rainbow') {
      const g = keep(this.add.graphics().setScrollFactor(0).setDepth(47).setAlpha(0));
      [0xef4b3a, 0xff9a3c, 0xffd44d, 0x58b947, 0x3f9be8, 0x9b6bdf].forEach((c, i) => g.lineStyle(15, c).beginPath().arc(W / 2, H + 40, W * 0.46 - i * 14, Math.PI, 0).strokePath());
      this.tweens.add({ targets: g, alpha: 0.42, duration: 1500 });
    }
    if (kind === 'cloud' || kind === 'rain') for (let i = 0; i < 4; i++) {
      const o = keep(this.img(200 + i * 460, 300 + (i % 2) * 480, 'shade', 1.8).setDepth(770));
      this.tweens.add({ targets: o, x: o.x + 380, duration: 40000 });
    }
    const id = { rain: 'pluie', snow: 'neige', wind: 'vent', rainbow: 'arc', sun: '', cloud: '' }[kind];
    this.time.delayedCall(first ? 3200 : 300, () => {
      if (this.leaving || this.weather !== kind) return;
      const fresh = !!id && this.hud.award(id), thirsty = kind === 'rain' && toolFor(p.field.stage) === 'water';
      if (!first && (fresh || thirsty || kind === 'rainbow')) this.hud.note(WEATHER[kind], true);
    });
  }
  /** Le soleil fait pousser plus vite, la pluie arrose à notre place. */
  private weatherWork() {
    const f = me().field, now = this.time.now;
    if (this.weather !== 'rain' || toolFor(f.stage) !== 'water' || this.finishing || now < this.rainAt) return;
    this.rainAt = now + 420;
    const dry = f.done.map((d, i) => (d ? -1 : i)).filter((i) => i >= 0), i = dry[Math.floor(Math.random() * dry.length)];
    if (i === undefined) return;
    f.done[i] = true;
    this.paintCell(i);
    this.fx.water.emitParticleAt(this.soils[i].x, this.soils[i].y, 3);
    if (dry.length - 1 <= CELLS * 0.12) this.complete('water');
  }
  private touchHive(w: Phaser.Math.Vector2) {
    if (!me().owned.includes('ruche') || (Math.hypot(w.x - HIVE.x, w.y - HIVE.y + 40) > 60 && !this.bees.some((b) => Math.hypot(b.o.x - w.x, b.o.y - w.y) < 44))) return false;
    sfx.buzz();
    this.bees.forEach((b) => { b.r = 130; });
    this.hud.award('abeille');
    this.hud.note(me().season === 3 ? "En hiver, les abeilles se serrent les unes contre les autres pour avoir chaud." : 'Bzzz ! Les abeilles portent le pollen de fleur en fleur. Elles ne piquent que si elles ont peur.');
    return true;
  }

  private scenery() {
    const own = me().owned, at = (x: number, y: number, key: string, size = 1, r = 0) => {
      const o = this.img(x, y, key, size).setOrigin(0.5, 0.95).setDepth(y < 330 ? 5 : 60 + y / 10);
      if (r) this.solids.push({ x, y: y - 8, r, o });
      return o;
    };
    const t1 = `tree1_${me().season}`, t2 = `tree2_${me().season}`;
    for (let x = 20; x < WORLD.w; x += 98) at(x, 120, 'fence', 1);
    at(60, 260, t2, 0.95); at(385, 280, t1, 1); at(960, 270, t2, 1); at(1310, 278, t1, 0.95); at(1650, 280, t2, 1);
    at(680, 292, 'house', 1);
    for (const q of PADS) {
      const b = at(q.bx, q.y - 34, q.art);
      if (q.y > 400) this.south.push({ x: q.bx, o: b });
      const pad = this.img(q.x, q.y, 'pad').setDepth(4);
      this.pads.push(pad);
      this.tweens.add({ targets: pad, alpha: 0.5, duration: 700, yoyo: true, repeat: -1 });
    }
    at(150, 560, t1, 1.05, 34); at(240, 780, t2, 1, 34); at(70, 880, 'bush', 1, 36);
    at(1600, 500, t2, 1.05, 34); at(1650, 860, t1, 1, 34); at(1420, 560, 'bush', 1, 36);
    at(700, 1282, 'bush', 1.1, 0); at(980, 1284, 'bush', 0.9, 0); at(365, 1010, 'bush', 0.8, 0); at(1310, 1285, 'bush', 1, 0); at(1655, 1090, t2, 1, 0);
    if (own.includes('fleurs')) { at(560, 306, 'flowers', 0.75); at(815, 306, 'flowers', 0.75); at(250, 480, 'flowers', 0.9); }
    if (own.includes('epouvantail')) at(410, 560, 'scarecrow', 0.9, 24);
    if (own.includes('ruche')) {
      at(HIVE.x, HIVE.y, 'ic_hive', 1.25);
      // L'hiver, elles restent au chaud dans la ruche.
      if (me().season !== 3) for (let i = 0; i < 4; i++) this.bees.push({ o: this.fit(HIVE.x, HIVE.y, 'ic_bee', 34).setDepth(300), a: i * 1.6, r: 60 + i * 22 });
    }
    if (own.includes('mare')) { const o = this.img(1500, 740, 'pond', 1.2).setDepth(3); this.solids.push({ x: 1500, y: 740, r: 92, o }); }
    if (own.includes('moulin')) {
      at(115, 740, 'mill', 1, 46).setDepth(140);
      const s = this.img(115, 590, 'sails', 1).setDepth(141);
      this.tweens.add({ targets: s, angle: 360, duration: 8000, repeat: -1 });
    }
    if (own.includes('chien')) this.dog = this.img(me().tractor.x - 120, me().tractor.y + 40, 'dog', 0.75).setDepth(48);
  }
  private wobble(o: Img) {
    if (o.texture.key === 'pond') sfx.quack(); else sfx.pop();
    this.tweens.add({ targets: o, angle: { from: -5, to: 5 }, duration: 80, yoyo: true, repeat: 3, onComplete: () => o.setAngle(0) });
  }
  private honk() {
    sfx.honk();
    this.tweens.add({ targets: this.driver, scale: this.driver.scale * 1.25, duration: 120, yoyo: true });
    this.floatText(this.pos.x, this.pos.y - 50, 'Pouet !');
    this.target = null;
  }

  // ---- Champ ----
  private paintField() { for (let i = 0; i < CELLS; i++) this.paintCell(i); }
  private paintCell(i: number) {
    const f = me().field, done = f.done[i], g = growth(me(), Date.now());
    const veg = f.crop !== 'wheat', big = veg ? 'sprout' : 'green';
    const [soil, crop]: [string, string | null] = {
      plough: [done ? 'ploughed' : 'fallow', null],
      sow: ['ploughed', done ? 'seeds' : null],
      water: [done ? 'wet' : 'ploughed', 'seeds'],
      grow: ['wet', me().level === 'grand' ? (g < 0.4 ? 'seeds' : 'sprout') : g < 0.25 ? 'seeds' : g < 0.55 ? 'sprout' : big],
      water2: [done ? 'wet' : 'ploughed', done ? 'sprout' : 'thirsty'],
      grow2: ['wet', g < 0.3 ? 'sprout' : big],
      harvest: [done ? 'fallow' : 'ploughed', done ? null : veg ? `ripe_${f.crop}` : 'gold'],
    }[f.stage] as [string, string | null];
    if (this.soils[i].texture.key !== soil) this.soils[i].setTexture(soil);
    const c = this.crops[i];
    if (!crop) { c.setVisible(false); return; }
    const k = veg && crop === 'sprout' && g >= 0.5 ? 1.4 : 1;
    if (c.texture.key !== crop || !c.visible || c.getData('k') !== k) {
      const base = k / density[crop];
      c.setData('k', k);
      c.setTexture(crop).setVisible(true).setScale(base, base * 0.5);
      this.tweens.add({ targets: c, scaleY: base, duration: 320, ease: 'Back.out', delay: (i % 7) * 25 });
    }
  }
  private work(point: Phaser.Math.Vector2) {
    const f = me().field, tool = me().tractor.tool;
    if (!tool || tool !== toolFor(f.stage) || this.finishing) return;
    if (f.stage === 'sow' && !f.seeds) return;
    let hit = 0;
    for (let i = 0; i < CELLS; i++) {
      if (f.done[i]) continue;
      const s = this.soils[i];
      if (Math.hypot(s.x - point.x, s.y - point.y) > 66) continue;
      f.done[i] = true;
      hit++;
      this.paintCell(i);
      this.fx[tool].emitParticleAt(s.x, s.y, 6);
    }
    if (hit && this.time.now - this.lastWork > 90) {
      this.lastWork = this.time.now;
      ({ plough: sfx.dirt, sow: sfx.seed, water: sfx.splash, harvest: sfx.cut })[tool]();
    }
    if (hit && f.done.filter(Boolean).length >= CELLS * 0.88) this.complete(tool);
  }
  /** Les derniers carreaux se finissent tout seuls : pas de chasse au petit coin oublié. */
  private complete(tool: Tool) {
    this.finishing = true;
    const f = me().field, left = f.done.map((d, i) => (d ? -1 : i)).filter((i) => i >= 0);
    left.forEach((i, n) => this.time.delayedCall(n * 70, () => { f.done[i] = true; this.paintCell(i); this.fx[tool].emitParticleAt(this.soils[i].x, this.soils[i].y, 6); sfx.tick(n); }));
    this.time.delayedCall(left.length * 70 + 250, () => {
      this.confettiHere();
      sfx.win();
      if (tool === 'harvest') { this.hud.note(CROPS[me().field.crop].done); this.go('Choice', { use: 'harvest' }); return; }
      finishStage(me(), Date.now());
      if (tool === 'sow') this.hud.award('graine');
      if (tool === 'plough' && me().field.rich) this.hud.award('ver');
      persist();
      this.grownStep = 0;
      this.paintField();
      this.finishing = false;
      this.hud.note(tool === 'plough' && me().field.rich ? 'Champ labouré ! Le compost des cochons nourrit la terre.' : STAGE_DONE[tool], true);
    });
  }
  private confettiHere() { this.confetti(this.pos.x, this.pos.y - 30, 50); }

  /** Appelé par les boutons d'engins. */
  choose(tool: Tool) {
    const p = me(), need = toolFor(p.field.stage);
    if (tool !== need) {
      sfx.oops();
      this.wrong++;
      if (!need) { this.hud.note(`Chut ! ${goalInfo('wait', p.field.crop).text.split('.')[0]}. Il ne manque de rien pour l'instant.`); return; }
      this.hud.note(TOOL_WHY[need]);
      this.hud.showTool(need, this.wrong >= 2);
      return;
    }
    this.wrong = 0;
    p.tractor.tool = tool;
    if (tool === 'sow' && !p.field.seeds) { this.go(p.harvests ? 'Seeds' : this.petit ? 'Load' : 'Choice', { use: 'sow' }); return; }
    this.dress();
    sfx.honk();
    this.hud.note(`Voici ${TOOL_NAMES[tool]} !`);
  }
  /** Habille l'engin selon l'outil accroché. */
  private dress() {
    const { tool } = me().tractor, comb = tool === 'harvest';
    const key = comb ? 'combine' : `tractor_${me().paint}`;
    this.body.setTexture(key).setScale(1 / density[key]);
    this.impl.setVisible(!!tool && !comb);
    if (tool && !comb) this.impl.setTexture(`i_${tool}`).setScale(1 / density[`i_${tool}`]);
  }

  // ---- Conduite ----
  update(_: number, ms: number) {
    if (this.leaving) { sfx.engine(0); return; }
    const dt = Math.min(ms, 50) / 1000, p = me();
    if (this.finger !== -1) {
      const ptr = this.input.manager.pointers.find((q) => q.id === this.finger);
      if (ptr?.isDown) this.aim(ptr); else { this.finger = -1; this.target = null; }
    }
    let want = 0;
    if (this.target) {
      const dx = this.target.x - this.pos.x, dy = this.target.y - this.pos.y, dist = Math.hypot(dx, dy);
      const c = this.chase, now = this.time.now;
      if (c.x !== this.target.x || c.y !== this.target.y || dist < c.best - 3) this.chase = { x: this.target.x, y: this.target.y, best: dist, at: now };
      else if (this.finger === -1 && now - c.at > 1500) this.target = null; // un obstacle gêne : on n'insiste pas
      if (dist < 16) { if (this.finger === -1) this.target = null; }
      else {
        const diff = Phaser.Math.Angle.Wrap(Math.atan2(dy, dx) - this.head);
        this.head += Phaser.Math.Clamp(diff, -4 * dt, 4 * dt);
        want = Math.min(250, dist * 2.6) * Math.max(0.22, Math.cos(diff));
      }
    }
    this.speed += (want - this.speed) * Math.min(1, dt * 7);
    if (this.speed < 2) this.speed = 0;
    this.pos.x += Math.cos(this.head) * this.speed * dt;
    this.pos.y += Math.sin(this.head) * this.speed * dt;
    for (const s of this.solids) {
      const dx = this.pos.x - s.x, dy = this.pos.y - s.y, d = Math.hypot(dx, dy) || 1, min = s.r + 34;
      // L'épouvantail n'arrête personne : il gigote quand on le frôle.
      if (s.o.texture.key === 'scarecrow') { if (d < 52 && this.speed > 20 && !this.tweens.isTweening(s.o)) this.wobble(s.o); continue; }
      if (d < min) { this.pos.x = s.x + (dx / d) * min - (dy / d) * 2; this.pos.y = s.y + (dy / d) * min + (dx / d) * 2; }
    }
    this.pos.x = Phaser.Math.Clamp(this.pos.x, 60, WORLD.w - 60);
    this.pos.y = Phaser.Math.Clamp(this.pos.y, 316, WORLD.h - 55);
    sfx.engine(this.speed / 250);
    this.place();
    if (this.speed > 8) {
      this.work(p.tractor.tool === 'harvest' ? new Phaser.Math.Vector2(this.pos.x + Math.cos(this.head) * 58, this.pos.y + Math.sin(this.head) * 58) : this.implPos);
      if (this.leaving) return;
    }
    this.follow(Math.min(1, dt * 5));
    if (p.weather.kind === 'sun' && !toolFor(p.field.stage)) p.field.t0 -= ms * 0.4;
    this.dusk.fillAlpha = 0.34 * Phaser.Math.Clamp(1 - timeLeft(p, dayOf(new Date())) / WARN_MS, 0, 1);
    this.grow();
    this.weatherNow();
    for (const b of this.bees) { b.a += dt * (1.1 + b.r / 200); b.r += (62 - b.r) * dt * 0.1; b.o.setPosition(HIVE.x + Math.cos(b.a) * b.r * 1.5, HIVE.y - 50 + Math.sin(b.a * 1.7) * b.r * 0.6).setFlipX(Math.sin(b.a) > 0); }
    this.guide();
    if (this.dog) this.runDog(dt);
    const t = this.time.now / 600;
    for (const c of this.crops) if (c.visible) c.rotation = Math.sin(t + c.x * 0.02 + c.y * 0.013) * 0.045;

    const near = this.nearPad();
    if (!near) { if (!PADS.some((q) => Math.hypot(q.x - this.pos.x, q.y - this.pos.y) < 80)) this.armed = true; }
    else if ((this.armed || this.aimed === near) && !this.finishing && this.wants(near)) {
      lastPad = near;
      // En ressortant, le tracteur est garé juste devant le bâtiment.
      this.pos.set(near.x + 120, near.y + 4);
      this.head = 0;
      sfx.pop();
      this.go(near.scene, near.data);
    }
  }
  private nearPad() { return PADS.find((q) => Math.hypot(q.x - this.pos.x, q.y - this.pos.y) < 50); }
  /** A-t-on touché ce bâtiment ? La route devant lui ne compte pas quand on suit la flèche vers plus loin. */
  private touches(w: Phaser.Math.Vector2, q: (typeof PADS)[number]) {
    const goal = q.goals.includes(this.hud.goal);
    if (Math.abs(w.x - q.bx) < 115 && w.y < q.y - 45 && w.y > q.y - (q === lastPad && !goal ? 130 : 270)) return true;
    if (Math.hypot(w.x - q.x, w.y - q.y) > 60) return false;
    const off = Phaser.Math.Angle.Wrap(Math.atan2(w.y - this.pos.y, w.x - this.pos.x) - this.arrow.rotation);
    return goal || !this.arrow.visible || Math.abs(off) > 0.6;
  }
  /** On entre si on a touché ce bâtiment, si on s'y gare, ou si c'est l'objectif : pas juste en passant devant. */
  private wants(q: (typeof PADS)[number]) {
    return this.aimed === q || (this.parked && !this.target && this.speed < 8) || (q.goals.includes(this.hud.goal) && (q !== lastPad || !this.target));
  }
  private place() {
    const c = Math.cos(this.head), s = Math.sin(this.head), comb = me().tractor.tool === 'harvest';
    const shake = this.speed > 5 ? Math.sin(this.time.now / 28) * 0.9 : 0;
    this.body.setPosition(this.pos.x, this.pos.y + shake).setRotation(this.head);
    const seat = comb ? -8 : -33;
    for (const b of this.south) {
      const behind = this.pos.y < 1112, near = behind && this.pos.y > 860 && Math.abs(this.pos.x - b.x) < 190;
      b.o.setDepth(behind ? 172 : 5).setAlpha(near ? 0.55 : 1);
    }
    this.driver.setPosition(this.pos.x + c * seat, this.pos.y + s * seat - 10 + shake).setRotation(Math.sin(this.time.now / 220) * 0.05);
    // La remorque suit l'attelage, comme une vraie.
    const hx = this.pos.x - c * 56, hy = this.pos.y - s * 56, L = me().tractor.tool === 'water' ? 66 : 46;
    let dx = hx - this.implPos.x, dy = hy - this.implPos.y, d = Math.hypot(dx, dy);
    if (d < 1 || d > 260) { dx = c; dy = s; d = 1; }
    dx /= d; dy /= d;
    this.implPos.set(hx - dx * L, hy - dy * L);
    this.impl.setPosition(this.implPos.x, this.implPos.y).setRotation(Math.atan2(dy, dx));
  }
  private follow(k: number) {
    const cam = this.cameras.main, { W, l, r } = view;
    const tx = Phaser.Math.Clamp(this.pos.x + Math.cos(this.head) * 60 - W / 2, -l - 10, WORLD.w - W + 104 + r);
    const ty = Phaser.Math.Clamp(this.pos.y - H * 0.56, -30, WORLD.h - H + 10);
    cam.scrollX += (tx - cam.scrollX) * k;
    cam.scrollY += (ty - cam.scrollY) * k;
  }
  private grow() {
    const p = me(), now = Date.now(), before = p.field.stage;
    tick(p, now);
    if (p.field.stage !== before) { this.paintField(); sfx.ok(); this.hud.note(p.field.stage === 'harvest' ? (p.field.crop === 'wheat' ? GROW_LINES[2] : `${goalInfo('harvest', p.field.crop).text.split(' :')[0]} ! Quel beau champ !`) : `Oh, ${CROPS[p.field.crop].le} ${CROPS[p.field.crop].pl ? 'ont' : 'a'} encore soif !`); persist(); return; }
    if (toolFor(before) !== null) return;
    const step = Math.floor(growth(p, now) * 20);
    if (step === this.grownStep) return;
    this.grownStep = step;
    this.paintField();
    if (step === 9) this.hud.award('feuille');
    if (step === 9) this.hud.note(before === 'grow' ? GROW_LINES[0] : GROW_LINES[1]);
  }
  private guide() {
    const goal = this.hud.goal, pad = PADS.find((q) => q.goals.includes(goal));
    const end = pad ?? (goal === 'wait' ? null : CENTER), to = this.way = end && this.route(end);
    const inField = !pad && Math.abs(this.pos.x - CENTER.x) < 400 && Math.abs(this.pos.y - CENTER.y) < 215;
    const show = !!to && !inField && Math.hypot(to.x - this.pos.x, to.y - this.pos.y) > 110;
    this.arrow.setVisible(show);
    this.pads.forEach((o, i) => o.setTint(PADS[i] === pad ? 0xffffff : 0xdddddd));
    if (!show) return;
    const a = Math.atan2(to.y - this.pos.y, to.x - this.pos.x), d = 108 + Math.sin(this.time.now / 160) * 9;
    this.arrow.setPosition(this.pos.x + Math.cos(a) * d, this.pos.y + Math.sin(a) * d).setRotation(a);
  }
  /** Entre la rue du sud et le reste, on passe par l'un des deux chemins, jamais à travers les bâtiments. */
  private route(end: { x: number; y: number }) {
    const { x, y } = this.pos, low = y > 1000, side = [350, 1314].sort((a, b) => Math.abs(x - a) + Math.abs(end.x - a) - Math.abs(x - b) - Math.abs(end.x - b))[0], on = Math.abs(x - side) < 70;
    if (low !== end.y > 1000) return low ? { x: side, y: on ? 880 : 1165 } : on && y > 700 ? { x: side, y: 1165 } : { x: side, y: 790 };
    // Au bord du champ, on remonte par la route : les arbres et la mare sont sur le côté.
    if (!low && end.y < 400 && y > 420 && (x > 1230 || x < 430)) return { x: x > 800 ? 1330 : 332, y: 335 };
    return end;
  }
  private runDog(dt: number) {
    const o = this.dog!, tx = this.pos.x - Math.cos(this.head) * 150, ty = this.pos.y - Math.sin(this.head) * 150 + 40;
    const dx = tx - o.x, dy = ty - o.y, d = Math.hypot(dx, dy);
    if (d < 40) { o.setAngle(0); return; }
    const v = Math.min(290, d * 1.8) * dt;
    o.x += (dx / d) * v; o.y += (dy / d) * v;
    if (Math.abs(dx) > 12) o.setFlipX(dx < 0);
    o.setAngle(Math.sin(this.time.now / 60) * 5);
    if (Math.random() < 0.0015) { sfx.woof(); this.floatText(o.x, o.y - 30, 'Ouaf !', 26); }
  }
}

/** Boutons et consigne affichés par-dessus la ferme. */
export class Hud extends Base {
  goal: GoalId = 'plough';
  private banner!: Box;
  private bw = 0;
  private tools!: Record<Tool, Btn>;
  private glow?: Phaser.Tweens.Tween;
  private purse!: Txt;
  private total!: Txt;
  private store?: Box;
  private bar!: Phaser.GameObjects.Graphics;
  private quietUntil = 0;
  private skyBtn!: Btn;
  private skyKey = '';
  private panel2?: Box;
  protected toastTop = false;
  constructor() { super('Hud'); }
  get farm() { return this.scene.get('Farm') as Farm; }

  create() {
    this.setup('rgba(0,0,0,0)');
    this.cameras.main.resetFX();
    const { W, l, r } = view, p = me();
    this.btn(l + 52, 50, 88, 88, { fill: '#ffffff', icon: `kid${p.avatar}`, iconSize: 66, tap: () => this.farm.go('Title') });
    const x0 = l + 104, x1 = W - r - 220;
    this.bw = x1 - x0;
    this.banner = this.add.container((x0 + x1) / 2, 48);
    this.bar = this.add.graphics();
    this.speaker(W - r - 166, 50, 88);
    this.panel(W - r - 58, 48, 106, 64, '#ffffff');
    this.img(W - r - 88, 45, 'm2', 0.5);
    this.purse = this.txt(W - r - 42, 45, '', 27);
    const bag = this.btn(l + 82, H - 52, 148, 88, { fill: '#ffffff', icon: 'ic_stock', iconSize: 66, label: '0', size: 32, tap: () => this.showStore() });
    this.total = bag.label!;
    const book = this.btn(l + 214, H - 52, 92, 88, { fill: '#ffffff', icon: 'ic_book', iconSize: 66, tap: () => this.farm.go('Book') });
    if (p.fresh.length) { book.add(this.fit(30, -32, 'ic_star', 38)); this.pulse(book, 1.07); }
    this.skyBtn = this.btn(l + 52, 146, 88, 88, { fill: '#ffffff', icon: `ic_season${p.season}`, iconSize: 40, tap: () => this.showSky() });
    this.skyBtn.icon!.setPosition(22, 18);
    this.skyKey = ''; this.panel2 = undefined;
    this.store = undefined;
    this.tools = {} as Record<Tool, Btn>;
    (['plough', 'sow', 'water', 'harvest'] as Tool[]).forEach((t, i) => {
      this.tools[t] = this.btn(W - r - 52, 134 + i * 93, 92, 88, { fill: '#ffffff', icon: `ic_${t}`, iconSize: 62, quiet: true, tap: () => this.farm.choose(t) });
    });
    this.goal = currentGoal(p, cheapest());
    this.quietUntil = 0;
    this.showGoal(!p.newSeason || !p.harvests);
    this.time.addEvent({ delay: 250, loop: true, callback: () => this.refresh() });
    this.refresh();
  }
  private refresh() {
    const p = me(), next = currentGoal(p, cheapest());
    this.purse.setText(`${p.money}`);
    const wx = `ic_wx_${p.weather.kind}`;
    if (wx !== this.skyKey) { this.skyBtn.getByName('wx')?.destroy(); this.skyBtn.addAt(this.fit(-8, -10, wx, 60).setName('wx'), 1); this.hop(this.skyBtn, 6); this.skyKey = wx; }
    this.total.setText(`${Object.values(p.stock).reduce((a, n) => a + n, 0)}`);
    if (next !== this.goal) { this.goal = next; this.showGoal(this.time.now > this.quietUntil); }
    const need = toolFor(p.field.stage), part = need ? p.field.done.filter(Boolean).length / CELLS : growth(p, Date.now());
    this.bar.clear();
    if (['plough', 'sow', 'water', 'harvest', 'wait'].includes(this.goal) && part > 0) {
      const w = this.bw - 60, x = this.banner.x - w / 2;
      this.bar.fillStyle(0xe5d5b0).fillRoundedRect(x, 70, w, 9, 4).fillStyle(0x58b947).fillRoundedRect(x, 70, Math.max(9, w * part), 9, 4);
    }
    // Le bon engin brille tant qu'il n'est pas accroché.
    const missing = need && need === this.goal && (p.tractor.tool !== need || (need === 'sow' && !p.field.seeds)) ? need : null;
    if (missing && !this.glow) { this.glow = this.pulse(this.tools[missing], 1.1); this.tools[missing].bg.setTint(0xffe070); }
    if (!missing && this.glow) { this.glow.remove(); this.glow = undefined; Object.values(this.tools).forEach((b) => { b.setScale(1); b.bg.clearTint(); }); }
    // L'engin en service est sur fond vert.
    if (!missing) for (const [t, b] of Object.entries(this.tools)) b.bg.setTint(t === p.tractor.tool ? 0xb6eb9a : 0xffffff);
  }
  /** La réserve : tout ce qu'on a, et ce que demande la commande en cours. */
  private showStore() {
    if (this.store) { this.store.destroy(); this.store = undefined; return; }
    const { W, l, r } = view, p = me(), w = W - l - r - 130, o = p.orders[p.active], h = o ? 250 : 150, box = this.add.container(l + 14 + w / 2, H - 108 - h / 2).setDepth(9000);
    const back = this.panel(0, 0, w, h, '#fffaf0').setInteractive();
    back.on('pointerup', () => this.showStore());
    box.add(back);
    const keys = (Object.keys(ITEMS) as Item[]).filter((k) => !VEG.includes(k as Veg) || p.stock[k]), step = (w - 20) / keys.length, y = -h / 2 + 74;
    keys.forEach((k, i) => {
      const x = (i - (keys.length - 1) / 2) * step, pic = this.fit(x, y - 16, ITEMS[k].tex, Math.min(56, step - 14));
      if (!p.stock[k]) pic.setAlpha(0.3);
      box.add([pic, this.txt(x, y + 36, String(p.stock[k]), 28, p.stock[k] ? '#4b2e1e' : '#b9a68c')]);
    });
    if (o) {
      box.add([this.fit(-w / 2 + 54, h / 2 - 58, VILLAGERS[o.who].key, 88), this.fit(-w / 2 + 122, h / 2 - 60, 'ic_arrow', 32)]);
      const sw = Math.min(190, (w - 170) / o.lines.length);
      o.lines.forEach((q, i) => {
        const x = -w / 2 + 160 + sw * (i + 0.5), n = lineTotal(q), have = Math.min(n, p.stock[q.item]);
        box.add([this.fit(x - 38, h / 2 - 60, ITEMS[q.item].tex, 52), this.txt(x + 28, h / 2 - 60, `${have} / ${n}`, 30, have >= n ? '#2f8a2a' : '#e0452a')]);
      });
    }
    this.store = box;
    this.tweens.add({ targets: box, scale: { from: 0.8, to: 1 }, duration: 200, ease: 'Back.out' });
    if (this.petit) void say(o ? `C'est ta réserve. ${VILLAGERS[o.who].name} attend sa commande.` : "C'est ta réserve !");
  }
  /** Les quatre saisons, dans l'ordre, et le temps qu'il fait. */
  private showSky() {
    if (this.panel2) { this.panel2.destroy(); this.panel2 = undefined; return; }
    const { W, l, r } = view, p = me(), w = Math.min(620, W - l - r - 230), box = this.add.container(l + 112 + w / 2, 214).setDepth(9000), step = w / 4;
    const back = this.panel(0, 0, w, 220, '#fffaf0').setInteractive();
    back.on('pointerup', () => this.showSky());
    box.add(back);
    SEASONS.forEach((s, i) => {
      const x = (i - 1.5) * step, now = i === p.season;
      if (now) box.add(this.panel(x, -42, step - 8, 118, '#ffe08a', 4));
      const pic = this.fit(x, this.petit ? -44 : -56, `ic_season${i}`, now ? 72 : 54);
      box.add(pic);
      if (!this.petit) box.add(this.txt(x, 0, s.name.replace(/^L[e']\s?/, ''), 20));
      if (i < 3) box.add(this.fit(x + step / 2, -44, 'ic_arrow', 24).setDepth(1));
    });
    box.add([this.fit(-w / 2 + 50, 62, `ic_wx_${p.weather.kind}`, 66), this.txt(38, 60, WEATHER[p.weather.kind], 20, '#4b2e1e', w - 120)]);
    this.panel2 = box;
    this.tweens.add({ targets: box, scale: { from: 0.8, to: 1 }, duration: 200, ease: 'Back.out' });
    const text = `${SEASONS[p.season].now}. ${WEATHER[p.weather.kind]}`;
    if (this.petit) void say(text);
  }
  private showGoal(aloud: boolean) {
    const g = goalInfo(this.goal, me().field.crop), icon = `ic_${this.goal}`;
    this.setBanner(this.banner, this.bw, this.petit ? { syl: g.syl, icon } : { text: g.text, icon });
    this.instruct(this.petit ? g.say : g.text, false);
    if (aloud && this.petit) this.time.delayedCall(500, () => this.repeat());
    this.tweens.add({ targets: this.banner, scale: { from: 1.08, to: 1 }, duration: 300, ease: 'Back.out' });
  }
  /** Petite phrase de Biscotte ; ensuite, la nouvelle consigne est lue si besoin. */
  note(text: string, thenGoal = false) {
    this.quietUntil = this.time.now + 1500;
    this.toast(text);
    if (this.petit) void this.speak(text).then(() => { if (thenGoal) this.repeat(); });
    else if (thenGoal) void say(pick(['Bravo !', 'Super !', 'Bien joué !']));
  }
  /** Indice (le bouton saute) puis démonstration (une main montre et choisit). */
  showTool(t: Tool, demo: boolean) {
    const b = this.tools[t];
    if (!demo) { this.hop(b, 14); return; }
    const hand = this.fit(view.W / 2, H / 2, 'ic_hand', 80).setDepth(9600);
    this.tweens.add({ targets: hand, x: b.x - 10, y: b.y + 26, duration: 1100, ease: 'Sine.inOut', onComplete: () => {
      this.tweens.add({ targets: [b, hand], scale: '*=0.88', duration: 140, yoyo: true, onComplete: () => { hand.destroy(); this.farm.choose(t); } });
    } });
  }
}
