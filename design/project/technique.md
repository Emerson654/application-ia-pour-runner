# Données et IA

Ce qu’il faut savoir avant de coder. Règles relues le 23 décembre 2026 sur les sites de Strava et de Google.

## Strava ne peut pas nourrir le coach

La politique de l’API Strava, en vigueur depuis le 1er juin 2026, interdit d’utiliser ses données pour faire fonctionner une application d’IA. Elle cite l’envoi dans le contexte d’un modèle, y compris pour des données dérivées ou anonymisées, et même avec l’accord de l’utilisateur (articles 5.3 et 5.10). Le cache est limité à sept jours (article 6.2).

- **Décision de design** : Apple Santé alimente le coach. Strava reste une option d’affichage, séparée de l’IA, et l’app le dit.
- **À confirmer** : comme Foulée est une app d’IA, demande l’accord de Strava avant de brancher même l’affichage. Sans réponse claire, on lance sans Strava.

Source : [politique de l’API Strava](https://www.strava.com/legal/api_policy).

## Apple Santé remplace Strava

- Les courses, le cœur, la variabilité, le sommeil, le poids et la VO₂ max viennent de HealthKit.
- HealthKit n’est accessible que depuis une app iPhone native. Un site web ou une app web ne peut pas le lire.
- Une montre d’une autre marque convient si son app écrit dans Apple Santé.
- Le reste passe par une capture lue par l’IA, avec vérification.

## Gemini gratuit : pour les tests seulement

- Pour une app proposée à des utilisateurs en Europe, en Suisse ou au Royaume-Uni, Google impose l’offre payante de l’API Gemini.
- Hors de ces pays, les contenus envoyés à l’offre gratuite peuvent servir à améliorer ses produits et être relus par des personnes.
- Google demande aussi que l’app s’adresse à des personnes de 18 ans ou plus, et exclut le conseil médical.
- Prévois un modèle interchangeable côté serveur, pour changer de fournisseur sans refaire l’app.

Source : [conditions de l’API Gemini](https://ai.google.dev/gemini-api/terms).

## Architecture proposée

| Partie | Rôle |
| --- | --- |
| App iPhone | Lit Apple Santé, affiche les pages, envoie les séances à la montre |
| Serveur | Garde le profil, la salle, le planning et les ressentis. Appelle l’IA. La clé n’est jamais dans l’app |
| Règles d’entraînement | Vérifient chaque plan avant affichage : hausse du volume limitée, jours de repos, pas de séance dure après une gêne |
| IA | Rédige le bilan, propose les changements, lit les captures. Répond dans un format fixe |
| Tâche du dimanche | À 18 h, prépare le bilan et le plan, puis envoie une notification |

## Ce que l’IA reçoit

- Les séances réalisées et prévues, avec allure, durée et zones.
- Le ressenti, les jambes, la gêne et le mot libre.
- Les tendances de cœur, de variabilité, de sommeil et de poids.
- L’objectif, les disponibilités et le matériel.
- Jamais le nom, l’adresse e-mail, le tracé GPS ni les données Strava.

Les données de santé demandent un accord explicite, séparé des conditions générales, et une suppression complète depuis Réglages.
