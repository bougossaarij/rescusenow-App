# RescueNow – Smart Emergency Response System

Plateforme intelligente de gestion des urgences : application mobile (Flutter),
tableau de bord Web (React) et microservices (Node.js / gRPC).

> Projet universitaire réalisé à deux développeurs.

## Base de données locale

Le projet utilise une seule base PostgreSQL, `rescuenow`. Chaque microservice
dispose de son propre schéma dans cette base :

- `emergency`
- `ambulance`
- `dispatch`

Le service Emergency stocke ses urgences dans `emergency.emergencies`.

### Démarrage

Depuis la racine du dépôt, créez votre fichier de configuration local :

```powershell
Copy-Item .env.example .env
```

Modifiez `DB_PASSWORD` dans `.env` avec le mot de passe PostgreSQL voulu, puis
démarrez la base :

```powershell
docker compose up -d postgres
```

Docker initialise la base et ses schémas lors de la première création du volume.
Le service Emergency crée également sa table au démarrage si elle n'existe pas.
Ne modifiez pas le mot de passe dans `.env` sans mettre à jour le rôle PostgreSQL
correspondant.

### Démarrer le service Emergency

Le service charge son fichier `.env` depuis son répertoire. Copiez-y la
configuration locale, puis lancez le service :

```powershell
Copy-Item .env services\emergency\.env
Set-Location services\emergency
npm run dev
```

Le service gRPC écoute par défaut sur le port `50051`.

### Démarrer AuthService

AuthService utilise le schéma `auth` de la base `rescuenow`. Depuis la racine
du dépôt, placez-vous dans son répertoire. Toutes les commandes npm ci-dessous
doivent être exécutées depuis `services\auth` :

```powershell
Set-Location services\auth
Copy-Item .env.example .env
```

Renseignez `DB_PASSWORD` avec le mot de passe PostgreSQL local et générez une
clé JWT privée d'au moins 32 octets :

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
```

Placez la valeur générée dans `JWT_HS256_SECRET` du fichier `.env` à la racine
du dépôt, puis lancez le service :

```powershell
npm install
npm test
npm run build
npm start
```

AuthService écoute par défaut en gRPC sur `127.0.0.1:50054`. Le transport n'a
pas encore TLS : ne l'exposez pas sur un réseau. `Register` et `Login` sont
implémentés, ainsi que `GetProfile` et `CreateUser`; `Logout` et
`UpdateProfile` restent à développer. L'inscription attribue le rôle `CITIZEN`;
Register et Login retournent un JWT d'accès de courte durée.

Les appels protégés transmettent `authorization: Bearer <JWT>` en métadonnées
gRPC. `GetProfile` n'accepte que l'identifiant du sujet du JWT; `CreateUser`
est réservé au rôle `ADMIN`. `Register` et `Login` sont publics. Les rôles
doivent provenir du token vérifié, jamais d'une valeur de rôle fournie par le
client. Les rôles gérés sont `CITIZEN`, `DISPATCH`, `AMBULANCE` et `ADMIN`.

## Protobuf et tests Emergency

Les enums `EmergencyType` et `EmergencyStatus` sont définis dans
`proto/common.proto` et réutilisés par `proto/emergency.proto`, afin de conserver
une définition partagée entre les services.

Avec PostgreSQL et le service Emergency démarrés, lancez le test de mise à jour
du statut depuis `services\emergency` :

```powershell
npx tsx tests\updateStatus.client.ts
```

Ce client de test crée une urgence et vérifie les transitions de statut, dont
l'affectation d'une ambulance et la résolution de l'urgence.

### Tester le suivi en temps réel entre deux instances

Dans deux terminaux PowerShell, depuis `services\emergency`, démarrez deux
instances sur des ports différents :

```powershell
$env:PORT='50051'
npm run dev
```

```powershell
$env:PORT='50052'
npm run dev
```

Dans un troisième terminal, toujours depuis `services\emergency`, lancez le test
qui observe l'urgence sur la première instance et modifie son statut via la
seconde :

```powershell
$env:WATCH_SERVICE_ADDR='localhost:50051'
$env:UPDATE_SERVICE_ADDR='localhost:50052'
npx tsx tests\watchEmergencies.client.ts
```

Le flux envoie l'état courant à l'abonnement, puis les mises à jour diffusées par
PostgreSQL `LISTEN/NOTIFY`. Après une reconnexion de l'écoute PostgreSQL, le
service renvoie l'état le plus récent; les changements intermédiaires survenus
pendant une coupure ne sont pas conservés comme historique d'événements.