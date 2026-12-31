/** Taille logique : 480 de haut, largeur selon l'écran. R = pixels réels par unité. */
export const H = 480;
export const view = { W: 960, R: 2, l: 0, r: 0 };

export function measure() {
  const long = Math.max(innerWidth, innerHeight), short = Math.min(innerWidth, innerHeight);
  view.W = Math.round(Math.min(1240, Math.max(640, (H * long) / short)));
  const probe = document.getElementById('safe')!;
  const cs = getComputedStyle(probe), k = H / short;
  view.l = Math.min(70, parseFloat(cs.paddingLeft) * k || 0);
  view.r = Math.min(70, parseFloat(cs.paddingRight) * k || 0);
}
/** Netteté fixée une fois au démarrage, plafonnée pour rester fluide. */
export function chooseResolution() {
  const short = Math.min(screen.width, screen.height);
  view.R = Math.min(2, Math.max(1, (short * devicePixelRatio) / H));
}
