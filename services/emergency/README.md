# Emergency service

## Configuration de l'authentification

Le service vérifie les JWT émis par AuthService avec `HS256` et, lorsque des
clés RSA sont configurées, `RS256` pendant la transition. Le secret HS256
existant doit être fourni au processus Emergency via le gestionnaire de secrets
de l'environnement, sous `JWT_HS256_SECRET`. Il doit contenir au moins
32 octets. Il n'est ni lu depuis le client ni stocké dans ce dépôt.

Les autres paramètres sont :

- `JWT_ISSUER` (optionnel, valeur par défaut `rescuenow-auth`)
- `JWT_PUBLIC_KEYS_PATH` (optionnel, chemin absolu vers un répertoire externe
  contenant les clés publiques RSA; sans ce paramètre, seul `HS256` est activé)
- `EMERGENCY_TLS_CERT_PATH` et `EMERGENCY_TLS_KEY_PATH` (obligatoires, chemins
  absolus vers le certificat serveur et sa clé privée externe)

Le serveur gRPC exige TLS et ne propose pas de repli vers une connexion en clair.
Les clients doivent vérifier le certificat serveur. Pour les clients manuels de
test, le certificat CA est chargé depuis `EMERGENCY_TLS_CA_PATH`, qui doit aussi
être un chemin absolu. Les autres microservices devront être configurés pour
faire confiance à cette CA avant de se connecter à Emergency. Le mode déployé
est TLS serveur seul; l'authentification applicative reste assurée par les JWT.

Si `JWT_PUBLIC_KEYS_PATH` est configuré, le répertoire externe contient un
fichier PEM de clé publique par `kid`, nommé `<kid>.pem`. Emergency rejette les
clés privées, les certificats TLS, les clés non-RSA et les clés RSA de moins de
3072 bits. Il ne charge aucune clé privée. Le vérificateur exige toujours un
issuer valide et limite la durée de validité des tokens à 15 minutes.

## Tests

Depuis `services/emergency` :

```powershell
npm test
npm run build
```

Les tests RS256 utilisent une paire éphémère créée uniquement en mémoire; aucune
clé de test ou opérationnelle n'est écrite sur disque.

Le test de transport TLS réel est ignoré si les certificats externes ne sont
pas configurés. Pour l'activer, fournir `EMERGENCY_TLS_CERT_PATH`,
`EMERGENCY_TLS_KEY_PATH`, `EMERGENCY_TLS_CA_PATH` et
`EMERGENCY_TLS_TEST_SERVER_NAME` (nom DNS présent dans le SAN du certificat).
Ce test réutilise ces fichiers sans en générer ni en stocker.

Les clients manuels dans `tests/` requièrent un JWT valide par rôle via
`EMERGENCY_TEST_CITIZEN_TOKEN`, `EMERGENCY_TEST_DISPATCH_TOKEN`,
`EMERGENCY_TEST_AMBULANCE_TOKEN` et `EMERGENCY_TEST_ADMIN_TOKEN`, selon les
opérations exécutées. Les scripts ne lisent ni n'affichent le contenu des
tokens.

## Permissions et affectations

Les appels gRPC nécessitent un JWT. Les citoyens ne peuvent créer et consulter
que leurs propres urgences; DISPATCH et ADMIN peuvent consulter toutes les
urgences; seul DISPATCH peut effectuer `REPORTED -> ASSIGNED`.

Le schéma Emergency ne fournit pas de relation vérifiable entre l'identité
authentifiée d'un compte AMBULANCE et l'ambulance assignée. Emergency refuse
donc par défaut la lecture et la progression des urgences par AMBULANCE jusqu'à
ce qu'une telle vérification soit fournie par une intégration autorisée.

## PostgreSQL integration tests

`npm test` runs the existing unit and in-memory gRPC tests. Real PostgreSQL
tests are separate and run with `npm run test:integration`; they skip unless
`RUN_PG_INTEGRATION_TESTS=true` is explicitly set.

Create a dedicated, disposable PostgreSQL database manually. Its name must
contain `test` as a separate word, must not identify development or production,
and must already have the `emergency` schema provisioned. Do not point these
tests at a shared development or production database. The test runner never
creates or resets a database and never runs `db/schema.sql`; provision the
schema manually in the dedicated database before testing.

Provide these environment variables through a local secret manager or the
test runner environment (the tests never print connection values):

- `RUN_PG_INTEGRATION_TESTS=true`
- `PG_TEST_DATABASE_DISPOSABLE=true` to explicitly confirm the target is
  dedicated and disposable
- `PG_TEST_HOST`, `PG_TEST_PORT`, `PG_TEST_DATABASE`
- `PG_TEST_USER`, `PG_TEST_PASSWORD`

The test runner verifies the connected database, schema, and user against
those explicit settings. It refuses database names not clearly marked as
tests, development/production names, a missing disposable-database
confirmation, or a connection identity mismatch. Without opt-in, tests skip
without importing the service's database pool.

For example, after configuring the environment variables below, create the
empty database and provision its schema manually from `services/emergency`:

```powershell
createdb --host $env:PG_TEST_HOST --port $env:PG_TEST_PORT --username $env:PG_TEST_USER $env:PG_TEST_DATABASE
psql --host $env:PG_TEST_HOST --port $env:PG_TEST_PORT --username $env:PG_TEST_USER --dbname $env:PG_TEST_DATABASE --file .\db\schema.sql
```

These commands are operator-run setup steps; neither npm script executes them.

The integration checks inspect the `emergency.emergencies` schema and indexes,
exercise creation, reads, filtering, transition rejection, PostgreSQL
constraint errors, and concurrent compare-and-set updates through the actual
gRPC handlers and repository. LISTEN/NOTIFY and reconnect checks use live
PostgreSQL pool clients with bounded waits. Test data is uniquely identified
and only rows created by each test are removed.

Run from `services/emergency`:

```powershell
npm test
npm run test:integration
```

The local gRPC server used by this suite binds only to loopback and uses
insecure credentials solely as an isolated test transport. The production
Emergency server TLS configuration is not changed.
