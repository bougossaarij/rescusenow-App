# Ambulance Service

Microservice gRPC de gestion des ambulances (création, disponibilité, localisation).
Il ne connaît pas les urgences : il manipule uniquement des ambulances.

## Prérequis

- Node.js 22
- PostgreSQL (conteneur `rescuenow-db`, voir `docker-compose.yml` à la racine)
- Un fichier `.env` à la racine du dépôt (modèle : `.env.example`)

## Démarrage

```powershell
docker compose up -d postgres      # depuis la racine du dépôt
cd services\ambulance
npm install
npm run migrate                    # crée la table ambulance.ambulances
```

Lancez une seule instance du serveur. `npm run dev` et `npm start` utilisent tous deux
le port gRPC `50052`; ne les exécutez pas simultanément.

Développement (rechargement automatique) :

```powershell
npm run dev
```

Ou, après compilation, démarrage de la version construite :

```powershell
npm run build
npm start
```

## Tests

| Commande | Contenu |
|---|---|
| `npm test` | Tests unitaires du service métier (sans base de données) |
| `npm run test:db` | Tests du repository sur PostgreSQL |
| `npm run test:e2e` | Tests de bout en bout (le serveur doit tourner) |

Pour les tests e2e, gardez le serveur lancé dans un terminal et exécutez la commande
de test dans un autre; ne démarrez pas une seconde instance.

## Contrat

Défini dans `proto/ambulance.proto` (package `rescuenow.ambulance.v1`).

| RPC | Rôle |
|---|---|
| CreateAmbulance | Crée une ambulance (statut initial OFFLINE) |
| GetAmbulanceById | Lit une ambulance |
| ListAmbulances | Liste, avec filtre optionnel par statut |
| GetAvailableAmbulances | Liste des ambulances AVAILABLE |
| UpdateAmbulance | Modifie nom, immatriculation, équipe |
| DeleteAmbulance | Supprime (refusé si BUSY) |
| UpdateAmbulanceStatus | Change la disponibilité (transitions contrôlées) |
| UpdateAmbulanceLocation | Enregistre la dernière position connue |

## Règles de changement de statut

| Vers | Depuis |
|---|---|
| BUSY | AVAILABLE uniquement |
| AVAILABLE | OFFLINE, BUSY, AVAILABLE |
| OFFLINE | AVAILABLE, OFFLINE |

Le changement est un seul `UPDATE` conditionnel : deux affectations simultanées de la
même ambulance ne peuvent pas réussir toutes les deux.

## Codes d'erreur gRPC

| Code | Signification |
|---|---|
| 3 INVALID_ARGUMENT | Donnée invalide (nom vide, UUID incorrect, coordonnées hors limites) |
| 5 NOT_FOUND | Ambulance inconnue |
| 6 ALREADY_EXISTS | Immatriculation déjà utilisée |
| 9 FAILED_PRECONDITION | Transition interdite, ou suppression d'une ambulance BUSY |
| 13 INTERNAL | Erreur inattendue (détail dans les journaux du serveur) |

## Architecture

```
src/
├── config/        lecture des variables d'environnement
├── db/            connexion PostgreSQL et outil de migration
├── domain/        types métier et erreurs
├── repositories/  requêtes SQL (seule couche qui contient du SQL)
├── services/      règles métier et validation
├── grpc/          handlers, conversions contrat/domaine, erreurs gRPC
└── server.ts      point d'entrée
migrations/        scripts SQL versionnés
tests/             tests de la base et de bout en bout
```
