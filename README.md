# Les Copains de Trèfle-sur-Mare

Jeu de ferme éducatif en français, pour deux enfants de 6 et 8 ans.

- `npm run telephone` : construit le jeu et l'ouvre sur le Wi-Fi, avec un QR code à scanner
- `npm run dev` : version de développement sur http://localhost:5173
- `npm test` : vérifie les calculs et les règles

Le code : `src/core` (règles, textes, voix, sons, sauvegarde), `src/art` (dessins), `src/scenes` (écrans).
Les 4 étapes sont faites. Version 1.0.4.

Jouer : https://estatofa-cloud.github.io/trefle-sur-mare/ (version en ligne : le contenu de `dist`, sur la branche `gh-pages`)

La sauvegarde du téléphone est liée à l'adresse du jeu : toujours l'ouvrir avec la même (en ligne ou QR code, pas les deux).

## Espace parents
Le cadenas de l'écran « Qui joue ? », puis un calcul : progrès par compétence, niveau, défis, temps de jeu par jour, sons, remise à zéro. Le temps est compté par enfant. Une activité commencée peut se finir (3 minutes au plus), puis les animaux vont se coucher.

## Jouer hors ligne
`npm run build` fabrique le dossier `dist`, à déposer tel quel sur un hébergement **https** (un sous-dossier convient). `vite.config.ts` y écrit `sw.js`, qui copie le jeu et la voix sur l'appareil à la première visite (environ 23 Mo). Une nouvelle version s'installe à la réouverture du jeu. Sur l'adresse Wi-Fi du Mac (http), les navigateurs interdisent cette copie : le Mac doit rester allumé.

## La voix
Les phrases sont enregistrées dans `public/voix`. Un texte modifié ou ajouté dans le jeu doit être réenregistré : `scripts/voix/phrases.mjs` dresse la liste, `enregistrer.py` la fait dire, `controler.py` la réécoute et `assembler.py` fabrique les fichiers du jeu (`paquets` pour tout refaire, `ajouter` pour quelques phrases de plus). En attendant, la voix de l'appareil prend le relais. Les prises d'origine, la liste et le modèle de voix (`lente80.wav`) sont dans `enregistrement-en-cours`.
