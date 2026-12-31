import Phaser from 'phaser';
import '@fontsource/fredoka/latin-600.css';
import './style.css';
import { makeTextures } from './art/textures';
import { chooseResolution, H, measure, view } from './core/view';
import { hasProfile, me, persist, save } from './core/save';
import { addPlay, dayOf, GRACE_MS, timeLeft, WARN_MS } from './core/state';
import { setSfxVolume } from './core/sfx';
import { voiceConfig } from './core/voice';
import { Edit, Title } from './scenes/title';
import { Farm, Hud } from './scenes/farm';
import { Choice, Load } from './scenes/sums';
import { Compost, Pens } from './scenes/pens';
import { Craft } from './scenes/craft';
import { Orders } from './scenes/orders';
import { Market } from './scenes/market';
import { Shop } from './scenes/shop';
import { Book } from './scenes/book';
import { Seeds } from './scenes/seeds';
import { Night } from './scenes/night';
import { Parents } from './scenes/parents';
import type { Base } from './ui/base';

class Boot extends Phaser.Scene {
  constructor() { super('Boot'); }
  create() {
    makeTextures(this);
    document.getElementById('loading')?.remove();
    this.scene.start('Title');
  }
}

/** Compte le temps joué, prévient une fois, puis couche les animaux dès que l'activité en cours est finie. */
const STILL = ['Boot', 'Title', 'Edit', 'Night', 'Parents', 'Hud'];
function clock(game: Phaser.Game) {
  let last = Date.now(), n = 0;
  setInterval(() => {
    const now = Date.now(), dt = Math.max(0, Math.min(2000, now - last));
    last = now;
    const s = game.scene.getScenes(true).find((q) => !STILL.includes(q.scene.key)) as Base | undefined;
    if (document.hidden || !s || !hasProfile()) return;
    const p = me(), day = dayOf(new Date());
    addPlay(p, dt, day);
    if (++n % 15 === 0) persist();
    const left = timeLeft(p, day);
    if (left > WARN_MS) return;
    if (s instanceof Farm) {
      if (left <= 0) s.sleepy();
      else if (!p.play.warned && s.hud.scene.isActive() && (now - s.since > 8000 || left < WARN_MS / 2)) { p.play.warned = true; s.hud.note('Bientôt, les animaux vont se coucher. Finis tranquillement !'); }
    } else if (left < -GRACE_MS) s.go('Night', { arrive: true });
  }, 1000);
}

async function start() {
  await Promise.race([document.fonts.load('600 24px Fredoka', 'Aé'), new Promise((r) => setTimeout(r, 3000))]).catch(() => {});
  chooseResolution();
  measure();
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: view.W * view.R,
    height: H * view.R,
    backgroundColor: '#7ac943',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    input: { activePointers: 3 },
    audio: { noAudio: true },
    banner: false,
    scene: [Boot, Title, Edit, Farm, Pens, Compost, Craft, Orders, Market, Shop, Book, Seeds, Load, Choice, Night, Parents, Hud],
  });

  setSfxVolume(save.settings.sfx);
  voiceConfig.volume = save.settings.voice;
  clock(game);

  // Rotation ou changement de taille : on redessine l'écran en cours, sans perdre la partie.
  let timer = 0;
  const resize = () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (innerHeight > innerWidth) return; // le message « tourne ton téléphone » est affiché
      const before = `${view.W} ${view.l} ${view.r}`;
      measure();
      game.scale.refresh();
      if (before === `${view.W} ${view.l} ${view.r}`) return;
      game.scale.setGameSize(view.W * view.R, H * view.R);
      for (const s of game.scene.getScenes(true)) if (s.scene.key !== 'Hud') s.scene.restart(s.sys.settings.data);
    }, 250);
  };
  addEventListener('resize', resize);
  addEventListener('orientationchange', resize);
  if (import.meta.env.DEV) Object.assign(window, { __game: game, __save: save });
}
void start();

// Pas de zoom, de menu ni de défilement accidentels sous des petits doigts.
for (const e of ['contextmenu', 'gesturestart', 'dblclick']) document.addEventListener(e, (ev) => ev.preventDefault());
void navigator.storage?.persist?.();
