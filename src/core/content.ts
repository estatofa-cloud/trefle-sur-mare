/** Tous les textes, noms et personnages. 100 % originaux. */
import type { Crop, GoalId, Item, Kind, Machine, Need, Weather } from './state';

export const ITEMS: Record<Item, { tex: string; one: string; many: string; /** Nom féminin : « 4 € chacune ». */ fem?: true }> = {
  egg: { tex: 'egg', one: 'œuf', many: 'œufs' },
  wheat: { tex: 'sack_wheat', one: 'sac de blé', many: 'sacs de blé' },
  milk: { tex: 'milk', one: 'litre de lait', many: 'litres de lait' },
  wool: { tex: 'wool', one: 'pelote de laine', many: 'pelotes de laine', fem: true },
  flour: { tex: 'flour', one: 'sac de farine', many: 'sacs de farine' },
  bread: { tex: 'bread', one: 'pain', many: 'pains' },
  cheese: { tex: 'cheese', one: 'fromage', many: 'fromages' },
  radis: { tex: 'radis', one: 'radis', many: 'radis' },
  tomate: { tex: 'tomate', one: 'tomate', many: 'tomates', fem: true },
  citrouille: { tex: 'citrouille', one: 'citrouille', many: 'citrouilles', fem: true },
  poireau: { tex: 'poireau', one: 'poireau', many: 'poireaux' },
};
/** Espace insécable : le nombre reste collé au mot. */
export const words = (item: Item, n: number) => `${n}\u00a0${n > 1 ? ITEMS[item].many : ITEMS[item].one}`;
/** Sommes d'argent dites à voix haute ; au-delà de `max`, on reste juste sans tout détailler. */
export const euros = (n: number, max = 200) => (n > max ? `plus de ${max} euros` : `${n} ${n > 1 ? 'euros' : 'euro'}`);
/** Le prix à calculer, dit à voix haute, avec le bon accord. */
export const askPrice = (item: Item, n: number, price: number) => (n < 2 ? `Je voudrais ${words(item, n)}, s'il te plaît. Ça coûte ${euros(price)}. Combien ça fait ?`
  : ITEMS[item].fem ? `Je voudrais ${words(item, n)}, s'il te plaît. Chaque ${ITEMS[item].one} coûte ${euros(price)}. Combien ça fait ?`
    : `${words(item, n)}, à ${euros(price)} chacun. Combien ça fait ?`);
/** « 2 pains, 1 fromage et 3 œufs » */
export const listing = (parts: string[]) => (parts.length < 2 ? parts.join('') : `${parts.slice(0, -1).join(', ')} et ${parts[parts.length - 1]}`);

/** Tous les animaux, avec leur caractère. */
export const HENS: Record<string, { name: string; line: string; wrong: string; /** Animal mâle : accords au masculin. */ he?: true }> = {
  duchesse: { name: 'Duchesse', line: 'Duchesse se prend pour une reine. Elle attend sa couronne en or.', wrong: 'Meuh non, voyons ! Une reine demande autre chose. Regarde ma bulle.' },
  boubou: { name: 'Boubou', line: 'Boubou a peur des papillons. Et des fleurs. Et de son ombre.', wrong: 'Aaah, tu m\'as fait peur ! Regarde plutôt ma bulle.' },
  zigzag: { name: 'Zigzag', line: 'Zigzag marche toujours de travers, même en ligne droite.', wrong: "Hein ? C'est à gauche ? À droite ? Regarde ma bulle !" },
  nuage: { he: true, name: 'Nuage', line: "Nuage s'endort en comptant les fermiers.", wrong: 'Zzz... Hein ? Pas ça. Regarde ma bulle...' },
  beatrice: { name: 'Bêêê-atrice', line: 'Bêêê-atrice chante très fort et très faux.', wrong: 'Bêêê non ! Regarde ma bulle !' },
  moumoute: { he: true, name: 'Moumoute', line: "Moumoute ne voit rien avec sa frange. Il dit bonjour aux arbres.", wrong: "C'est quoi ? Je ne vois rien ! Regarde ma bulle." },
  gadoue: { he: true, name: 'Gadoue', line: "Gadoue pense que la boue est une crème de beauté.", wrong: 'Groin ! Pas ça ! Regarde ma bulle.' },
  savonnette: { he: true, name: 'Savonnette', line: 'Savonnette prend trois douches par jour. Avec son bonnet.', wrong: "Ce n'est pas très propre, tout ça ! Regarde ma bulle." },
  tirebouchon: { he: true, name: 'Tirebouchon', line: 'Tirebouchon a la queue la plus frisée du village.', wrong: 'Groin groin ? Non ! Regarde ma bulle.' },
  fusee: { name: 'Fusée', line: 'Fusée court partout, même quand elle dort !', wrong: 'Pas ça ! Vite, vite, regarde ma bulle !' },
  plumette: { name: 'Plumette', line: 'Plumette se regarde dans toutes les flaques.', wrong: 'Oh non, pas ça, ça va me décoiffer ! Regarde ma bulle.' },
  ronchonne: { name: 'Ronchonne', line: "Ronchonne râle tout le temps, mais elle adore les câlins.", wrong: "Pfff, ce n'est pas ça ! Regarde ma bulle." },
  blablate: { name: 'Blablate', line: 'Blablate raconte sa vie du matin au soir.', wrong: "Cot cot, non non non, regarde ma bulle, je t'explique !" },
  pompadour: { name: 'Pompadour', line: 'Pompadour passe trois heures à se coiffer.', wrong: 'Attention à ma coiffure ! Regarde plutôt ma bulle.' },
};

