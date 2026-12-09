# Vite & Gourmand - front-end

Site du traiteur Julie et José, à Bordeaux.
C'est la partie qu'on voit dans le navigateur.

## Liens

| Quoi              | Lien          |
| ----------------- | ------------- |
| Site en ligne     | _à compléter_ |
| API en ligne      | _à compléter_ |
| Dépôt back-end    | https://github.com/maneevionda-sketch/vite-gourmand-back.git                      |
| Gestion de projet | _à compléter_ |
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

## Avec ou sans le back

| Mode         | On met quoi     |
| ------------ | --------------- |
| Avec le back | USE_API = true  |
| Sans le back | USE_API = false |

## Comptes de test

| Rôle                  | Email                    | Mot de passe         |
| --------------------- | ------------------------ | -------------------- |
| Administrateur (José) | admin@vite-gourmand.fr   | Admin!2026-vg        |
| Employé (Camille)     | employe@vite-gourmand.fr | Employe!2026-vg      |
| Utilisateur (Sophie)  | client@vite-gourmand.fr  | Client!2026-vg       |


## Parcours à tester

| Qui          | Il fait quoi                                                 |
| ------------ | ------------------------------------------------------------ |
| Visiteur     | Filtrer les menus, voir un menu, commander                   |
| Utilisateur  | S'inscrire, commander, voir ses commandes, donner un avis    |
| Employé      | Voir les commandes, changer les statuts, gérer les menus     |
| Admin        | Créer un employé, voir le graphique et le chiffre d'affaires |
| Contact      | Envoyer un message                                           |

## Routes

| Route | Elle sert à quoi                                    |
| -------------------------------- | ------------------------ |
| POST /auth/register, /auth/login | S'inscrire, se connecter |
| GET /menus                       | Voir les menus           |
| GET /menus/:id                   | Voir un menu             |
| POST /commandes                  | Commander                |
| GET /commandes/mes               | Voir mes commandes       |
| POST /avis                       | Donner un avis           |
| POST /contact                    | Envoyer un message       |
| GET /admin/stats/menus           | Voir le graphique        |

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
| router/ | Les routes             |
| pages/  | Les pages              |
| assets/ | scss, js, images, docs |

## Déploiement

| Étape | On fait quoi                                    |
| ----- | ----------------------------------------------- |
| 1     | Déployer le back d'abord                        |
| 2     | Dans api.js : USE_API = true + adresse de l'API |
| 3     | npm run sass                                    |
| 4     | npm start                                       |
| 5     | Tester en ligne                                 |

Hébergeur : _à compléter_
