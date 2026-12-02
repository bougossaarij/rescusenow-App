import assert from "node:assert/strict";
import { generateKeyPairSync, randomBytes } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

interface PgTestTarget {
  host: string;
  port: string;
  database: string;
  user: string;
  password: string;
}

interface Queryable {
  query<T extends Record<string, unknown>>(
    queryText: string
  ): Promise<{ rows: T[] }>;
}

export const integrationEnabled =
  process.env.RUN_PG_INTEGRATION_TESTS === "true";
export const integrationSkipReason =
  "set RUN_PG_INTEGRATION_TESTS=true and configure a dedicated disposable PG test database";

let target: PgTestTarget | undefined;
let temporaryPublicKeyDirectory: string | undefined;

function requiredTestSetting(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(
      `PostgreSQL integration tests require ${name}; connection values are not logged`
    );
  }
  return value;
}

function requiredTestPassword(): string {
  const value = process.env.PG_TEST_PASSWORD;
  if (!value) {
    throw new Error(
      "PostgreSQL integration tests require PG_TEST_PASSWORD; connection values are not logged"
    );
  }
  return value;
}

function validateTarget(): PgTestTarget {
  const candidate = {
    host: requiredTestSetting("PG_TEST_HOST"),
    port: requiredTestSetting("PG_TEST_PORT"),
    database: requiredTestSetting("PG_TEST_DATABASE"),
    user: requiredTestSetting("PG_TEST_USER"),
    password: requiredTestPassword(),
  };
  const port = Number(candidate.port);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PG_TEST_PORT must be a valid TCP port");
  }
  if (!/(?:^|[_-])test(?:$|[_-])/i.test(candidate.database)) {
    throw new Error("PG_TEST_DATABASE must be explicitly named as a test database");
  }
  if (
    /(?:^|[_-])(?:prod(?:uction)?|dev(?:elopment)?|live)(?:$|[_-])/i.test(
      candidate.database
    )
  ) {
    throw new Error("Refusing PostgreSQL integration tests on a non-test database");
  }
  if (process.env.PG_TEST_DATABASE_DISPOSABLE !== "true") {
    throw new Error(
      "PG_TEST_DATABASE_DISPOSABLE=true is required for PostgreSQL integration tests"
    );
  }
  return candidate;
}

function configureServiceEnvironment(service: "auth" | "emergency"): void {
  if (!target) {
    return;
  }

  process.env.DB_HOST = target.host;
  process.env.DB_PORT = target.port;
  process.env.DB_NAME = target.database;
  process.env.DB_USER = target.user;
  process.env.DB_PASSWORD = target.password;

  if (service === "auth") {
    process.env.JWT_HS256_SECRET = randomBytes(32).toString("base64url");
    process.env.JWT_PRIVATE_KEY_PATH = "";
    process.env.JWT_ACTIVE_KID = "";
    process.env.JWT_PUBLIC_KEYS_PATH = "";
    return;
  }

  process.env.JWT_HS256_SECRET = randomBytes(32).toString("base64url");
  process.env.JWT_ISSUER = "rescuenow-auth";
  process.env.EMERGENCY_DB_SCHEMA = "emergency";
  process.env.DB_SCHEMA = "emergency";
  process.env.EMERGENCY_TLS_CERT_PATH = resolve(
    tmpdir(),
    "rescusenow-pg-test-unused-cert.pem"
  );
  process.env.EMERGENCY_TLS_KEY_PATH = resolve(
    tmpdir(),
    "rescusenow-pg-test-unused-key.pem"
  );

  temporaryPublicKeyDirectory = mkdtempSync(
    join(tmpdir(), "rescusenow-pg-test-public-")
  );
  const { publicKey } = generateKeyPairSync("rsa", { modulusLength: 3072 });
  const publicPem = publicKey
    .export({ type: "spki", format: "pem" })
    .toString();
  writeFileSync(
    join(temporaryPublicKeyDirectory, "integration-test.pem"),
    publicPem
  );
  process.env.JWT_PUBLIC_KEYS_PATH = temporaryPublicKeyDirectory;
}

if (integrationEnabled) {
  target = validateTarget();
}

export function configureAuthIntegrationEnvironment(): void {
  if (integrationEnabled) {
    configureServiceEnvironment("auth");
  }
}

export function configureEmergencyIntegrationEnvironment(): void {
  if (integrationEnabled) {
    configureServiceEnvironment("emergency");
  }
}

function getTestDatabaseIdentity(): Pick<PgTestTarget, "database" | "user"> {
  if (!integrationEnabled || !target) {
    throw new Error("PostgreSQL integration tests are not enabled");
  }
  return { database: target.database, user: target.user };
}

export async function assertSafePostgresTarget(
  pool: Queryable,
  expectedSchema: string
): Promise<void> {
  const configured = getTestDatabaseIdentity();
  let result: {
    rows: Array<{
      database_name: string;
      schema_name: string | null;
      user_name: string;
    }>;
  };
  try {
    result = await pool.query<{
      database_name: string;
      schema_name: string | null;
      user_name: string;
    }>(
      `SELECT current_database() AS database_name,
              current_schema() AS schema_name,
              current_user AS user_name`
    );
  } catch {
    throw new Error(
      "PostgreSQL test database connection/preflight failed (details redacted)"
    );
  }
  const identity = result.rows[0];
  if (
    !identity ||
    identity.database_name !== configured.database ||
    identity.schema_name !== expectedSchema ||
    identity.user_name !== configured.user
  ) {
    throw new Error(
      "PostgreSQL connection identity does not match the explicitly configured test target"
    );
  }
}

export function cleanupIntegrationFixtures(): void {
  if (temporaryPublicKeyDirectory) {
    rmSync(temporaryPublicKeyDirectory, { recursive: true, force: true });
    temporaryPublicKeyDirectory = undefined;
  }
}

export function assertSchemaColumns(
  actualColumns: readonly string[],
  requiredColumns: readonly string[]
): void {
  for (const column of requiredColumns) {
    assert.ok(
      actualColumns.includes(column),
      `required schema column ${column} is missing`
    );
  }
}