export const NEED_TEXT: Record<Need, { ask: (name: string, n: number, food: string, he?: boolean) => string; done: string }> = {
  grain: { ask: (h, n, food) => `${h} a faim. Donne-lui ${n} ${food}.`, done: 'Miam ! Merci !' },
  eau: { ask: (h) => `${h} a soif. Donne-lui de l'eau.`, done: 'Glou glou glou !' },
  brosse: { ask: (h, _n, _f, he) => `${h} est ${he ? 'tout' : 'toute'} sale. Frotte-${he ? 'le' : 'la'} avec la brosse.`, done: 'Oh, je brille !' },
  soin: { ask: (h) => `${h} a un petit bobo. Mets-lui un pansement.`, done: 'Je me sens déjà mieux !' },
};

/** Ce qui change d'une espèce à l'autre. */
export const PENS: Record<Kind, { title: string; syl: string; art: string; feed: string; feedMany: string; feedTex: string; sound: 'cluck' | 'moo' | 'baa' | 'oink'; happy: string; ready: string; fact: string }> = {
  hen: { title: 'Regarde les bulles : que veulent tes poules ?', syl: 'Les pou·les', art: 'henhouse', feed: 'ic_grain', feedMany: 'graines', feedTex: 'seed', sound: 'cluck', happy: 'Tes poules sont heureuses !', ready: '', fact: '' },
  cow: { title: 'Regarde les bulles : que veulent tes vaches ?', syl: 'Les va·ches', art: 'barn', feed: 'ic_foin', feedMany: 'bottes de foin', feedTex: 'bale', sound: 'moo', happy: 'Tes vaches ruminent tranquillement.', ready: "C'est l'heure de la traite ! Touche la vache pour remplir le seau.", fact: 'Une vache peut boire 100 litres d\'eau par jour !' },
  sheep: { title: 'Regarde les bulles : que veulent tes moutons ?', syl: 'Les mou·tons', art: 'fold', feed: 'ic_foin', feedMany: 'bottes de foin', feedTex: 'bale', sound: 'baa', happy: 'Tes moutons font la sieste.', ready: 'C\'est l\'heure de la tonte ! Frotte la laine avec ton doigt.', fact: 'La laine repousse : on tond les moutons une fois par an, comme chez le coiffeur.' },
  pig: { title: 'Regarde les bulles : que veulent tes cochons ?', syl: 'Les co·chons', art: 'sty', feed: 'ic_pommes', feedMany: 'pommes', feedTex: 'apple', sound: 'oink', happy: 'Tes cochons ronflent en rythme.', ready: 'Il faut nettoyer la porcherie ! Qu\'est-ce qui va au compost ?', fact: 'Les cochons se roulent dans la boue pour se rafraîchir, car ils transpirent très peu.' },
};
export const askFor = (kind: Kind, h: { id: string; need: Need | null; n: number }) =>
  NEED_TEXT[h.need!].ask(HENS[h.id].name, h.n, PENS[kind].feedMany, HENS[h.id].he);
/** Le tri du compost : ce qui pourrit devient de la bonne terre. */
export const WASTE: { tex: string; name: string; rots: boolean; why: string }[] = [
  { tex: 'w_peel', name: 'Une peau de banane', rots: true, why: 'Les vers de terre adorent les épluchures !' },
  { tex: 'w_core', name: 'Un trognon de pomme', rots: true, why: 'Un trognon pourrit, puis nourrit la terre.' },
  { tex: 'w_straw', name: 'De la vieille paille', rots: true, why: 'La paille du cochon fait un très bon compost.' },
  { tex: 'w_leaf', name: 'Des feuilles mortes', rots: true, why: 'Dans la forêt, les feuilles mortes deviennent de la terre.' },
  { tex: 'w_bottle', name: 'Une bouteille en plastique', rots: false, why: 'Le plastique ne pourrit pas : il reste là des centaines d\'années.' },
  { tex: 'w_can', name: 'Une boîte en métal', rots: false, why: 'Le métal ne devient pas de la terre. On le recycle !' },
  { tex: 'w_jar', name: 'Un pot en verre', rots: false, why: 'Le verre ne pourrit pas. On le recycle, encore et encore !' },
];

