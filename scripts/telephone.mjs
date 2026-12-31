// Ouvre le jeu sur le Wi-Fi de la maison et affiche l'adresse et le QR code.
import { execFileSync } from 'node:child_process';
import { networkInterfaces } from 'node:os';
import { preview } from 'vite';
import qr from 'qrcode-terminal';

const server = await preview({ preview: { host: true, port: 4173, strictPort: true } });
const ips = Object.entries(networkInterfaces())
  .filter(([name]) => /^(en|eth|wl|wi-?fi|ethernet)/i.test(name))
  .flatMap(([, list]) => list ?? [])
  .filter((a) => a.family === 'IPv4' && !a.internal)
  .map((a) => a.address);
if (!ips.length) console.log('Aucun Wi-Fi trouvé. Connecte cet ordinateur au même Wi-Fi que le téléphone.');
// Le nom du Mac ne change pas, alors que son numéro sur le Wi-Fi peut changer.
// La sauvegarde du téléphone est liée à l'adresse : il vaut mieux garder toujours la même.
let name = '';
try { name = execFileSync('scutil', ['--get', 'LocalHostName'], { encoding: 'utf8' }).trim(); } catch { /* pas un Mac */ }
const port = server.config.preview.port, urls = ips.map((ip) => `http://${ip}:${port}/`);
if (name && ips.length) urls.unshift(`http://${name.toLowerCase()}.local:${port}/`);
if (urls.length) {
  console.log(`\n  Sur le téléphone (même Wi-Fi) : ${urls[0]}\n`);
  qr.generate(urls[0], { small: true });
  for (const u of urls.slice(1)) console.log(`  Si cette adresse ne s'ouvre pas : ${u}`);
}
console.log('  Pour arrêter : Ctrl + C');
