# AuthService JWT key configuration

AuthService continues to issue HS256 tokens using `JWT_HS256_SECRET`, shared
with Emergency. When all optional RSA settings are configured, it also verifies
RS256 tokens against the public key ring. This does not switch the signing
algorithm.

## Optional RSA key loading

When enabled, set all three variables:

- `JWT_PRIVATE_KEY_PATH`: absolute path to the AuthService RSA private PEM.
- `JWT_ACTIVE_KID`: active key identifier, 1-64 letters, digits, `_` or `-`.
- `JWT_PUBLIC_KEYS_PATH`: absolute path to a directory containing one public
  RSA PEM per key, named `<kid>.pem`.

The private key must be at least 3072 bits. The active public key must match
the private key. Other public PEM files are retained in the key map for token
verification during rotation. Keep the private key outside the repository and
restrict its filesystem permissions (for example, owner-only access). Only
AuthService loads the private key; other services should receive public keys
only.

All three RSA variables are optional while HS256 remains active. If any is
provided, all are required and AuthService validates the files at startup.
`JWT_HS256_SECRET` remains required and must contain at least 32 bytes.

## Generate a local key pair (PowerShell)

Run these commands on a machine with OpenSSL. They write keys under the user
profile, not into the repository:

```powershell
$keyRoot = Join-Path $env:USERPROFILE ".rescuenow\auth-keys"
$publicDirectory = Join-Path $keyRoot "public"
New-Item -ItemType Directory -Force -Path $publicDirectory | Out-Null
$kid = "auth-2026-12"
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:3072 -out (Join-Path $keyRoot "auth-private.pem")
openssl pkey -in (Join-Path $keyRoot "auth-private.pem") -pubout -out (Join-Path $publicDirectory "$kid.pem")
```

For rotation, add the new `<kid>.pem` public key without removing old public
keys. Change `JWT_ACTIVE_KID` and the private-key path only when AuthService is
separately switched to RS256. Retain the previous public key until tokens
signed with it have expired and the configured overlap period has passed.

## PostgreSQL integration tests

Unit tests run with `npm test` and do not require PostgreSQL. The separate
`npm run test:integration` suite uses the real Auth repository and will skip
its tests unless `RUN_PG_INTEGRATION_TESTS=true` is explicitly set.

Create a dedicated, disposable PostgreSQL database manually. Its name must
contain `test` as a separate word, must not identify development or production,
and must already have the `auth` schema provisioned. Do not point these tests
at a shared development or production database. The test runner never creates
or resets a database and never runs `db/schema.sql`; provision the schema
manually in the dedicated database before testing.

For example, after configuring the environment variables below, create the
empty database and provision its schema manually from `services/auth`:

```powershell
createdb --host $env:PG_TEST_HOST --port $env:PG_TEST_PORT --username $env:PG_TEST_USER $env:PG_TEST_DATABASE
psql --host $env:PG_TEST_HOST --port $env:PG_TEST_PORT --username $env:PG_TEST_USER --dbname $env:PG_TEST_DATABASE --file .\db\schema.sql
```

These commands are operator-run setup steps; neither npm script executes them.

Provide these environment variables through a local secret manager or the
test runner environment (the tests never print connection values):

- `RUN_PG_INTEGRATION_TESTS=true`
- `PG_TEST_DATABASE_DISPOSABLE=true` to explicitly confirm the target is
  dedicated and disposable
- `PG_TEST_HOST`, `PG_TEST_PORT`, `PG_TEST_DATABASE`
- `PG_TEST_USER`, `PG_TEST_PASSWORD`

The test runner verifies the connected database, schema, and user against
those explicit settings before reading or writing. It refuses database names
not clearly marked as tests, development/production names, a missing
disposable-database confirmation, or a connection identity mismatch. If any
setting is missing while opt-in is enabled, the suite fails before running
database operations. Without opt-in, tests skip without importing the
service's database pool.

Run from `services/auth`:

```powershell
npm test
npm run test:integration
```

The integration suite checks the `auth.users` columns and constraints, real
registration persistence and email uniqueness, BCrypt storage, valid and
invalid login, inactive-account rejection, and profile retrieval. It deletes
only the uniquely identified users created by each test. PostgreSQL errors
and credentials are not printed.

## Development-only administrator seed

`npm run seed:admin` creates one administrator directly in `auth.users`; it
does not change Register or Login. It requires `NODE_ENV=development`,
`ALLOW_ADMIN_SEED=true`, and `ADMIN_SEED_DATABASE_CONFIRM` to exactly match
the configured `DB_NAME`. It also refuses database names containing `prod`.
If the email already exists, the seed fails without changing that account.

Set `ADMIN_SEED_EMAIL` and `ADMIN_SEED_PASSWORD` locally. Use a strong password
of 8-72 UTF-8 bytes; do not put a real password in this README, source code, or
any versioned file. The seed loads the repository-root `.env` and writes only
a BCrypt hash. Its success or failure output never includes the email,
password, hash, or token. It is intentionally not run by build, test, or
service startup commands.

Local-only settings:

```text
NODE_ENV=development
ALLOW_ADMIN_SEED=true
ADMIN_SEED_EMAIL=admin.dev@rescusenow.local
ADMIN_SEED_PASSWORD=<set locally to a strong password>
ADMIN_SEED_DATABASE_CONFIRM=<exact configured DB_NAME>
```
