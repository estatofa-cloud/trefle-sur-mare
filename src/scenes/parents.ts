/** Espace parents : un calcul d'adulte, puis les progrès, les réglages et la remise à zéro. */
import { Base, COLORS, type Btn } from '../ui/base';
import { H, view } from '../core/view';
import { persist, save } from '../core/save';
import { dayOf, MAX_LEVEL, newProfile, shiftLevels, timeLeft, today, type Profile, type Skill } from '../core/state';
import { STICKERS } from '../core/book';
import { hush, say, voiceConfig } from '../core/voice';
import { setSfxVolume, sfx } from '../core/sfx';
import { installed, installer, offlineState } from '../core/offline';

const SKILLS: Record<Skill, string> = {
  compter: 'Compter, comparer', additionner: 'Additions, soustractions', multiplier: 'Multiplications', partager: 'Partages',
  monnaie: 'Rendre la monnaie', formes: 'Formes', lire: 'Lecture', trier: 'Tri et compost',
};
const LIMITS = [0, 10, 15, 20, 30, 45];
const BROWN = '#8f5b2e';
type Tab = 'progres' | 'reglages' | 'general';
interface State { open?: boolean; who?: number; tab?: Tab }

/** Un calcul que des enfants de 6 et 8 ans ne font pas de tête. */
export function hardSum(r = Math.random) {
  const int = (lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1)), a = int(13, 19), b = int(6, 9), c = int(17, 58);
  return { text: `${a} × ${b} + ${c}`, answer: a * b + c };
}
export const minutes = (ms: number) => { const m = Math.floor(ms / 60000); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`; };

export class Parents extends Base {
  private d!: State;
  constructor() { super('Parents'); }

  create(d: State) {
    this.d = d;
    this.setup('#dfeef7');
    this.add.rectangle(0, 0, view.W, H, 0xdfeef7).setOrigin(0);
    if (d.open) this.home(); else this.gate();
  }
  private again(d: State = {}) { this.scene.restart(Object.assign(this.d, d)); }

  // ---- La porte ----
  private gate() {
    const { W, l, r } = view, q = hardSum(), cx = l + (W - l - r) * 0.29, kx = l + (W - l - r) * 0.76, kw = Math.min(124, (W - l - r) * 0.145);
    this.header({ back: () => this.go('Title'), text: 'Espace parents', icon: 'ic_lock' });
    this.instruct('Ce coin est réservé aux parents.', false);
    let typed = '', tries = 0;
    this.txt(cx, 150, 'Pour entrer, résolvez ce calcul :', 22, BROWN, (W - l - r) * 0.42);
    this.txt(cx, 225, q.text, 50);
    this.panel(cx, 318, 220, 88, '#ffffff');
    const shown = this.txt(cx, 315, '?', 48, '#b9a68c'), note = this.txt(cx, 400, '', 21, '#c0392b', (W - l - r) * 0.42);
    const show = () => { shown.setText(typed || '?').setColor(typed ? '#4b2e1e' : '#b9a68c'); };
    const check = () => {
      if (!typed) return;
      if (+typed === q.answer) { this.again({ open: true }); return; }
      sfx.oops();
      typed = ''; show();
      if (++tries >= 3) { this.go('Title'); return; }
      note.setText("Ce n'est pas ça. Essayez encore.");
    };
    '123456789<0='.split('').forEach((c, i) => {
      this.btn(kx + ((i % 3) - 1) * (kw + 6), 142 + Math.floor(i / 3) * 92, kw, 86, {
        fill: c === '<' ? COLORS.coral : c === '=' ? COLORS.green : '#ffffff', size: 38,
        ...(c === '<' ? { icon: 'ic_erase', iconSize: 50 } : c === '=' ? { icon: 'ic_check', iconSize: 50 } : { label: c }),
        tap: () => { if (c === '=') { check(); return; } typed = c === '<' ? typed.slice(0, -1) : (typed + c).slice(0, 4); note.setText(''); show(); },
      });
    });
  }

  // ---- L'intérieur ----
  private home() {
    const { W, l, r } = view, d = this.d;
    d.tab ??= 'progres';
    if (!save.profiles[d.who ?? -1]) d.who = save.profiles.findIndex(Boolean);
    const p = save.profiles[d.who!], x0 = l + 108, x1 = W - r - 8;
    this.btn(l + 54, 50, 88, 88, { fill: COLORS.coral, icon: 'ic_back', tap: () => this.go('Title') });
    (['progres', 'reglages', 'general'] as Tab[]).forEach((t, i) => {
      const on = t === d.tab, b = this.btn(l + 54, 160 + i * 108, 92, 100, { fill: on ? COLORS.yellow : '#ffffff', icon: ['ic_chart', 'ic_gear', 'ic_speaker'][i], iconSize: 52, tap: () => this.again({ tab: t }) });
      b.icon!.y = -17;
      if (i === 2) b.icon!.setTint(0x7fc0f5); // haut-parleur blanc sur fond blanc
      b.add(this.txt(0, 26, ['Progrès', 'Réglages', 'Général'][i], 17));
    });
    if (d.tab === 'general') { this.general(x0, x1); return; }
    // Quel enfant ?
    const kids = save.profiles.map((q, i) => [q, i] as const).filter(([q]) => q), kw = Math.min(260, (x1 - x0) / 2);
    kids.forEach(([q, i], n) => this.btn(x0 + kw * (n + 0.5), 50, kw - 10, 88, { fill: i === d.who ? COLORS.yellow : '#ffffff', icon: `kid${q!.avatar}`, iconSize: 66, label: q!.name, size: 28, tap: () => this.again({ who: i }) }));
    if (!p) { this.txt((x0 + x1) / 2, 260, "Aucune ferme pour l'instant. Créez-en une depuis l'écran « Qui joue ? ».", 26, BROWN, x1 - x0 - 80); return; }
    today(p, dayOf(new Date()));
    if (d.tab === 'progres') this.progress(p, x0, x1); else this.settings(p, x0, x1);
  }

  private progress(p: Profile, x0: number, x1: number) {
    const cx = (x0 + x1) / 2, w = x1 - x0, cw = w / 2, s = (n: number) => (n > 1 ? 's' : '');
    const facts = [`Aujourd'hui : ${minutes(p.play.ms)}`, `En tout : ${minutes(p.play.total)}`, `${p.harvests} récolte${s(p.harvests)}`, `${p.stickers.length} autocollant${s(p.stickers.length)} sur ${STICKERS.length}`].join('   •   ');
    const top = this.txt(cx, 114, facts, 20, BROWN);
    if (top.width > w) top.setScale(w / top.width);
    (Object.keys(SKILLS) as Skill[]).forEach((k, i) => {
      const q = p.skills[k], n = q.ok + q.ko, x = x0 + cw * (i % 2), y = 169 + Math.floor(i / 2) * 74;
      this.panel(x + cw / 2, y, cw - 8, 70, n ? '#ffffff' : '#eef3f6', 4);
      const name = this.txt(x + 18, y - 15, SKILLS[k], 20, n ? '#4b2e1e' : '#8ea0ac').setOrigin(0, 0.5);
      if (name.width > cw - 34) name.setScale((cw - 34) / name.width);
      if (!n) { this.txt(x + 18, y + 14, 'Pas encore rencontré', 17, '#8ea0ac').setOrigin(0, 0.5); return; }
      for (let j = 0; j <= MAX_LEVEL; j++) this.add.circle(x + 26 + j * 21, y + 14, 7.5, j <= q.level ? 0x58b947 : 0xe3ddd0).setStrokeStyle(2, 0x4b2e1e);
      const t = this.txt(x + 132, y + 14, `${q.ok} sur ${n}`, 17, BROWN).setOrigin(0, 0.5), room = cw - 150;
      if (t.width > room) t.setScale(room / t.width);
    });
    const weak = (Object.keys(SKILLS) as Skill[]).filter((k) => { const q = p.skills[k]; return q.ok + q.ko >= 4 && q.ok / (q.ok + q.ko) < 0.6; });
    this.txt(cx, 449, `Points verts : la difficulté atteinte, que le jeu ajuste tout seul. Nombres : les réussites du premier coup.${weak.length ? ` À revoir ensemble : ${weak.map((k) => SKILLS[k].toLowerCase()).join(' ; ')}.` : ''}`, 17, BROWN, w - 20);
  }

  /** Une ligne de choix : un titre, puis des boutons dont un est allumé. */
  private row(x0: number, x1: number, y: number, title: string, list: { label: string; on?: boolean; tap: () => void }[]): Btn[] {
    this.txt(x0 + 4, y - 48, title, 19, BROWN).setOrigin(0, 0.5);
    const w = (x1 - x0) / list.length;
    return list.map((o, i) => this.btn(x0 + w * (i + 0.5), y, w - 8, 70, { fill: o.on ? COLORS.yellow : '#ffffff', label: o.label, size: 23, tap: o.tap }));
  }
  private settings(p: Profile, x0: number, x1: number) {
    const mid = (x0 + x1) / 2, set = (f: () => void, again = true) => () => { f(); persist(); if (again) this.again(); };
    this.row(x0, mid - 6, 162, 'Niveau', [
      { label: 'Petit (6 ans)', on: p.level === 'petit', tap: set(() => { p.level = 'petit'; }) },
      { label: 'Grand (8 ans)', on: p.level === 'grand', tap: set(() => { p.level = 'grand'; }) },
    ]);
    const note = (s: string) => { this.toastTop = true; this.toast(s); };
    this.row(mid + 6, x1, 162, 'Défis', [
      { label: 'Plus faciles', tap: set(() => { shiftLevels(p, -1); note('Tous les défis de cet enfant sont un cran plus faciles.'); }, false) },
      { label: 'Plus durs', tap: set(() => { shiftLevels(p, 1); note('Tous les défis de cet enfant sont un cran plus durs.'); }, false) },
    ]);
    const left = timeLeft(p, dayOf(new Date()));
    this.row(x0, x1, 282, `Temps de jeu par jour${p.limit ? ` : il reste ${left > 0 ? minutes(left + 59999) : '0 min'} aujourd'hui` : ''}`, LIMITS.map((m) => ({
      label: m ? `${m} min` : 'Sans limite', on: p.limit === m,
      // Une limite changée prévient de nouveau, deux minutes avant la fin.
      tap: set(() => { p.limit = m; p.play.warned = false; }),
    })));
    this.row(x0, x1, 402, 'Remise à zéro', [
      { label: 'Redonner le temps du jour', tap: set(() => { p.play.ms = 0; p.play.warned = false; }) },
      { label: 'Effacer cette ferme…', tap: () => this.erase(p) },
    ]);
  }
  private erase(p: Profile) {
    const { W, l, r } = view, w = Math.min(760, W - l - r - 30), cx = (W + l - r) / 2;
    this.add.rectangle(0, 0, W, H, 0x4b2e1e, 0.6).setOrigin(0).setDepth(8999).setInteractive();
    const box = this.add.container(cx, H / 2).setDepth(9000), i = this.d.who!, done = () => { persist(); this.again(); };
    const b = (n: number, label: string, fill: string, tap: () => void) => this.btn(((n - 1) * (w - 20)) / 3, 74, (w - 20) / 3 - 10, 90, { label, fill, size: 23, tap });
    box.add([
      this.panel(0, 0, w, 330, '#fffaf0'), this.txt(0, -122, `Effacer la ferme de ${p.name} ?`, 30, '#c0392b', w - 40),
      this.txt(0, -42, "« Recommencer » garde le prénom, l'avatar et les réglages, mais efface la ferme, l'argent, les autocollants et les progrès. On ne peut pas revenir en arrière.", 20, '#4b2e1e', w - 60),
      b(0, 'Annuler', COLORS.green, () => this.again()),
      b(1, 'Recommencer', COLORS.yellow, () => { save.profiles[i] = { ...newProfile(p.name, p.avatar, p.level), limit: p.limit, play: { ...p.play, total: 0 } }; done(); }),
      b(2, 'Supprimer le profil', '#ffb3a5', () => { save.profiles[i] = null; this.d.who = undefined; done(); }),
    ]);
  }

  private general(x0: number, x1: number) {
    const s = save.settings, steps = [['Normal', 1], ['Doux', 0.45], ['Coupé', 0]] as const, mid = (x0 + x1) / 2;
    this.row(x0, mid - 6, 92, "Voix d'Estelle", steps.map(([label, v]) => ({
      label, on: s.voice === v, tap: () => { s.voice = voiceConfig.volume = v; persist(); if (v) void say('Bravo !'); else hush(); this.again(); },
    })));
    this.row(mid + 6, x1, 92, 'Bruitages', steps.map(([label, v]) => ({
      label, on: s.sfx === v, tap: () => { s.sfx = v; setSfxVolume(v); persist(); sfx.ok(); this.again(); },
    })));
    const w = x1 - x0, ask = installer();
    this.panel(mid, 306, w - 8, 320, '#ffffff');
    const line = (y: number, title: string, text: string, room = 0) => { this.txt(x0 + 26, y, title, 21, '#2873b8').setOrigin(0, 0); return this.txt(x0 + 26, y + 28, text, 18, '#4b2e1e', w - 60 - room).setOrigin(0, 0).setAlign('left'); };
    line(160, 'Installer le jeu', installed() ? "C'est fait : le jeu est ouvert depuis son icône."
      : ask ? 'Touchez le bouton pour ajouter le jeu à vos applications.'
        : "iPhone et iPad : dans Safari, bouton de partage, puis « Sur l'écran d'accueil ». Android : menu ⋮ de Chrome, puis « Installer » ou « Ajouter à l'écran d'accueil ».", ask ? 190 : 0);
    if (ask) this.btn(x1 - 110, 186, 180, 70, { label: 'Installer', fill: COLORS.green, size: 24, tap: () => { ask(); this.again(); } });
    const off = line(256, 'Jouer sans Internet', 'Vérification…');
    line(356, 'Vie privée', "Aucune pub, aucun achat, aucun compte. Tout reste sur cet appareil : rien n'est envoyé. Effacer les données du navigateur efface aussi les fermes.");
    const look = async () => {
      const q = await offlineState();
      if (!off.active) return;
      off.setText(!q ? "Impossible à cette adresse : il faut une adresse qui commence par https."
        : q.done >= q.total ? "C'est prêt : le jeu et la voix sont copiés sur cet appareil."
          : `Copie en cours : ${Math.round((q.done / q.total) * 100)} %. Gardez le jeu ouvert avec Internet encore un moment.`);
      if (q && q.done < q.total) this.time.delayedCall(1500, () => void look());
    };
    void look();
  }
}