export const MACHINES: Record<Machine, { name: string; syl: string; tex: string; doing: string; fact: string }> = {
  mill: { name: 'Le moulin', syl: 'Le mou·lin', tex: 'mk_mill', doing: 'Tourne la meule avec ton doigt !', fact: 'La farine, c\'est du blé écrasé très, très fin.' },
  oven: { name: 'Le four', syl: 'Le four', tex: 'mk_oven', doing: '', fact: 'La levure fait des petites bulles : c\'est elle qui gonfle le pain.' },
  dairy: { name: 'La fromagerie', syl: 'Le fro·mage', tex: 'mk_dairy', doing: 'Remue le lait avec ton doigt !', fact: 'Il faut 10 à 12 litres de lait pour faire 1 kilo de fromage dur.' },
};
/** Début des lettres, un par villageois. */
export const LETTERS = [
  'Mes petits-enfants viennent goûter, et ils mangent comme des ogres !',
  "J'ai tellement dansé que j'ai craqué mes bretelles.",
  "Ma tournée de courrier m'a donné une faim de loup.",
  'Je prépare une surprise. Chut, c\'est un secret !',
  'Mon chat a tout mangé. Il ronfle dans le placard.',
  "Demain, c'est la fête du village et rien n'est prêt !",
];

export const VILLAGERS = [
  { key: 'v0', name: 'Mamie Confiture' },
  { key: 'v1', name: 'Monsieur Bretelles' },
  { key: 'v2', name: 'Lila la factrice' },
  { key: 'v3', name: 'Tonton Bigoudi' },
  { key: 'v4', name: 'Madame Pompon' },
  { key: 'v5', name: 'Nino le boulanger' },
];

/** `pl` : nom au pluriel, pour les accords. */
export const CROPS: Record<Crop, { le: string; pl: boolean; syl: string; ripe: string; use: string; done: string }> = {
  wheat: { le: 'le blé', pl: false, syl: 'Le blé', ripe: 'mûr', use: 'Pour la farine et le pain', done: 'Récolte terminée ! Avec les grains de blé, on fait de la farine.' },
  radis: { le: 'les radis', pl: true, syl: 'Les ra·dis', ripe: 'prêts', use: 'À vendre au marché', done: 'Récolte terminée ! Le radis est le plus rapide du potager.' },
  tomate: { le: 'les tomates', pl: true, syl: 'Les to·ma·tes', ripe: 'mûres', use: 'À vendre au marché', done: 'Récolte terminée ! Une tomate mûre a pris beaucoup de soleil.' },
  citrouille: { le: 'les citrouilles', pl: true, syl: 'Les ci·trouilles', ripe: 'mûres', use: 'À vendre au marché', done: 'Récolte terminée ! Attention, ça roule !' },
  poireau: { le: 'les poireaux', pl: true, syl: 'Les poi·reaux', ripe: 'prêts', use: 'À vendre au marché', done: 'Récolte terminée ! Le froid ne leur fait pas peur.' },
};
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const Crop1 = (c: Crop) => cap(CROPS[c].le);
/** La consigne du moment, accordée avec ce qui pousse dans le champ. */
export function goalInfo(g: GoalId, c: Crop) {
  const { le, pl, ripe } = CROPS[c], Le = cap(le), base = GOALS[g];
  if (g === 'water') return { ...base, text: `${Le} ${pl ? 'ont' : 'a'} soif : arrose tout le champ.` };
  if (g === 'harvest') return { ...base, text: `${Le} ${pl ? 'sont' : 'est'} ${ripe} : sors la ${pl ? 'récolteuse' : 'moissonneuse'} !`, say: `${Le} ${pl ? 'sont' : 'est'} ${ripe} ! Touche la ${pl ? 'récolteuse' : 'moissonneuse'}, et récolte tout !` };
  if (g === 'wait') return { ...base, text: `${Le} ${pl ? 'poussent' : 'pousse'}. Promène-toi en attendant.`, say: `${Le} ${pl ? 'poussent' : 'pousse'} doucement. Promène-toi avec Patapouf !` };
  return base;
}
export const SEASONS: { name: string; now: string; arrive: string }[] = [
  { name: 'Le printemps', now: "C'est le printemps", arrive: "C'est le printemps ! Les arbres sont en fleurs. On peut semer des radis." },
  { name: "L'été", now: "C'est l'été", arrive: "C'est l'été ! Les journées sont longues. On peut semer des tomates." },
  { name: "L'automne", now: "C'est l'automne", arrive: "C'est l'automne ! Les feuilles changent de couleur. On peut semer des citrouilles." },
  { name: "L'hiver", now: "C'est l'hiver", arrive: "C'est l'hiver ! La neige protège la terre du froid. On peut semer des poireaux." },
];
export const WEATHER: Record<Weather, string> = {
  sun: 'Il y a du soleil : les plantes poussent plus vite.',
  cloud: 'Le ciel est couvert. Les nuages sont faits de minuscules gouttes.',
  rain: 'Il pleut ! La pluie arrose le champ à ta place.',
  wind: "Il y a du vent : c'est parfait pour faire tourner le moulin.",
  snow: 'Il neige ! Chaque étoile de neige a 6 branches.',
  rainbow: 'Un arc-en-ciel ! Il faut du soleil et de la pluie en même temps.',
};

