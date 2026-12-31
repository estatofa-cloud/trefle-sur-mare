// Liste tout ce que le jeu peut dire, nombres compris : node scripts/voix/phrases.mjs <sortie.json>
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';
const v = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' });
const load = (f) => v.ssrLoadModule(f);
const C = await load('/src/core/content.ts'), P = await load('/src/core/problems.ts'), S = await load('/src/core/state.ts'), B = await load('/src/core/book.ts'), K = await load('/src/core/clips.ts');
const { words, euros, ITEMS, VILLAGERS } = C, out = new Map();
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i), items = Object.keys(ITEMS), low = (s) => s.charAt(0).toLowerCase() + s.slice(1);
/** Enregistre un texte, phrase par phrase. `whole` : garde le morceau tel quel. */
const put = (text, whole = false) => { for (const s of whole ? [text] : K.sentences(text)) if (!out.has(K.keyOf(s))) out.set(K.keyOf(s), s.replace(/\u00a0/g, ' ')); };

// 1. Tous les textes fixes.
const walk = (o) => { if (typeof o === 'string') { if (!o.includes('·') && !/^[a-z0-9_]+$/.test(o)) put(o); } else if (o && typeof o === 'object') Object.values(o).forEach(walk); };
[C.HENS, C.LETTERS, C.GOALS, C.TOOL_WHY, C.STAGE_DONE, C.GROW_LINES, C.JOKES, C.BRAVOS, C.WEATHER, P.SHAPES].forEach((o) => Object.entries(o).forEach(([, q]) => walk(typeof q === 'object' ? { ...q, name: undefined } : q)));
for (const t of Object.values(C.NEED_TEXT)) put(t.done);
for (const k of Object.values(C.PENS)) [k.happy, k.ready, k.fact].filter(Boolean).forEach((t) => put(t));
for (const w of C.WASTE) { put(w.name); put(w.why); }
for (const m of Object.values(C.MACHINES)) { put(m.doing); put(m.fact); }
for (const s of C.SEASONS) { put(s.now); put(s.arrive); }
for (const n of Object.values(C.TOOL_NAMES)) put(`Voici ${n} !`);
for (const c of Object.keys(C.CROPS)) {
  const { le, pl, done } = C.CROPS[c]; put(done);
  for (const g of Object.keys(C.GOALS)) { const i = C.goalInfo(g, c); put(i.text); put(i.say); }
  put(C.goalInfo('harvest', c).text.split(' :')[0] + ' !'); put(C.goalInfo('wait', c).text.split('.')[0] + '.');
  put(`Oh, ${le} ${pl ? 'ont' : 'a'} encore soif !`); put(`Le blé, pour faire du pain, ou ${le}, à vendre au marché ?`);
}
for (const g of B.PAGES) { put(g.title + '.'); for (const s of g.list) { put(s.title + '.'); put(s.petit); put(s.grand); put(`Pour gagner cet autocollant : ${low(s.how)}`); } }
for (const it of C.SHOP) { put(it.thanks); put(`${it.name} : ${it.price} euros.`); }
for (const { name } of VILLAGERS) [`${name} attend sa commande.`, `Bonjour, c'est ${name} !`, `Tu prépares la commande de ${name}.`, `${name} est aux anges !`, `${name} a besoin de blé pour sa commande.`, `${name} voudrait :`].forEach((t) => put(t));
for (const x of ['un rond', 'un carré', 'un triangle', 'un rectangle']) { put(`Ça, c'est ${x}.`); put(`Quel moule est ${x} ?`); }

