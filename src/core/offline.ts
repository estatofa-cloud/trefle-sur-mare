/** Jeu hors ligne et installation. Le navigateur ne l'autorise que sur une adresse https (ou sur l'ordinateur lui-même). */
const sw = import.meta.env.PROD && isSecureContext ? navigator.serviceWorker : undefined;
if (sw) void sw.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {});

/** Prêt quand le gardien hors ligne garde les fichiers au passage : la voix n'est alors téléchargée qu'une fois. */
export const guarded = new Promise<void>((ok) => {
  if (!sw || sw.controller) { ok(); return; }
  sw.addEventListener('controllerchange', () => ok(), { once: true });
  setTimeout(ok, 8000);
});

/** Où en est la copie du jeu sur l'appareil ? null : impossible à cette adresse. */
export async function offlineState(): Promise<{ done: number; total: number } | null> {
  if (!sw) return null;
  const reg = await Promise.race([sw.ready, new Promise<null>((r) => setTimeout(() => r(null), 3000))]);
  if (!reg?.active) return { done: 0, total: 1 };
  return new Promise((r) => {
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = (e) => r(e.data);
    setTimeout(() => r({ done: 0, total: 1 }), 3000);
    reg.active!.postMessage('etat', [port2]);
  });
}

/** Android propose une vraie installation ; sur iPhone et iPad, on passe par le menu de partage. */
let ask: (Event & { prompt(): Promise<unknown> }) | null = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ask = e as typeof ask; });
export const installer = () => ask && (() => { void ask!.prompt(); ask = null; });
export const installed = () => matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || !!(navigator as { standalone?: boolean }).standalone;
