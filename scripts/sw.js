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
