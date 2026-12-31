/** Le Carnet du fermier : 32 autocollants, chacun avec une vraie info. */
import type { Profile } from './state';

export interface Sticker { id: string; tex: string; title: string; /** Phrase courte, lue aux petits. */ petit: string; /** Version à lire, plus riche. */ grand: string; how: string }
export const PAGES: { icon: string; syl: string; title: string; list: Sticker[] }[] = [
  { icon: 'ic_leaf', syl: 'Les plan·tes', title: 'Les plantes', list: [
    { id: 'graine', tex: 'ic_root', title: 'La graine', petit: 'Dans une graine, il y a une toute petite plante qui dort.', grand: "Dans une graine dort une minuscule plante, avec son goûter pour les premiers jours. La racine sort toujours en premier : elle va boire l'eau du sol.", how: 'Sème ton champ.' },
    { id: 'feuille', tex: 'ic_leaf', title: 'La feuille', petit: 'Les feuilles cuisinent avec la lumière du soleil.', grand: "Les feuilles sont des cuisines ! Avec de la lumière, de l'eau et de l'air, elles fabriquent le sucre qui nourrit toute la plante.", how: 'Regarde ton champ pousser.' },
    { id: 'ble', tex: 'sack_wheat', title: 'Le blé', petit: 'Un seul grain de blé peut donner des dizaines de grains.', grand: "Un seul épi de blé porte des dizaines de grains. En vrai, on sème souvent le blé en automne, et on le récolte seulement l'été suivant. Ici, il est très pressé !", how: 'Récolte du blé.' },
    { id: 'radis', tex: 'radis', title: 'Le radis', petit: 'Le radis pousse caché sous la terre, en un mois.', grand: 'Le radis est un champion de vitesse : il est prêt en un mois environ. La partie rose que tu croques pousse cachée dans la terre.', how: 'Récolte des radis au printemps.' },
    { id: 'tomate', tex: 'tomate', title: 'La tomate', petit: 'La tomate est un fruit ! Elle a des graines dedans.', grand: "Pour les savants, la tomate est un fruit, parce qu'elle vient d'une fleur et contient des graines. Pour les cuisiniers, c'est un légume !", how: 'Récolte des tomates en été.' },
    { id: 'citrouille', tex: 'citrouille', title: 'La citrouille', petit: 'Une citrouille géante peut peser plus lourd qu\'une vache.', grand: "Les citrouilles géantes des concours dépassent 1 000 kilos. C'est plus lourd qu'une vache !", how: 'Récolte des citrouilles en automne.' },
    { id: 'poireau', tex: 'poireau', title: 'Le poireau', petit: "Le poireau n'a pas peur du froid. Il passe l'hiver dehors.", grand: "Le bas du poireau est blanc parce qu'il pousse sous la terre, sans lumière. Et il n'a pas peur du gel : on le récolte même en hiver.", how: 'Récolte des poireaux en hiver.' },
    { id: 'abeille', tex: 'ic_bee', title: "L'abeille", petit: 'Les abeilles aident les fleurs à devenir des fruits.', grand: "En cherchant son repas, l'abeille transporte une poudre, le pollen, de fleur en fleur. Grâce à elle, les fleurs deviennent des tomates, des pommes ou des citrouilles.", how: 'Achète la ruche, puis touche une abeille.' },
  ] },
  { icon: 'ic_cow', syl: 'Les a·ni·maux', title: 'Les animaux', list: [
    { id: 'poule', tex: 'hen_fusee', title: 'La poule', petit: 'La poule est de la famille des dinosaures !', grand: 'Tous les oiseaux descendent de dinosaures. La poule est donc une lointaine cousine du tyrannosaure !', how: 'Occupe-toi de toutes les poules.' },
    { id: 'oeuf', tex: 'egg', title: "L'œuf", petit: "La coquille de l'œuf laisse passer l'air.", grand: "La coquille d'un œuf est percée de milliers de trous minuscules. Ils laissent passer l'air, pour que le poussin puisse respirer.", how: 'Ramasse des œufs.' },
    { id: 'vache', tex: 'cow_duchesse', title: 'La vache', petit: 'La vache mâche son repas deux fois.', grand: "La vache avale l'herbe, puis la fait remonter pour la mâcher encore : elle rumine. Son estomac a quatre parties !", how: 'Occupe-toi des vaches.' },
    { id: 'mouton', tex: 'sheep_nuage', title: 'Le mouton', petit: 'Le mouton reconnaît la tête de ses copains.', grand: "Des savants ont montré qu'un mouton peut reconnaître une cinquantaine de copains rien qu'à leur visage, et s'en souvenir pendant deux ans.", how: 'Occupe-toi des moutons.' },
    { id: 'cochon', tex: 'pig_gadoue', title: 'Le cochon', petit: 'La boue protège le cochon du soleil.', grand: 'Le cochon transpire très peu. La boue le rafraîchit et protège sa peau du soleil. Il est aussi très malin : il peut apprendre son prénom.', how: 'Occupe-toi des cochons.' },
    { id: 'canard', tex: 'ic_duck', title: 'Le canard', petit: 'Le canard ne se mouille pas : ses plumes repoussent l\'eau.', grand: "Avec son bec, le canard étale sur ses plumes une huile fabriquée par son corps. L'eau glisse dessus : il reste au sec.", how: 'Achète la mare aux canards.' },
    { id: 'chien', tex: 'dog', title: 'Le chien', petit: 'Le chien sent beaucoup mieux que toi.', grand: 'Le nez de chaque chien a un dessin unique, comme tes empreintes de doigts. Et il sent les odeurs beaucoup, beaucoup mieux que nous.', how: 'Achète le chien Saucisse.' },
    { id: 'ver', tex: 'ic_worm', title: 'Le ver de terre', petit: "Le ver de terre n'a pas d'yeux. Il aide les plantes.", grand: "Le ver de terre n'a ni yeux ni oreilles. En creusant ses tunnels, il fait entrer l'air et l'eau dans la terre. Les plantes l'adorent !", how: 'Laboure avec du compost.' },
  ] },
  { icon: 'ic_wx_rainbow', syl: 'Le ciel', title: 'Le ciel et les saisons', list: [
    { id: 'saison0', tex: 'ic_season0', title: 'Le printemps', petit: 'Au printemps, les bourgeons s\'ouvrent et les jours grandissent.', grand: 'Au printemps, le jour devient plus long que la nuit. Il fait plus doux : les bourgeons s\'ouvrent et beaucoup d\'animaux ont leurs petits.', how: 'Joue au printemps.' },
    { id: 'saison1', tex: 'ic_season1', title: "L'été", petit: 'En été, le soleil se couche très tard.', grand: "Le jour le plus long de l'année tombe autour du 21 juin : c'est le début de l'été. Après, les jours raccourcissent tout doucement.", how: "Attends l'été : une récolte, une saison." },
    { id: 'saison2', tex: 'ic_season2', title: "L'automne", petit: 'En automne, les feuilles changent de couleur et tombent.', grand: "En automne, l'arbre reprend le vert de ses feuilles. Le jaune, lui, était déjà là, bien caché derrière !", how: "Attends l'automne : une récolte, une saison." },
    { id: 'saison3', tex: 'ic_season3', title: "L'hiver", petit: "En hiver, l'arbre n'est pas mort : il se repose.", grand: "En hiver, l'arbre sans feuilles n'est pas mort : il vit au ralenti. Ses bourgeons sont déjà prêts pour le printemps.", how: "Attends l'hiver : une récolte, une saison." },
    { id: 'pluie', tex: 'ic_wx_rain', title: 'La pluie', petit: "L'eau de la pluie vient surtout de la mer !", grand: "L'eau de la mer monte dans l'air, devient nuage, puis pluie, puis rivière, et retourne à la mer. Les dinosaures ont bu la même eau que toi !", how: 'Attends la pluie.' },
    { id: 'neige', tex: 'ic_wx_snow', title: 'La neige', petit: 'Une étoile de neige a 6 branches. Compte-les !', grand: "Les belles étoiles de neige ont 6 branches. Sous la neige, la terre est protégée du grand froid, comme sous une couette.", how: "Attends qu'il neige, en hiver." },
    { id: 'vent', tex: 'ic_wx_wind', title: 'Le vent', petit: "Le vent, c'est de l'air qui court.", grand: "Le vent, c'est de l'air qui se déplace. Il fait tourner les moulins, et il transporte des graines, comme celles du pissenlit.", how: 'Attends un jour de vent.' },
    { id: 'arc', tex: 'ic_wx_rainbow', title: "L'arc-en-ciel", petit: "Soleil et pluie ensemble : voilà l'arc-en-ciel !", grand: "Les gouttes de pluie séparent la lumière du soleil en couleurs. Pour voir un arc-en-ciel, mets le soleil dans ton dos.", how: 'Regarde bien après la pluie.' },
  ] },
  { icon: 'bread', syl: 'À la mai·son', title: 'De la ferme à la maison', list: [
    { id: 'lait', tex: 'milk', title: 'Le lait', petit: 'La vache fait du lait pour nourrir son veau.', grand: "Une vache a du lait seulement après avoir eu un veau. Avec le lait, on fait du beurre, des yaourts et plus de mille fromages !", how: 'Trais les vaches.' },
    { id: 'farine', tex: 'flour', title: 'La farine', petit: 'La farine, c\'est du blé écrasé.', grand: "Pour faire de la farine, on écrase des grains. Il y a 10 000 ans, on le faisait déjà à la main, entre deux pierres.", how: 'Fais tourner le moulin.' },
    { id: 'pain', tex: 'bread', title: 'Le pain', petit: 'Le pain est plein de petites bulles.', grand: "Les trous du pain sont des bulles ! Elles sont fabriquées par la levure, un être vivant si petit qu'il faut un microscope pour le voir.", how: 'Cuis du pain au four.' },
    { id: 'fromage', tex: 'cheese', title: 'Le fromage', petit: 'Il faut beaucoup de lait pour un fromage.', grand: 'Il faut 10 à 12 litres de lait pour faire 1 kilo de fromage dur. Cela fait une douzaine de bouteilles !', how: 'Fais du fromage.' },
    { id: 'laine', tex: 'wool', title: 'La laine', petit: 'Ton pull en laine a poussé sur un mouton.', grand: "La laine garde l'air prisonnier entre ses poils frisés. C'est cet air qui te tient chaud dans ton pull !", how: 'Tonds les moutons.' },
    { id: 'tri', tex: 'bin_recycle', title: 'Le recyclage', petit: 'Une vieille bouteille en verre peut devenir une bouteille neuve.', grand: 'Le verre se recycle encore et encore : on le fait fondre, et une vieille bouteille devient une bouteille toute neuve.', how: 'Trie les déchets des cochons.' },
    { id: 'tirelire', tex: 'ic_piggy', title: 'La tirelire', petit: "Garder des sous, c'est préparer un plus grand achat.", grand: "Économiser, c'est garder ses sous pour un achat plus grand. Autrefois, dans certains pays, on payait avec des coquillages !", how: 'Achète quelque chose à la boutique.' },
    { id: 'courrier', tex: 'ic_orders', title: 'Le courrier', petit: 'Avant, des pigeons portaient les lettres.', grand: "Autrefois, des pigeons voyageurs portaient les messages. Ils savent retrouver leur maison à des centaines de kilomètres.", how: 'Livre une commande du village.' },
  ] },
];
export const STICKERS = PAGES.flatMap((p) => p.list);
export const sticker = (id: string) => STICKERS.find((s) => s.id === id)!;

/** Ajoute un autocollant ; vrai seulement la première fois. */
export function earn(p: Profile, id: string): boolean {
  if (p.stickers.includes(id)) return false;
  p.stickers.push(id);
  p.fresh.push(id);
  return true;
}