// 2. Phrases écrites dans les écrans.
`En hiver, les abeilles se serrent les unes contre les autres pour avoir chaud.|Bzzz ! Les abeilles portent le pollen de fleur en fleur. Elles ne piquent que si elles ont peur.|Champ labouré ! Le compost des cochons nourrit la terre.|Chut ! Il ne manque de rien pour l'instant.|Quel beau champ !|C'est ta réserve.|Bravo ! Super ! Bien joué !|Choisis le bon outil, puis touche la poule.|Choisis le bon outil, puis touche la vache.|Choisis le bon outil, puis touche le mouton.|Choisis le bon outil, puis touche le cochon.|Touche-les pour leur dire bonjour.|Les graines.|Le foin.|Les pommes.|L'eau.|La brosse.|Le pansement.|Oh, des œufs ! Touche-les pour les ramasser, et compte.|Aide-moi à trier ! Les épluchures, la paille et les feuilles pourrissent : elles vont au compost. Le plastique, le métal et le verre se recyclent.|Regarde !|Ton compost va nourrir la terre. La prochaine récolte sera plus grosse !|Chaque sac contient 10 graines. Touche les sacs pour les charger, puis le bouton vert.|C'est parti !|Ajoute encore des sacs !|C'est trop !|Touche un sac pour l'enlever.|Regarde, on compte ensemble !|À toi : touche le bouton vert.|Presque !|Regarde bien, je te montre !|Le semoir est plein !|Merci le compost !|Merci les abeilles !|Au moulin !|Au chaudron !|Tout frais !|Choisis une machine. Le moulin est prêt ! Le four est prêt ! La fromagerie est prête !|Il n'y a plus rien à transformer. Rapporte du blé ou du lait !|Tu gardes tout pour la commande du village.|Laboure, sème et récolte du blé.|Fais d'abord de la farine au moulin.|Occupe-toi des vaches.|Oui !|Compte les sacs de chaque côté.|Le moulin a très faim ! Touche le tas où il y a le plus de sacs.|Le voilà ! La voilà ! Touche-le. Touche-la.|Ça, c'est une étoile.|Quel moule est une étoile ?|Touche le bon moule pour faire ton pain.|Le vent pousse les ailes du moulin : c'est plus facile !|Touche chaque pain pour le mettre au four. Attention, la chaleur le fait gonfler !|Le marché est fini ! Ton étal est vide. Rapporte des produits de la ferme !|Mets-les dans le panier, puis touche le bouton vert.|Mets-les dans le panier !|Oh, merci !|Encore un peu !|Touche le panier pour en enlever.|Touche le bouton vert.|Combien ça fait ?|Rends-moi la monnaie, s'il te plaît.|Il manque des sous.|C'est un peu trop !|Merci beaucoup !|Touche sa lettre !|Le village a besoin de toi ! Touche une lettre pour la lire.|Tu as tout ! Touche le bouton vert pour dire oui.|Mets dans la caisse :|Puis touche le bouton vert.|Je garde la lettre ! Il manque :|Il me faut :|Oh, j'ai un invité surprise ! Merci !|Tu as oublié mon invité ! Relis la fin de ma lettre.|Il en manque !|Touche les produits pour les mettre dans la caisse.|Voilà !|Touche un objet pour connaître son prix.|Patapouf reprend sa couleur orange !|Continue d'économiser !|Touche encore pour acheter, ou garde tes sous.|Bonjour !|Bienvenue à Trèfle-sur-Mare !|Qui joue ? Touche ton visage ! Touche le plus pour créer ta ferme.|Écris ton prénom avec les lettres, puis touche le bouton vert.|Choisis ta tête !|Petit fermier, ou grand fermier ? Demande à un adulte si tu hésites.|Touche une image pour apprendre un secret !|Que veux-tu semer ?|Touche ce que tu veux !|Cinq réussites de suite ! La prochaine fois, je te donne un défi plus grand.|Autant dans chacune.|Mets-en autant dans chacune.|Une rangée à la fois.|Bientôt, les animaux vont se coucher. Finis tranquillement !|Les animaux vont se coucher. Merci pour cette belle journée à la ferme ! Tu retrouveras ta ferme comme tu l'as laissée. Bonne nuit !|Chut ! Les animaux dorment. Reviens les voir une autre fois. Touche un animal pour lui dire bonne nuit.|Duchesse ronfle comme un tracteur, mais ne lui dis pas !|Ce coin est réservé aux parents.`.split('|').forEach((t) => put(t));