export const GOALS: Record<GoalId, { syl: string; text: string; say: string }> = {
  plough: { syl: 'La·bou·rer', text: 'Prends la charrue et laboure tout le champ.', say: 'Touche la charrue, puis roule partout sur le champ !' },
  sow: { syl: 'Se·mer', text: 'Prends le semoir et sème ton champ.', say: 'Touche le semoir pour semer ton champ !' },
  water: { syl: 'Ar·ro·ser', text: 'Le blé a soif : arrose tout le champ.', say: "Les graines ont soif. Touche la citerne d'eau, et arrose partout !" },
  harvest: { syl: 'Ré·col·ter', text: 'Le blé est mûr : sors la moissonneuse !', say: 'Le blé est tout doré ! Touche la moissonneuse, et récolte tout !' },
  hens: { syl: 'Les pou·les', text: "Les poules t'attendent au poulailler.", say: "Les poules ont besoin de toi ! Suis la flèche jusqu'au poulailler." },
  eggs: { syl: 'Les œufs', text: 'Il y a des œufs à ramasser au poulailler.', say: 'Il y a des œufs au poulailler ! Va les ramasser.' },
  cow: { syl: 'Les va·ches', text: "Les vaches t'attendent à l'étable.", say: "Les vaches ont besoin de toi ! Suis la flèche jusqu'à l'étable." },
  sheep: { syl: 'Les mou·tons', text: "Les moutons t'attendent à la bergerie.", say: 'Les moutons ont besoin de toi ! Suis la flèche.' },
  pig: { syl: 'Les co·chons', text: "Les cochons t'attendent à la porcherie.", say: 'Les cochons ont besoin de toi ! Suis la flèche.' },
  craft: { syl: "L'a·te·lier", text: "Va à l'atelier : moulin, four et fromagerie.", say: "Suis la flèche jusqu'à l'atelier, pour fabriquer de bonnes choses !" },
  orders: { syl: 'Le cour·rier', text: 'Va voir les lettres des villageois.', say: 'Il y a du courrier ! Suis la flèche jusqu\'au panneau.' },
  market: { syl: 'Le mar·ché', text: 'Va vendre tes produits au marché.', say: "Suis la flèche jusqu'au marché, pour vendre tes produits !" },
  shop: { syl: 'La bou·tique', text: 'Tu as assez de sous pour un achat à la boutique.', say: 'Tu as des sous ! Va voir la boutique, ou garde-les pour plus tard.' },
  wait: { syl: 'Ça pous·se', text: 'Le blé pousse. Promène-toi en attendant.', say: 'Le blé pousse doucement. Promène-toi avec Patapouf !' },
};

export const TOOL_NAMES = {
  plough: 'la charrue Gratte-Gratte',
  sow: 'le semoir Pluie-de-Graines',
  water: 'la citerne Glouglou',
  harvest: 'la grosse machine Miam-Miam',
};
export const TOOL_WHY = {
  plough: "D'abord, on retourne la terre. Il faut la charrue !",
  sow: 'La terre est prête. Pour planter les graines, il faut le semoir !',
  water: "Les plantes ont soif. Il faut la citerne d'eau !",
  harvest: "C'est mûr ! Pour récolter, il faut la grosse machine Miam-Miam !",
};

