# Evently — Backend Laravel + MySQL

Ces fichiers se **copient par-dessus un projet Laravel neuf** (Laravel 11 ou plus récent ; Laravel 10 fonctionne aussi).
PHP ≥ 8.2 recommandé, MySQL 8 (ou MariaDB 10.6+), Composer, Node.js.

## 1. Créer le projet Laravel
```bash
composer create-project laravel/laravel evently-api
cd evently-api
php artisan install:api        # Laravel 11+ : installe Sanctum + routes/api.php (répondre "non" si on demande de migrer)
```
> Laravel 10 : Sanctum est déjà installé et `routes/api.php` existe, ignorez `install:api`.

## 2. Copier les fichiers de ce dossier dans `evently-api/`
Copiez `app/`, `config/`, `database/`, `routes/` à la racine du projet (acceptez de remplacer
`routes/api.php`, `app/Models/User.php` et `database/seeders/DatabaseSeeder.php`).

## 3. Base de données MySQL
```sql
CREATE DATABASE evently CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
Dans `.env` :
```env
APP_URL=http://127.0.0.1:8000
FRONTEND_URL=http://localhost:3000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=evently
DB_USERNAME=root
DB_PASSWORD=
```

## 4. Tables, données de base, compte administrateur
```bash
php artisan migrate
php artisan storage:link        # rend les photos téléversées accessibles via /storage
php artisan db:seed
php artisan evently:creer-admin admin@evently.ma --nom="Administrateur"   # mot de passe demandé en saisie masquée (12 car. min.)
php artisan serve                                                          # http://127.0.0.1:8000
```
`db:seed` crée 3 salles, 5 prestataires et, **en environnement local uniquement**, des comptes de démonstration
(mot de passe `Password123!`) : `organisateur@evently.test`, `organisateur2@evently.test`, `prestataire@evently.test`.
Il n'existe **aucune** inscription publique pour l'administrateur : seul `evently:creer-admin` (ou la base) le crée.

## 5. Frontend React
Remplacez le dossier `src/` par celui fourni, puis :
```bash
npm install axios react-router-dom@6
npm start                       # http://localhost:3000
```
Si l'API n'est pas sur `http://127.0.0.1:8000/api`, créez `.env` à la racine du frontend :
`REACT_APP_API_URL=http://mon-serveur/api` (redémarrez `npm start`).

| Espace | URL |
|---|---|
| Vitrine publique | `/` |
| Connexion organisateur | `/login/organisateur` |
| Connexion prestataire | `/login/prestataire` |
| Inscription | `/register` |
| Application organisateur / prestataire | `/app` |
| Connexion administration | `/admin/login` |
| Dashboard administration | `/admin/dashboard` (+ `/admin/salles`, `/admin/prestataires`, `/admin/evenements`, `/admin/organisateurs`) |

## 6. Schéma de la base
```
users(id, name, email, telephone, password, role[admin|organisateur|prestataire])
salles(id, nom, capacite, adresse, tarif)
prestataires(id, user_id? -> users, nom, service, telephone, tarif)
events(id, organisateur_id -> users, salle_id -> salles, titre, type, date, statut, nb_invites, budget_prevu)
event_prestataire(event_id, prestataire_id, confirme)          -- Many-to-Many
invites(id, event_id -> events, nom, email, statut_rsvp)
```
Relations : User 1—* Event (créateur) · Salle 1—* Event · Event *—* Prestataire · Event 1—* Invite (suppression en cascade) ·
User 1—0..1 Prestataire (profil). Une salle utilisée ne peut pas être supprimée (`restrictOnDelete`).
`budgetDepense` n'est pas stocké : il est calculé (salle + prestataires), donc toujours juste.

## 7. API REST (préfixe `/api`)
| Méthode | Route | Rôle |
|---|---|---|
| POST | `/register` | public (organisateur, prestataire) |
| POST | `/login/organisateur` · `/login/prestataire` | public — chaque espace n'accepte QUE son rôle |
| POST | `/admin/login` | public — n'accepte que le rôle admin |
| GET | `/public/apercu` | public — vitrine : salles, prestataires, compteurs (aucune donnée personnelle) |
| POST/GET | `/logout` · `/me` · `/donnees` | connecté (données filtrées selon le rôle) |
| GET POST PUT PATCH DELETE | `/evenements…` (+ `/statut`) | organisateur (les siens) · admin (tous, `?organisateurId=`) |
| POST PATCH DELETE | `/evenements/{id}/invites`, `/invites/{id}/envoyer\|reponse` | organisateur (les siens) · admin |
| POST | `/prestations/{event}/confirmer` | prestataire |
| POST | `/mon-profil` | prestataire — modifie UNIQUEMENT son propre profil (photo, description…) |
| GET | `/admin/statistiques` | admin |
| POST PUT DELETE | `/admin/salles`, `/admin/prestataires`, `/admin/organisateurs` | admin |

## 8. Sécurité mise en place
- **RBAC** : `RoleMiddleware` sur chaque groupe de routes ; le rôle est relu sur le serveur à chaque requête.
- **Espaces séparés** : `/login` refuse les comptes admin, `/admin/login` refuse tous les autres (même message : « Identifiants invalides »).
  Deux tokens distincts côté navigateur ; un organisateur qui tape `/admin/dashboard` est renvoyé vers `/admin/login`, et l'API répond **403** à ses appels `/api/admin/*`.
- **Pas d'inscription admin** ; `role` n'est jamais « fillable » ni lu depuis le client.
- **Sessions** : tokens Sanctum qui expirent (8 h admin, 24 h autres), révoqués à la déconnexion ; changer le mot de passe d'un compte le déconnecte.
- **Anti brute-force** : `throttle` sur login / inscription.
- **Validation côté serveur** (FormRequest) : capacité, disponibilité de la salle, budget, doublons d'invités, propriété des événements.
- **CORS** limité à `FRONTEND_URL`.
- En production : HTTPS, `APP_DEBUG=false`, pas de seed de démonstration.

## 9. Tests rapides (après `php artisan serve`)
```bash
# 1) un organisateur ne peut PAS appeler l'API admin  ->  403
TOKEN=$(curl -s -X POST http://127.0.0.1:8000/api/login/organisateur -H "Accept: application/json" -H "Content-Type: application/json" \
  -d '{"email":"organisateur@evently.test","password":"Password123!"}' | python3 -c "import sys,json;print(json.load(sys.stdin)['token'])")
curl -i http://127.0.0.1:8000/api/admin/statistiques -H "Accept: application/json" -H "Authorization: Bearer $TOKEN"

# 2) l'admin ne peut PAS se connecter via /login  ->  422 Identifiants invalides
curl -i -X POST http://127.0.0.1:8000/api/login/organisateur -H "Accept: application/json" -H "Content-Type: application/json" \
  -d '{"email":"admin@evently.ma","password":"..."}'
```
