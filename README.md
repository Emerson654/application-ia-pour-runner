# Foulée

App iPhone de coaching de course à pied, faite pour une seule personne. Pas de serveur : tout est sur le téléphone. Design : proposition A, Horizon.

![Aperçu de l’app, avec des données de test](docs/apercu.png)

## Installer sur l'iPhone, avec un Mac

Branche l'iPhone, puis **double-clique sur `Installer.command`**. Pour s'en passer ensuite : iPhone branché, coche « Afficher cet iPhone lorsqu'il est connecté au Wi-Fi » dans le Finder. Il fabrique l'app, la signe et l'installe. Il récupère d'abord la dernière version sur GitHub : relance-le pour chaque mise à jour, les données de l'app restent.

Il faut Xcode, Node.js 22, CocoaPods et un compte Apple Developer payant connecté dans Xcode. Si l'iPhone est plus récent que Xcode, le script ouvre une fois la page d'Apple où l'ajouter, avec son numéro déjà copié.

## Sans Mac, avec Expo

Il faut un compte Apple Developer payant, un compte Expo gratuit (expo.dev), ainsi que Node.js 22 et Git sur un ordinateur, Windows compris.

1. Récupère le code avec Git (le ZIP de GitHub ne suffit pas, l'outil d'Expo a besoin de Git) :

   ```bash
   git clone https://github.com/Emerson654/application-ia-pour-runner.git
   ```

   ```bash
   cd application-ia-pour-runner
   ```

   ```bash
   npm install
   ```

2. Connecte ton compte Expo :

   ```bash
   npx eas-cli@latest login
   ```

3. Crée le projet Expo (une seule fois) :

   ```bash
   npx eas-cli@latest init
   ```

4. Enregistre l'iPhone. La commande donne un lien à ouvrir **sur le téléphone de la personne** :

   ```bash
   npx eas-cli@latest device:create
   ```

5. Fabrique l'app. Expo demande ton identifiant Apple, puis crée les certificats tout seul :

   ```bash
   npx eas-cli@latest build --platform ios --profile papa
   ```

6. À la fin, ouvre le lien d'installation sur l'iPhone. Si iOS le demande, active le mode développeur : Réglages, Confidentialité et sécurité, Mode développeur.

Si l'identifiant `fr.foulee.coachrun` est déjà pris, change `bundleIdentifier` dans `app.json`. L'autorisation d'installation expire au bout d'un an : relance l'étape 5. Les données restent si tu installes par-dessus.

## Premier lancement

1. **Questionnaire** : objectif, jours, sensation, salle, corps.
2. **Apple Santé** : touche « Relier », puis accepte tout.
3. **Strava** : touche « Connecter » et suis les trois étapes. Toutes les activités du compte s'affichent dans l'app. On retrouve cette page dans Réglages, partie Sources.
4. **Historique pour le coach** : touche « Ajouter », l'app ouvre la page où demander l'archive du compte. Ne touche pas à la suppression du compte, sur la même page. Quand l'e-mail arrive, importe le ZIP au même endroit : le coach réécrit alors la semaine tout seul.
5. **IA du coach** : au choix. OpenRouter est gratuit, sans carte bancaire (50 demandes par jour) : crée une clé sur [openrouter.ai](https://openrouter.ai/settings/keys) et colle-la. Claude, Gemini, OpenAI, Mistral et toute API compatible avec celle d'OpenAI marchent aussi. L'IA écrit alors la première semaine. Sans clé, l'app ne montre aucun planning.
6. Dans l'app Strava, active « Envoyer vers Santé » pour les prochaines courses.

## Comment ça marche

| Sujet | Où | Ce que ça fait |
| --- | --- | --- |
| IA | `src/services/ia/` | Deux protocoles (Claude, et « chat completions » pour toutes les autres). Pour ajouter un service : une ligne dans `fournisseurs.ts` |
| Coach | `src/services/coach.ts` | L'IA écrit chaque planning, répond, retient, fait le bilan du dimanche et lit les captures |
| Séances | `src/logique/moteur.ts` | Met en forme ce que l'IA écrit et liste les points qu'elle doit relire |
| Apple Santé | `src/services/sante.ios.ts` | Courses, cœur, sommeil, poids, VO₂ max |
| Archive Strava | `src/logique/archive.ts`, `src/logique/traces.ts` | Lit toutes les stats du compte : résumé, puis chaque fichier FIT, GPX ou TCX (temps au kilomètre, zones, meilleurs temps). Le tracé GPS n'est pas gardé |
| Connexion Strava | `src/services/strava.ts`, `src/app/strava.tsx` | Toutes les activités du compte, en affichage seulement, voir ci-dessous |
| Montre | `src/logique/montre.ts` | Fichier `.workout` pour l'Apple Watch |

**Qui décide.** L'IA écrit tout le planning, d'après le questionnaire, l'historique complet et ce que la personne a dit. L'app n'invente et ne corrige aucune séance. S'il y a un doute (séance dure malgré une gêne, forte hausse, jour non disponible), elle demande une seule relecture à l'IA, qui garde le dernier mot.

**Ce que dit la personne** vaut pour la suite. « 6:00, c'est trop lent » devient une allure retenue, appliquée aux séances prévues et aux suivantes. Tout se voit et s'annule dans « Ce que le coach retient ». Ses messages des quatre derniers mois accompagnent aussi chaque nouveau planning.

**Tokens et vie privée.** L'historique complet n'est envoyé que pour le premier planning (ou quand il s'enrichit) ; ensuite, l'IA reçoit son résumé et les douze derniers mois. Avec OpenRouter, l'app préfère un modèle gratuit dont l'hébergeur ne garde rien (`zdr`), sinon un hébergeur qui n'apprend pas avec les données. Si ce modèle est saturé ou disparaît, elle passe au suivant, gratuit aussi, et refait un tour si besoin. Un interrupteur permet d'accepter aussi les modèles gratuits qui gardent les données : non par défaut. Avec Claude : effort faible et consignes en cache.

**Dimanche.** Rappel à 18 h. Le bilan se prépare à l'ouverture de l'app, ou avant si iOS laisse tourner la tâche de fond. Sans validation, la semaine proposée s'applique lundi. Sans réseau, l'app le dit et propose de réessayer.

**Strava et l'IA.** Le [règlement de l'API Strava](https://www.strava.com/legal/api_policy) (articles 3.5 et 5.3) interdit de fournir ses données à une IA, directement ou par une base intermédiaire, même pour un usage personnel. La clé sert donc à afficher les activités. Le coach lit les stats Strava par l'archive du compte, par Apple Santé et par les captures d'écran. La voie officielle pour les abonnés (Strava MCP) est permise avec sa propre IA, mais Strava refuse l'inscription directe de cette app (essai du 23 décembre 2026). Piste à essayer : connecter Strava dans un coffre (« Vault ») de Claude Console, puis passer par Managed Agents. Un test vérifie cette séparation.

**Clés.** Elles sont dans le Trousseau de l'iPhone, jamais dans le code.

## Vérifier le code

```bash
npm run verifier
```

Le parcours complet dans un navigateur (il faut Playwright) :

```bash
npx expo export -p web --output-dir dist && node tests/e2e/parcours.cjs dist captures
```

## Maquettes

`design/` contient les sources des trois propositions de design et du système de design (jetons, icônes, salle, composants). Les scripts de `design/outils/` ont servi à les générer et contiennent des chemins propres à la session d’origine.
