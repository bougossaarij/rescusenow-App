# Dispatch Service

Le Dispatch Service possède uniquement les affectations du schéma PostgreSQL
`dispatch`. Les urgences et les ambulances restent la propriété de leurs
services respectifs et sont consultées ou mises à jour par gRPC.

## Préparation et démarrage

Depuis `services/dispatch` :

```powershell
npm install
npm run migrate
npm run dev
```

Le service lit le fichier `.env` à la racine du dépôt. Les valeurs importantes
sont `DB_PASSWORD`, `DB_PORT`, `DISPATCH_GRPC_HOST`, `DISPATCH_GRPC_PORT`,
`EMERGENCY_SERVICE_ADDR` et `AMBULANCE_SERVICE_ADDR`. Le port gRPC Dispatch par
défaut est `50053`.

La migration doit être appliquée avant le démarrage. Elle ne modifie que le
schéma `dispatch`.

## Authentification vers Emergency

Pour les appels Dispatch qui consultent ou mettent à jour une urgence, le
client appelant doit transmettre le JWT reçu d'Auth dans les métadonnées gRPC
`authorization`, au format `Bearer <access_token>`. Dispatch relaie cette
métadonnée à `GetEmergency` et `UpdateEmergencyStatus`; Emergency reste chargé
de vérifier le jeton et le rôle. Dispatch ne crée pas de jeton. Sans métadonnée
Bearer, Emergency rejette l'appel protégé.

## Tests

Depuis `services/dispatch` :

```powershell
npm test
npm run test:db
npm run typecheck
npm run build
```

`npm run test:db` nécessite une base RescueNow accessible et exécute les
migrations de test ainsi que les vérifications PostgreSQL des affectations,
sagas et notifications.

## Coordination et streaming

Les étapes interservices sont journalisées dans les tables privées du schéma
`dispatch`. Si le processus redémarre pendant une coordination, l'affectation
concernée est bloquée en `RECONCILIATION_REQUIRED`; aucune compensation
automatique ne suppose qu'une opération distante a réussi.

`SubscribeToAssignments` écoute les notifications PostgreSQL sur une connexion
dédiée et ne transmet que les événements dont l'ambulance destinataire
correspond à l'identifiant demandé. La connexion d'écoute est libérée lorsque
le client gRPC se déconnecte.
