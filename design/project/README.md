Foulée est l’app iPhone d’un coureur et de son coach IA. Elle répond d’abord à une question : qu’est-ce que je fais aujourd’hui ? Tout le reste se trouve un geste plus loin.

L’app se lit comme une piste sous le ciel : le ciel en haut, le sol en bas, et la courbe de forme comme horizon entre les deux.

## Voix

- Tutoie. Phrases courtes, présent, verbes simples : « Tu dois pouvoir parler sans t’essouffler. »
- Donne la conclusion avant le chiffre : « Tu cours plus vite sans forcer », puis la courbe.
- Reste calme. Pas de point d’exclamation, pas d’emoji, pas de superlatif, pas de culpabilité après une séance manquée.
- Écris les nombres à la française : `7,4 km`, `6:05 /km`, `7 h 24`, avec une espace insécable avant l’unité.
- Le coach dit « je » et explique ses choix en une phrase : « Je l’ai noté. Je te propose d’alléger samedi. »

## Couleur

- `fond` est le sol de toutes les pages. `surface` porte les listes, les cartes et les champs. Une carte ne contient jamais une autre carte.
- `ciel` descend vers `ciel-clair` en haut des pages du jour, de séance et d’accueil. Une seule zone de ciel par page, jamais dans une carte.
- `piste` est l’accent : une action principale par page, le point du jour, la courbe, les liens. Son texte est `sur-piste`.
- `piste-douce` marque ce qui est sélectionné. Le texte dessus reste en `encre`.
- Chaque type de séance a sa couleur (`s-facile`, `s-seuil`, `s-renfo`, `s-fractionne`, `s-longue`) et toujours son icône. La couleur seule ne suffit jamais.
- Les zones cardiaques vont de `zone-1` à `zone-5` : plus c’est intense, plus la piste est dense.
- Le thème sombre est la même scène de nuit. Il suit le réglage de l’iPhone : l’app n’a pas de réglage de thème.

## Typographie

- Funnel Display (`grand-titre`, `titre-1`, `titre-2`, `chiffre`, `chiffre-xl`) pour les titres et les chiffres.
- La police du système iOS (`corps`, `corps-fort`, `detail`, `note`) pour tout le reste. Ne l’embarque pas, utilise celle de l’appareil.
- Le corps fait 17 px. Rien sous 13 px, sauf `onglet` à 11 px.
- En production, relie chaque style à Dynamic Type et vérifie les pages en taille d’accessibilité.

## Espace et formes

- Marge d’écran `esp-5`, `esp-8` entre deux sections. En cas de doute, enlève un élément plutôt que de resserrer.
- `r-l` pour les cartes et les listes, `r-m` pour les boutons, `r-plein` pour les puces et la barre du coach.
- Pas d’ombre dans le contenu. `flotte` et `verre` sont réservés à la barre du coach et aux onglets, comme le Liquid Glass d’iOS.
- Zone tactile de 44 px au minimum.
- Focus clavier : anneau `piste` de 3 px, à 2 px du contrôle.

## Courbes

- Page Aujourd’hui : une seule courbe, `Horizon`. Elle montre de vraies valeurs, le prévu en pointillé.
- Page Santé : une seule courbe à la fois, avec la zone habituelle. Toucher une tuile change la courbe.
- Page Données : une question par carte, la réponse en titre, les valeurs exactes derrière « Valeurs ».
- Jamais deux échelles sur un même graphique.

## Coach

- Présent partout : `BarreCoach` au-dessus des onglets, bouton dans les pages de détail.
- Il s’appelle « Coach IA » et ce qu’il produit est signalé : « Planning proposé par une IA ».
- Il propose, la personne décide. Tout changement passe par `Proposition`, avec Accepter, Garder l’original, puis Annuler.
- Une valeur lue sur une capture est vérifiée avant d’être ajoutée.
- En cas de gêne : repos, puis médecin ou kiné si elle dure. Jamais de diagnostic, jamais d’avis médical.

## Salle

- `Salle` se construit à partir du questionnaire. Le nombre d’haltères et la taille des disques suivent les kilos déclarés.
- Le coach n’utilise que le matériel présent dans la salle.
- Pendant une séance de renfo, `focus` éclaire la pièce utilisée.

## Icônes et images

- Icônes maison : grille de 24, trait de 1,75, bouts ronds, composant `Icone`. Pas d’emoji.
- L’effort se dessine en pentes (`Pente`), pas en visages.
- Mouvement : une pièce se pose dans la salle en 0,4 s. Rien ne bouge quand l’iPhone réduit les animations.
- Pour les boutons officiels de Strava et d’Apple, utilise leurs fichiers d’origine. Ce système n’en contient pas et ne les redessine pas.

## Utiliser les fichiers

- Charge `tokens.css`, puis `components/bundle.css`, React 18 et `components/bundle.js`. Les composants sont dans `window.Foulee`.
- `Foulee.Exemple` contient les données fictives des aperçus. Ne les livre pas en production.
- Pour forcer un thème sur une zone, pose `data-theme="light"` ou `data-theme="dark"`.