// 3. Tout ce qui contient un nombre.
const tens = range(1, 20).map((n) => n * 10);
[...range(0, 100), ...tens].forEach((n) => { put(`${n}.`); put(`Ça fait ${n}.`); put(`Touche le ${n}.`); });
[...range(0, 20), ...tens].forEach((n) => { put(`Tu en as ${n}.`); put(`Voilà ${n} !`); });
[...range(1, 20), ...tens.slice(0, 10)].forEach((n) => put(`Il en faut ${n}.`));
tens.slice(0, 10).forEach((n) => { put(`Il faut ${n} graines.`); put(`${n} graines,`); });
range(3, 15).forEach((n) => { put(`Il faut ${n} sacs de graines.`); put(`${n} sacs,`); });
range(0, 200).forEach((n) => put(`Tu as ${euros(n)}.`)); put('Tu as plus de 200 euros.');
range(0, 100).forEach((n) => put(`Après, il te restera ${euros(n)}.`)); put('Après, il te restera plus de 100 euros.');
range(1, 45).forEach((n) => put(`Il manque ${euros(n)}.`));
range(1, 110).forEach((n) => put(`Tu gagnes ${euros(n)}.`));
range(1, 49).forEach((n) => { put(`Voilà ${euros(n)}.`); put(`Ça coûte ${euros(n)}.`); put(`Ça fait ${euros(n)} !`); put(`On rend ${euros(n)}.`); put(`Pars de ${n},`); put(`Je pars de ${n}.`); put(`plus ${n},`); });
[5, 10, 20, 50].forEach((n) => { put(`Je te donne ${n} euros.`); put(`et avance jusqu'à ${n}.`); });
['Chaque tomate coûte 4 euros.', 'Chaque citrouille coûte 5 euros.', 'Chaque pelote de laine coûte 4 euros.'].forEach((s) => put(s));
range(1, 10).forEach((n) => { put(`à ${euros(n)} chacun.`); put(`Compte de ${n} en ${n},`); put(`${n} rangées.`); put(`Patapouf trace ${n} rangées.`); put(`Il sème ${n} graines par rangée.`); for (const m of range(1, 10)) put(`${m} fois ${n},`); });
range(1, 12).forEach((n) => { put(`${n} fois.`); put(`J'en voudrais ${n} :`); });
range(0, 20).forEach((n) => put(`Il y en a ${n}.`));
range(1, 9).forEach((n) => { put(`C'est plus que ${n}.`); put(`Touche le tas de ${n}.`); });
range(0, 8).forEach((n) => put(`Tu as ${n} ${n > 1 ? 'autocollants' : 'autocollant'} sur cette page.`));
range(1, 4).forEach((n) => put(`${n} ${n > 1 ? 'boîtes pleines' : 'boîte pleine'} !`));
for (const k of items) {
  put(`Touche les ${ITEMS[k].many} pour les mettre dans le panier.`);
  put(`Merci, mais je n'ai pas demandé de ${ITEMS[k].many} !`.replace(/de œufs/, "d'œufs"));
  range(1, 12).forEach((n) => { put(`Je voudrais ${words(k, n)}, s'il te plaît.`); put(`${words(k, n)},`); });
}
for (const k of ['egg', 'milk', 'wool', 'flour', 'bread', 'cheese']) {
  range(13, 20).forEach((n) => put(`${words(k, n)} !`));
  range(1, 8).forEach((n) => put(`et ${words(k, n)}.`, true));
  range(1, 3).forEach((n) => put(`Ajoute ${words(k, n)} en plus.`));
  range(0, 15).forEach((n) => put(`Il y a ${words(k, n)}.`));
}
for (const k of ['wheat', ...S.VEG]) for (const n of [8, 10, 11, 13]) put(`Tu gagnes ${words(k, n)} !`);
[['wheat', 2], ['flour', 1], ['milk', 3]].forEach(([k, m]) => range(1, m).forEach((n) => put(`Il faut ${words(k, n)}.`)));
// Les animaux et leurs besoins.
const feeds = { duchesse: 'cow', boubou: 'cow', zigzag: 'cow', nuage: 'sheep', beatrice: 'sheep', moumoute: 'sheep', gadoue: 'pig', savonnette: 'pig', tirebouchon: 'pig' };
for (const id of Object.keys(C.HENS)) { const kind = feeds[id] ?? 'hen'; for (const need of ['eau', 'brosse', 'soin']) put(C.askFor(kind, { id, need, n: 1 })); range(1, 10).forEach((n) => put(C.askFor(kind, { id, need: 'grain', n }))); }
// Les problèmes : tirés au sort assez longtemps pour les voir tous.
const things = [P.BALE, ...S.VEG.map((c) => ({ tex: c, a: `${c === 'radis' || c === 'poireau' ? 'un' : 'une'} ${ITEMS[c].one}`, many: ITEMS[c].many }))];
const ask = (q) => { for (const t of [q.text, q.hint]) for (const s of K.sentences(t)) { const cut = K.pieces(s); if (/\d.*\D\d/.test(s) && cut.length > 1) cut.forEach((c) => put(c, true)); else put(s); } };
for (let lv = 0; lv < 5; lv++) { for (let i = 0; i < 4000; i++) for (const t of things) { ask(P.addProblem(lv, Math.random, t)); ask(P.shareProblem(lv, Math.random, t)); } for (let i = 0; i < 2000; i++) ask(P.rowsProblem(lv)); for (let e = 1; e < 21; e++) { ask(P.boxesProblem(e, lv)); ask(P.countProblem(e)); } }
for (const k of ['cow', 'sheep']) for (const a of [1, 2, 3]) for (let b = 1; b < 7; b++) ask(P.herdProblem(k, a, b));
for (let n = 1; n < 10; n++) { for (const b of [1, 2]) ask(P.packProblem('mill', b, n)); for (const b of [2, 3]) ask(P.packProblem('dairy', b, n)); }
// Le clavier des prénoms.
Object.entries({ a: 'a', b: 'bé', c: 'cé', d: 'dé', e: 'e', f: 'effe', g: 'gé', h: 'hache', i: 'i', j: 'ji', k: 'ka', l: 'elle', m: 'aime', n: 'haine', o: 'o', p: 'pé', q: 'cul', r: 'air', s: 'esse', t: 'té', u: 'u', v: 'vé', w: 'double vé', x: 'ixe', y: 'i grec', z: 'zède', é: 'e accent aigu', è: 'e accent grave', ë: 'e tréma', ï: 'i tréma', ç: 'cé cédille', effacé: 'effacé', tiret: 'tiret' }).forEach(([k, t]) => out.set(k, `${t.replace('cul', 'ku')}.`));

