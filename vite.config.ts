// @ts-ignore : les types de Node ne sont pas installés
import { createHash } from 'node:crypto';
// @ts-ignore
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';

/** Dans la version construite, le navigateur interdit toute connexion vers l'extérieur. */
const locked: Plugin = {
  name: 'locked', apply: 'build',
  transformIndexHtml: () => [{ tag: 'meta', injectTo: 'head-prepend', attrs: { 'http-equiv': 'Content-Security-Policy', content: "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; font-src 'self' data:" } }],
};
/** Écrit sw.js : la liste exacte des fichiers à garder pour jouer sans Internet. */
const offline: Plugin = {
  name: 'offline', apply: 'build',
  closeBundle() {
    const hash = (f: string) => createHash('sha256').update(readFileSync(`dist/${f}`)).digest('hex').slice(0, 10);
    const all = (readdirSync('dist', { recursive: true, withFileTypes: true }) as { name: string; parentPath: string; isFile(): boolean }[])
      .filter((f) => f.isFile() && f.name !== 'sw.js').map((f) => `${f.parentPath}/${f.name}`.replace(/\\/g, '/').replace(/^dist\//, '')).sort();
    const voice = Object.fromEntries(all.filter((f) => f.endsWith('.mp3')).map((f) => [f, hash(f)]));
    const shell = all.filter((f) => !f.endsWith('.mp3')), code = readFileSync('scripts/sw.js', 'utf8');
    const version = createHash('sha256').update(code + shell.map(hash).join() + JSON.stringify(voice)).digest('hex').slice(0, 10);
    writeFileSync('dist/sw.js', `const VERSION = '${version}', FILES = ${JSON.stringify(shell.map((f) => (f === 'index.html' ? './' : f)))}, VOICE = ${JSON.stringify(voice)};\n${code}`);
  },
};
export default defineConfig({ base: './', plugins: [locked, offline], build: { chunkSizeWarningLimit: 2000 }, server: { port: 5173 }, preview: { port: 4173, allowedHosts: ['.local'] } });
