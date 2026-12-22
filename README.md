# Vite & Gourmand - front-end

Site du traiteur Julie et José, à Bordeaux.
C'est la partie qu'on voit dans le navigateur.

## Liens

| Quoi              | Lien                                                                              |
| ----------------- | --------------------------------------------------------------------------------- |
| Site en ligne     | https://vite-gourmand-front-six.vercel.app                                        |
| API en ligne      | https://vite-gourmand-back-production.up.railway.app                              |
| Dépôt front-end   | https://github.com/maneevionda-sketch/vite-gourmand-front                         |
| Dépôt back-end    | https://github.com/maneevionda-sketch/vite-gourmand-back                          |
| Gestion de projet | https://trello.com/b/Pbu2uLdf/developpement-du-site-vite-gourmand                 |
| Maquette Figma    | https://www.figma.com/proto/ZkJjnfrUHe1b76mjhjsjln/Vite---Gourmand?node-id=3311-2 |

## Git

| Branche    | Elle sert à quoi    |
| ---------- | ------------------- |
| main       | Version finale      |
| develop    | Version qu'on teste |
| feature/...| Une nouveauté       |

Je fais comme ça :
1. Je me mets sur develop
2. Je crée ma branche feature/...
3. Je code et je teste
4. Je fusionne dans develop
5. Quand develop est bien testée, je fusionne dans main
6. Je supprime ma branche feature/...

Jamais feature/... directement dans main.

## Avec quoi c'est fait

| Outil            | Pourquoi              |
| ---------------- | --------------------- |
| HTML + Bootstrap | Pour la mise en page  |
| SCSS             | Pour les couleurs     |
| JavaScript       | Pour les filtres      |
| Express          | Pour afficher le site |

## Lancer en local

| Étape | On fait quoi  |
| ----- | ------------- |
| 1     | npm install   |
| 2     | npm run sass  |
| 3     | npm start     |

Puis ouvrir : http://localhost:3000

## Adresse de l'API et photos

L'adresse de l'API se choisit toute seule dans api.js :
sur localhost elle prend le back local, en ligne elle prend Railway.
Les photos des menus viennent de la base de données, servies par image.php.

## Comptes de test

| Rôle                  | Email                    |
| --------------------- | ------------------------ |
| Administrateur (José) | admin@vite-gourmand.fr   |
| Employé (Camille)     | employe@vite-gourmand.fr |
| Utilisateur (Sophie)  | client@vite-gourmand.fr  |


## Parcours à tester

| Qui          | Il fait quoi                                                 |
| ------------ | ------------------------------------------------------------ |
| Visiteur     | Filtrer les menus, voir un menu, commander                   |
| Utilisateur  | S'inscrire, commander, voir ses commandes, donner un avis    |
| Employé      | Voir les commandes, changer les statuts, gérer les menus     |
| Admin        | Créer un employé, voir le graphique et le chiffre d'affaires |
| Contact      | Envoyer un message                                           |

## Règles

| Règle        | C'est quoi                                                                       |
| ------------ | -------------------------------------------------------------------------------- |
| Mot de passe | 10 caractères, majuscule, minuscule, chiffre, caractère spécial                  |
| Réduction    | -10 % si 5 personnes de plus que le minimum                                      |
| Livraison    | Gratuite à Bordeaux, sinon 5 € + 0,59 €/km                                       |
| Statuts      | En attente → accepté → en préparation → en cours de livraison → livré → terminée |
| Matériel     | 600 € si pas rendu sous 10 jours ouvrés                                          |

## Dossiers

| Dossier | Il y a quoi            |
| ------- | ---------------------- |
| router/ | La navigation des pages|
| pages/  | Les pages              |
| assets/ | scss, js, images, docs |

## Déploiement

| Étape | On fait quoi                                              |
| ----- | --------------------------------------------------------- |
| 1     | Déployer le back d'abord (Railway)                        |
| 2     | Vérifier que api.js prend l'adresse de l'API en ligne     |
| 3     | Push sur main, Vercel déploie tout seul                   |
| 4     | Tester en ligne                                           |

Hébergeur : Vercel. Déploiement automatique à chaque push sur main.
