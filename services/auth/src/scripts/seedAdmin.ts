import { existsSync } from "node:fs";
import { resolve } from "node:path";
import bcrypt from "bcryptjs";
import {
  ValidationError,
  validateRegisterInput,
} from "../domain/user";

class SeedAdminError extends Error {}

function requiredEnvironmentVariable(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new SeedAdminError(`Missing required environment variable: ${name}`);
  }
  return value;
}

function loadRepositoryEnvironment(): void {
  const envPath = resolve(__dirname, "../../../../.env");
  if (existsSync(envPath)) {
    process.loadEnvFile(envPath);
  }
}

function postgresErrorCode(error: unknown): string | undefined {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string" &&
    /^[0-9A-Z]{5}$/.test(error.code)
  ) {
    return error.code;
  }
  return undefined;
}

async function seedAdmin(): Promise<void> {
  loadRepositoryEnvironment();

  if (process.env.NODE_ENV !== "development") {
    throw new SeedAdminError("Admin seeding is allowed only in development.");
  }
  if (process.env.ALLOW_ADMIN_SEED !== "true") {
    throw new SeedAdminError("Set ALLOW_ADMIN_SEED=true to authorize this seed.");
  }

  const { config } = await import("../config.js");
  if (!["localhost", "127.0.0.1"].includes(config.db.host.toLowerCase())) {
    throw new SeedAdminError(
      "Admin seeding requires DB_HOST to be localhost or 127.0.0.1."
    );
  }
  if (config.db.port !== 5433) {
    throw new SeedAdminError(
      "Admin seeding requires the local PostgreSQL port 5433."
    );
  }

  const expectedDatabase = requiredEnvironmentVariable(
    "ADMIN_SEED_DATABASE_CONFIRM"
  );
  if (expectedDatabase !== config.db.database) {
    throw new SeedAdminError(
      "ADMIN_SEED_DATABASE_CONFIRM must exactly match the configured development database."
    );
  }
  if (/prod/i.test(config.db.database)) {
    throw new SeedAdminError(
      "Admin seeding is refused for a production-named database."
    );
  }

  const input = validateRegisterInput({
    fullName: "RescueNow Development Admin",
    email: requiredEnvironmentVariable("ADMIN_SEED_EMAIL"),
    password: requiredEnvironmentVariable("ADMIN_SEED_PASSWORD"),
  });
  const passwordHash = await bcrypt.hash(input.password, 12);
  const { pool } = await import("../db/pool.js");

  try {
    const client = await pool.connect();
    try {
      let transactionStarted = false;
      try {
        await client.query("BEGIN");
        transactionStarted = true;

        const result = await client.query(
          `INSERT INTO auth.users (name, email, password_hash, role)
           VALUES ($1, $2, $3, 'ADMIN')
           ON CONFLICT (email) DO NOTHING
           RETURNING id`,
          [input.fullName, input.email, passwordHash]
        );

        if (result.rowCount !== 1) {
          throw new SeedAdminError(
            "An account with that email already exists; no account was changed."
          );
        }

        await client.query("COMMIT");
        transactionStarted = false;
      } catch (error) {
        if (transactionStarted) {
          try {
            await client.query("ROLLBACK");
          } catch {
            throw new SeedAdminError(
              "Database rollback failed; inspect the database before retrying."
            );
          }
        }
        throw error;
      }
    } finally {
      client.release();
    }
  } finally {
    await pool.end();
  }

  console.info("Development administrator created.");
}

void seedAdmin().catch((error: unknown) => {
  if (error instanceof SeedAdminError || error instanceof ValidationError) {
    console.error(error.message);
  } else {
    const code = postgresErrorCode(error);
    console.error(
      code
        ? `Admin seed failed (database error ${code}).`
        : "Admin seed failed due to an unexpected error."
    );
  }
  process.exitCode = 1;
});
