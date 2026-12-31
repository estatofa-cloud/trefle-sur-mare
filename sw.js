const VERSION = 'f769cfdb75', FILES = ["assets/fredoka-latin-600-normal-BEd2Q0bz.woff2","assets/index-DM8Ma6ad.js","assets/index-DsKRhgVk.css","icon-180.png","icon-192.png","icon-512.png","icon-maskable.png","icon.svg","./","licences.txt","manifest.webmanifest","voix/index.json"], VOICE = {"voix/0.mp3":"e4c5e482e7","voix/1.mp3":"a81eefac51","voix/10.mp3":"2f9b96fdda","voix/11.mp3":"f769401330","voix/12.mp3":"95902b8588","voix/13.mp3":"8d6dbe7359","voix/14.mp3":"140524f4bb","voix/15.mp3":"eac0282834","voix/16.mp3":"bc855e77bc","voix/17.mp3":"ffd645d647","voix/18.mp3":"c4789cbb4f","voix/19.mp3":"c3f04f9176","voix/2.mp3":"f01b7233fd","voix/20.mp3":"eee87b1273","voix/21.mp3":"f0690fc8ed","voix/22.mp3":"9dda711e99","voix/23.mp3":"469ad79ec2","voix/24.mp3":"547bb02b41","voix/25.mp3":"8df38f71d2","voix/26.mp3":"43e261f097","voix/27.mp3":"e0d99145fe","voix/28.mp3":"74a91f4e9e","voix/29.mp3":"d5fd2fdf78","voix/3.mp3":"58b3926852","voix/30.mp3":"05dd75d6fc","voix/31.mp3":"a3827fdf44","voix/32.mp3":"9e8d4a886b","voix/33.mp3":"bb418e1b77","voix/34.mp3":"b7248a3f89","voix/35.mp3":"0ccb61df80","voix/36.mp3":"0e9227e47b","voix/4.mp3":"b8f5109de3","voix/5.mp3":"20743c8e4c","voix/6.mp3":"e0654ae414","voix/7.mp3":"2e67b626f5","voix/8.mp3":"37b287c867","voix/9.mp3":"82f7456f5c"};
// Gardien hors ligne. VERSION, FILES et VOICE sont ajoutés au-dessus par vite.config.ts.
const SHELL = `trefle-${VERSION}`, SOUNDS = 'trefle-voix';
const keyOf = (f) => `${f}?h=${VOICE[f]}`;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});
// Une nouvelle version attend que le jeu soit fermé : jamais de changement en pleine partie.
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('trefle-') && k !== SHELL && k !== SOUNDS) await caches.delete(k);
    const c = await caches.open(SOUNDS), good = new Set(Object.keys(VOICE).map((f) => new URL(keyOf(f), registration.scope).href));
    for (const r of await c.keys()) if (!good.has(r.url)) await c.delete(r);
    await clients.claim();
  })());
});
/** La voix est lourde : chaque paquet est gardé quand le jeu le demande. */
async function sound(f) {
  const c = await caches.open(SOUNDS), k = keyOf(f), known = await c.match(k);
  if (known) return known;
  const r = await fetch(k);
  if (r.status === 200) await c.put(k, r.clone()).catch(() => {});
  return r;
}
self.addEventListener('fetch', (e) => {
  const { request: q } = e, url = new URL(q.url);
  if (q.method !== 'GET' || !q.url.startsWith(registration.scope)) return;
  const f = url.href.slice(registration.scope.length).split(/[?#]/)[0];
  if (f in VOICE) e.respondWith(sound(f));
  else e.respondWith(caches.open(SHELL).then((c) => c.match(q.mode === 'navigate' ? './' : q, { ignoreSearch: true })).then((r) => r ?? fetch(q)));
});
self.addEventListener('message', (e) => {
  if (e.data === 'etat') e.waitUntil(caches.open(SOUNDS).then((c) => c.keys()).then((k) => e.ports[0].postMessage({ done: k.length, total: Object.keys(VOICE).length })));
});