export const STAGE_DONE = {
  plough: 'Champ labouré ! La terre est toute légère, les racines vont adorer.',
  sow: "Semé ! Chaque graine contient une minuscule plante qui attend de l'eau.",
  water: "Glouglou ! L'eau réveille les graines.",
};
export const GROW_LINES = [
  'Regarde ! La graine a fait une racine, puis une petite pousse verte.',
  'Les feuilles attrapent la lumière du soleil pour grandir.',
  'Les épis se remplissent de grains. Bientôt, ils seront dorés !',
];

export const JOKES = [
  'Que fait une poule sur un tracteur ? Une poule position !',
  "Le blé n'a pas besoin de coiffeur : il a déjà des épis !",
  'Le comble pour un tracteur ? Tomber en panne de rire !',
  'Ne raconte jamais une blague à un œuf : il se fendrait la coquille !',
  "Pourquoi l'épouvantail a gagné une médaille ? Il est resté planté là toute l'année !",
  "Patapouf a fait prout ! Ah non, c'était le moteur.",
  'Biscotte la souris a compté les grains de blé. Elle en a mangé la moitié !',
  "Ronchonne a souri aujourd'hui. Personne ne la croit.",
];
export const BRAVOS = ['Bravo !', 'Super !', 'Génial !', 'Tope là !', 'Youpi !', 'Bien joué !'];
export const pick = <T>(list: T[]): T => list[Math.floor(Math.random() * list.length)];

/** `animal` : l'achat ajoute un animal dans son enclos. Les 8 premiers sont sur la première page. */
export interface ShopItem { id: string; tex: string; name: string; price: number; paint?: string; animal?: { kind: Kind; id: string }; thanks: string }
export const SHOP: ShopItem[] = [
  { id: 'fleurs', tex: 'flowers', name: 'Les fleurs', price: 8, thanks: 'Les abeilles vont être contentes !' },
  { id: 'bleu', tex: 'tractor_blue', name: 'La peinture bleue', price: 12, paint: 'blue', thanks: 'Patapouf est tout bleu, comme une myrtille !' },
  { id: 'violet', tex: 'tractor_violet', name: 'La peinture violette', price: 12, paint: 'violet', thanks: 'Patapouf est violet, comme une aubergine !' },
  { id: 'epouvantail', tex: 'scarecrow', name: "L'épouvantail", price: 15, thanks: "Il s'appelle Jean-Paille. Il est très poli." },
  { id: 'poule', tex: 'hen_pompadour', name: 'La poule Pompadour', price: 20, animal: { kind: 'hen', id: 'pompadour' }, thanks: 'Pompadour arrive, avec sa brosse et ses bigoudis !' },
  { id: 'chien', tex: 'dog', name: 'Le chien Saucisse', price: 25, thanks: 'Saucisse va courir derrière ton tracteur !' },
  { id: 'mare', tex: 'pond', name: 'La mare aux canards', price: 30, thanks: 'Coin coin ! Le canard Plouf emménage.' },
  { id: 'moulin', tex: 'mill', name: 'Le moulin à vent', price: 40, thanks: 'Il tourne ! Il est magnifique.' },
  { id: 'cochon2', tex: 'pig_savonnette', name: 'Le cochon Savonnette', price: 22, animal: { kind: 'pig', id: 'savonnette' }, thanks: 'Savonnette arrive avec son bonnet de douche !' },
  { id: 'mouton2', tex: 'sheep_beatrice', name: 'La brebis Bêêê-atrice', price: 26, animal: { kind: 'sheep', id: 'beatrice' }, thanks: 'Bêêê-atrice arrive. Bouche-toi les oreilles !' },
  { id: 'vache2', tex: 'cow_boubou', name: 'La vache Boubou', price: 30, animal: { kind: 'cow', id: 'boubou' }, thanks: 'Boubou arrive. Chut, pas de papillons !' },
  { id: 'cochon3', tex: 'pig_tirebouchon', name: 'Le cochon Tirebouchon', price: 35, animal: { kind: 'pig', id: 'tirebouchon' }, thanks: 'Tirebouchon arrive en tortillant de la queue !' },
  { id: 'mouton3', tex: 'sheep_moumoute', name: 'Le mouton Moumoute', price: 40, animal: { kind: 'sheep', id: 'moumoute' }, thanks: 'Moumoute arrive. Attention, il ne voit rien !' },
  { id: 'vache3', tex: 'cow_zigzag', name: 'La vache Zigzag', price: 45, animal: { kind: 'cow', id: 'zigzag' }, thanks: 'Zigzag arrive. Enfin, elle essaie !' },
  { id: 'ruche', tex: 'ic_hive', name: 'La ruche', price: 30, thanks: 'Bzzz ! Les abeilles vont aider tes tomates et tes citrouilles.' },
];
