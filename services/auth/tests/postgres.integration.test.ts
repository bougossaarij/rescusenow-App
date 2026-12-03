import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, test } from "node:test";
import {
  assertSafePostgresTarget,
  assertSchemaColumns,
  cleanupIntegrationFixtures,
  configureAuthIntegrationEnvironment,
  integrationEnabled,
  integrationSkipReason,
} from "../../postgresIntegrationTestSupport";

configureAuthIntegrationEnvironment();

type AuthContext = Awaited<ReturnType<typeof loadAuthContext>>;

let poolForCleanup: AuthContext["pool"] | undefined;

async function loadAuthContext() {
  const [
    { pool },
    { userRepository },
    { ambulanceRegistrationRepository },
    { AuthService, EmailAlreadyExistsError, InvalidCredentialsError, NotFoundError },
    { JwtService },
  ] =
    await Promise.all([
      import("../src/db/pool.js"),
      import("../src/db/userRepository.js"),
      import("../src/db/ambulanceRegistrationRepository.js"),
      import("../src/authService.js"),
      import("../src/jwtService.js"),
    ]);

  poolForCleanup = pool;
  await assertSafePostgresTarget(pool, "auth");
  return {
    pool,
    userRepository,
    auth: new AuthService(
      userRepository,
      new JwtService(process.env.JWT_HS256_SECRET ?? ""),
      ambulanceRegistrationRepository
    ),
    EmailAlreadyExistsError,
    InvalidCredentialsError,
    NotFoundError,
  };
}

async function uniqueEmail(pool: AuthContext["pool"]): Promise<string> {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const email = `integration-${randomUUID()}@example.test`;
    const result = await pool.query<{ exists: boolean }>(
      "SELECT EXISTS (SELECT 1 FROM auth.users WHERE email = $1) AS exists",
      [email]
    );
    if (!result.rows[0].exists) {
      return email;
    }
  }
  throw new Error("could not allocate a unique Auth integration email");
}

after(async () => {
  if (poolForCleanup) {
    await poolForCleanup.end();
  }
  cleanupIntegrationFixtures();
});

test(
  "Auth PostgreSQL test target and auth schema are present",
  { skip: integrationEnabled ? false : integrationSkipReason },
  async () => {
    const { pool } = await loadAuthContext();
    const result = await pool.query<{
      column_name: string;
      data_type: string;
      is_nullable: string;
    }>(
      `SELECT column_name, data_type, is_nullable
       FROM information_schema.columns
       WHERE table_schema = 'auth' AND table_name = 'users'
       ORDER BY ordinal_position`
    );
    const columns = result.rows.map((row) => row.column_name);
    assertSchemaColumns(columns, [
      "id",
      "name",
      "email",
      "password_hash",
      "role",
      "is_active",
      "created_at",
      "updated_at",
    ]);
    assert.equal(
      result.rows.find((row) => row.column_name === "password_hash")?.is_nullable,
      "NO"
    );
    assert.equal(
      result.rows.find((row) => row.column_name === "email")?.is_nullable,
      "NO"
    );
    const expectedTypes: Record<string, string> = {
      id: "uuid",
      name: "character varying",
      email: "character varying",
      password_hash: "text",
      role: "text",
      is_active: "boolean",
      created_at: "timestamp with time zone",
      updated_at: "timestamp with time zone",
    };
    for (const [column, dataType] of Object.entries(expectedTypes)) {
      assert.equal(
        result.rows.find((row) => row.column_name === column)?.data_type,
        dataType
      );
    }

    const requestColumns = await pool.query<{
      column_name: string;
      is_nullable: string;
    }>(
      `SELECT column_name, is_nullable
       FROM information_schema.columns
       WHERE table_schema = 'auth'
         AND table_name = 'ambulance_registration_requests'
       ORDER BY ordinal_position`
    );
    assertSchemaColumns(
      requestColumns.rows.map((row) => row.column_name),
      [
        "id",
        "name",
        "email",
        "password_hash",
        "status",
        "created_at",
        "reviewed_at",
        "reviewed_by",
        "user_id",
      ]
    );
    assert.equal(
      requestColumns.rows.find((row) => row.column_name === "password_hash")
        ?.is_nullable,
      "YES"
    );

    const constraints = await pool.query<{
      constraint_name: string;
      constraint_type: string;
      definition: string;
    }>(
      `SELECT constraint_row.conname AS constraint_name,
              constraint_row.contype AS constraint_type,
              pg_get_constraintdef(constraint_row.oid) AS definition
       FROM pg_constraint AS constraint_row
       JOIN pg_class AS relation ON relation.oid = constraint_row.conrelid
       JOIN pg_namespace AS namespace ON namespace.oid = relation.relnamespace
       WHERE namespace.nspname = 'auth' AND relation.relname = 'users'`
    );
    assert.ok(
      constraints.rows.some(
        (constraint) =>
          constraint.constraint_type === "u" &&
          constraint.constraint_name === "users_email_key"
      ),
      "email must have a unique constraint"
    );
    const roleCheck = constraints.rows.find(
      (constraint) =>
        constraint.constraint_type === "c" &&
        constraint.constraint_name === "users_role_check"
    );
    assert.ok(roleCheck, "role must have a check constraint");
    for (const role of ["CITIZEN", "DISPATCH", "AMBULANCE", "ADMIN"]) {
      assert.ok(roleCheck.definition.includes(role));
    }
  }
);