// ---- Écriture pour la voix : nombres en lettres, onomatopées adoucies ----
const U = 'zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize'.split(' '), T = ['', 'dix', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre-vingt', 'quatre-vingt'];
const fr = (n) => { if (n < 17) return U[n]; if (n < 20) return `dix-${U[n - 10]}`; if (n >= 1000) return `${n >= 2000 ? fr(Math.floor(n / 1000)) + ' ' : ''}mille${n % 1000 ? ' ' + fr(n % 1000) : ''}`; if (n >= 100) return `${n >= 200 ? fr(Math.floor(n / 100)) + ' ' : ''}cent${n % 100 ? ' ' + fr(n % 100) : n >= 200 ? 's' : ''}`;
  const d = Math.floor(n / 10), base = d === 7 || d === 9 ? d - 1 : d, u = n - base * 10; if (!u) return T[d] + (n === 80 ? 's' : ''); return `${T[d]}${(u === 1 || u === 11) && n < 80 ? ' et ' : '-'}${fr(u)}`; };
const FEM = /^(botte|pelote|tomate|citrouille|graine|boîte|pomme|vache|remorque|rangée|fois)/;
const speak = (s) => s.replace(/(\d+) (000)/g, '$1$2').replace(/(\d+)( )?(\p{L}+)?/gu, (_, n, sp = '', w = '') => { let t = fr(+n); if (FEM.test(w) && /un$/.test(t)) t += 'e'; return t + sp + w; })
  .replace(/Bêêê-atrice/g, 'Bê-atrice').replace(/Bêêê/g, 'Bê').replace(/Bzzz/g, 'Bzz').replace(/Zzz/g, 'Hum').replace(/Pfff/g, 'Pff').replace(/Aaah/g, 'Ah').replace(/\s*[,:]$/, ',').replace(/^\p{L}/u, (c) => c.toUpperCase());
const list = [...out].filter(([k]) => k).map(([key, t]) => ({ key, text: speak(t) }));
writeFileSync(process.argv[2], JSON.stringify(list, null, 0));
console.log(list.length, 'enregistrements,', Math.round(list.reduce((s, q) => s + q.text.length / 14 + 0.3, 0) / 60), 'min environ');
await v.close(); process.exit(0);