test(
  "Auth approves ambulance requests transactionally and removes the pending password hash",
  { skip: integrationEnabled ? false : integrationSkipReason },
  async (t) => {
    const {
      pool,
      userRepository,
      auth,
      InvalidCredentialsError,
    } = await loadAuthContext();
    const adminEmail = await uniqueEmail(pool);
    const ambulanceEmail = await uniqueEmail(pool);
    const password = `Integration-${randomUUID()}-Password`;
    t.after(async () => {
      await pool.query(
        `DELETE FROM auth.ambulance_registration_requests
         WHERE email = $1`,
        [ambulanceEmail]
      );
      await pool.query(
        `DELETE FROM auth.users
         WHERE email = $1 OR email = $2`,
        [adminEmail, ambulanceEmail]
      );
    });

    const reviewer = await userRepository.create({
      name: "Integration Admin",
      email: adminEmail,
      passwordHash: "integration-only-hash",
      role: "ADMIN",
    });
    const request = await auth.requestAmbulanceRegistration({
      fullName: "Integration Ambulance",
      email: ambulanceEmail,
      password,
    });
    const pending = await pool.query<{
      password_hash: string | null;
      status: string;
    }>(
      `SELECT password_hash, status
       FROM auth.ambulance_registration_requests
       WHERE id = $1`,
      [request.id]
    );
    assert.equal(pending.rows[0].status, "PENDING");
    assert.match(pending.rows[0].password_hash ?? "", /^\$2[aby]\$/);

    await assert.rejects(
      auth.login({ email: ambulanceEmail, password }),
      InvalidCredentialsError
    );
    const approved = await auth.reviewAmbulanceRegistrationRequest(
      request.id,
      reviewer.id,
      true
    );
    assert.equal(approved.status, "APPROVED");

    const decided = await pool.query<{
      password_hash: string | null;
      status: string;
      user_id: string | null;
    }>(
      `SELECT password_hash, status, user_id
       FROM auth.ambulance_registration_requests
       WHERE id = $1`,
      [request.id]
    );
    assert.equal(decided.rows[0].status, "APPROVED");
    assert.equal(decided.rows[0].password_hash, null);
    assert.ok(decided.rows[0].user_id);
    assert.equal(
      (await auth.login({ email: ambulanceEmail, password })).user.role,
      "AMBULANCE"
    );
  }
);

test(
  "Auth persists registered users with a bcrypt hash and enforces email uniqueness",
  { skip: integrationEnabled ? false : integrationSkipReason },
  async (t) => {
    const {
      pool,
      userRepository,
      auth,
      EmailAlreadyExistsError,
    } = await loadAuthContext();
    const email = await uniqueEmail(pool);
    const password = `Integration-${randomUUID()}-Password`;
    t.after(async () => {
      await pool.query("DELETE FROM auth.users WHERE email = $1", [
        email.toLowerCase(),
      ]);
    });
    const result = await auth.register({
      fullName: "PostgreSQL Integration User",
      email,
      password,
      role: "ADMIN",
    });

    assert.equal(result.user.role, "CITIZEN");
    const persisted = await pool.query<{
      email: string;
      password_hash: string;
      role: string;
    }>(
      `SELECT email, password_hash, role
       FROM auth.users
       WHERE id = $1`,
      [result.user.id]
    );
    assert.equal(persisted.rows.length, 1);
    assert.equal(persisted.rows[0].email, email.toLowerCase());
    assert.equal(persisted.rows[0].role, "CITIZEN");
    assert.ok(
      persisted.rows[0].password_hash !== password,
      "stored password must not be plaintext"
    );
    assert.ok(
      /^\$2[aby]\$/.test(persisted.rows[0].password_hash),
      "stored password must use BCrypt"
    );

    await assert.rejects(
      auth.register({
        fullName: "Duplicate Integration User",
        email,
        password,
      }),
      EmailAlreadyExistsError
    );
    await assert.rejects(
      userRepository.create({
        name: "Repository Duplicate",
        email,
        passwordHash: persisted.rows[0].password_hash,
        role: "CITIZEN",
      }),
      EmailAlreadyExistsError
    );
    const duplicates = await pool.query<{ count: string }>(
      "SELECT count(*)::text AS count FROM auth.users WHERE email = $1",
      [email.toLowerCase()]
    );
    assert.equal(duplicates.rows[0].count, "1");
  }
);

test(
  "Auth PostgreSQL login verifies credentials and inactive accounts; profile is persisted",
  { skip: integrationEnabled ? false : integrationSkipReason },
  async (t) => {
    const {
      pool,
      auth,
      InvalidCredentialsError,
      NotFoundError,
    } = await loadAuthContext();
    const email = await uniqueEmail(pool);
    const password = `Integration-${randomUUID()}-Password`;
    t.after(async () => {
      await pool.query("DELETE FROM auth.users WHERE email = $1", [
        email.toLowerCase(),
      ]);
    });
    const registration = await auth.register({
      fullName: "PostgreSQL Login User",
      email,
      password,
    });

    const login = await auth.login({ email, password });
    assert.equal(login.user.id, registration.user.id);
    assert.equal((await auth.getProfile(registration.user.id)).email, email);

    await assert.rejects(
      auth.login({ email, password: `Wrong-${randomUUID()}-Password` }),
      InvalidCredentialsError
    );

    await pool.query(
      "UPDATE auth.users SET is_active = FALSE WHERE id = $1",
      [registration.user.id]
    );
    await assert.rejects(
      auth.login({ email, password }),
      InvalidCredentialsError
    );
    await assert.rejects(
      auth.getProfile(registration.user.id),
      NotFoundError
    );
  }
);
