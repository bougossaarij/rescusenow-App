import assert from "node:assert/strict";
import { test } from "node:test";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AuthService } from "../src/authService";
import {
  AmbulanceRegistrationAlreadyReviewedError,
  AmbulanceRegistrationNotFoundError,
  type AmbulanceRegistrationRequest,
  type AmbulanceRegistrationRepository,
} from "../src/domain/ambulanceRegistration";
import {
  EmailAlreadyExistsError,
  InvalidCredentialsError,
  ValidationError,
  type NewUser,
  type User,
} from "../src/domain/user";
import type { UserRepository } from "../src/domain/userRepository";
import { JwtService } from "../src/jwtService";

const JWT_SECRET = "unit-test-secret-that-is-at-least-32-bytes";

function createService(initialEmails: string[] = []) {
  const stored: NewUser[] = [];
  const registeredUsers = new Map<string, User>();
  const requests = new Map<
    string,
    {
      request: AmbulanceRegistrationRequest;
      passwordHash: string;
    }
  >();
  const users: UserRepository = {
    async emailExists(email) {
      return (
        initialEmails.includes(email) ||
        stored.some((user) => user.email === email)
      );
    },
    async create(input) {
      if (stored.some((user) => user.email === input.email)) {
        throw new EmailAlreadyExistsError("email deja utilise");
      }
      stored.push(input);
      const user = {
        id: "c6fc6c4a-0cac-4719-8e84-4b6f53a2ec5d",
        name: input.name,
        email: input.email,
        role: input.role,
        isActive: true,
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
        updatedAt: new Date("2026-01-01T00:00:00.000Z"),
      };
      registeredUsers.set(input.email, user);
      return user;
    },
    async findByEmail(email) {
      const record = stored.find((user) => user.email === email);
      const user = registeredUsers.get(email);
      return record && user
        ? { user, passwordHash: record.passwordHash }
        : null;
    },
    async findById(id) {
      return [...registeredUsers.values()].find((user) => user.id === id) ?? null;
    },
  };
  const ambulanceRegistrations: AmbulanceRegistrationRepository = {
    async pendingEmailExists(email) {
      return [...requests.values()].some(
        ({ request }) =>
          request.email === email && request.status === "PENDING"
      );
    },
    async createPending(input) {
      if (await ambulanceRegistrations.pendingEmailExists(input.email)) {
        throw new EmailAlreadyExistsError("demande déjà en attente");
      }
      const request: AmbulanceRegistrationRequest = {
        id: "6833f2a5-7300-45bd-a9e7-5e8e43cde1a2",
        fullName: input.fullName,
        email: input.email,
        status: "PENDING",
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
        reviewedAt: null,
      };
      requests.set(request.id, { request, passwordHash: input.passwordHash });
      return request;
    },
    async listPending() {
      return [...requests.values()]
        .map(({ request }) => request)
        .filter((request) => request.status === "PENDING");
    },
    async review(requestId, _reviewerId, approve) {
      const entry = requests.get(requestId);
      if (!entry) {
        throw new AmbulanceRegistrationNotFoundError("demande introuvable");
      }
      if (entry.request.status !== "PENDING") {
        throw new AmbulanceRegistrationAlreadyReviewedError(
          "demande déjà traitée"
        );
      }
      if (approve) {
        await users.create({
          name: entry.request.fullName,
          email: entry.request.email,
          passwordHash: entry.passwordHash,
          role: "AMBULANCE",
        });
      }
      const reviewed = {
        ...entry.request,
        status: approve ? "APPROVED" as const : "REJECTED" as const,
        reviewedAt: new Date("2026-01-02T00:00:00.000Z"),
      };
      requests.set(requestId, { request: reviewed, passwordHash: "" });
      return reviewed;
    },
  };

  return {
    auth: new AuthService(
      users,
      new JwtService(JWT_SECRET),
      ambulanceRegistrations
    ),
    stored,
    requests,
    setUserActive(email: string, isActive: boolean) {
      const user = registeredUsers.get(email);
      assert.ok(user, `expected a registered user for ${email}`);
      registeredUsers.set(email, { ...user, isActive });
    },
  };
}

test("Register normalizes email, stores a BCrypt hash and assigns CITIZEN", async () => {
  const { auth, stored } = createService();
  const result = await auth.register({
    fullName: "  Alex Rescue ",
    email: "  Alex@example.com ",
    password: "A secure password",
    role: "ADMIN",
  });

  assert.equal(result.user.name, "Alex Rescue");
  assert.equal(result.user.email, "alex@example.com");
  assert.equal(result.user.role, "CITIZEN");
  assert.equal(result.user.isActive, true);
  assert.equal(stored.length, 1);
  assert.notEqual(stored[0].passwordHash, "A secure password");
  assert.equal(
    await bcrypt.compare("A secure password", stored[0].passwordHash),
    true
  );

  const claims = jwt.verify(result.accessToken, JWT_SECRET);
  assert.ok(claims !== null && typeof claims === "object");
  assert.equal(claims.sub, result.user.id);
  assert.equal(claims.role, "CITIZEN");
});

test("Register rejects an email that already exists", async () => {
  const { auth, stored } = createService(["taken@example.com"]);

  await assert.rejects(
    auth.register({
      fullName: "Alex Rescue",
      email: "TAKEN@example.com",
      password: "A secure password",
    }),
    EmailAlreadyExistsError
  );
  assert.equal(stored.length, 0);
});

test("Register rejects invalid input without storing a user", async () => {
  const { auth, stored } = createService();

  await assert.rejects(
    auth.register({
      fullName: " ",
      email: "not-an-email",
      password: "short",
    })
  );
  assert.equal(stored.length, 0);
});

test("Register rejects each invalid field independently", async () => {
  const { auth, stored } = createService();
  const validInput = {
    fullName: "Alex Rescue",
    email: "alex@example.com",
    password: "A secure password",
  };
  const cases: Array<{ name: string; input: unknown }> = [
    { name: "empty name", input: { ...validInput, fullName: "  " } },
    { name: "invalid email", input: { ...validInput, email: "not-an-email" } },
    { name: "short password", input: { ...validInput, password: "1234567" } },
    {
      name: "password over BCrypt's byte limit",
      input: { ...validInput, password: "x".repeat(73) },
    },
  ];

  for (const { name, input } of cases) {
    await assert.rejects(auth.register(input), ValidationError, name);
  }
  assert.equal(stored.length, 0);
});

test("ambulance accounts stay unusable until an Admin approves the request", async () => {
  const { auth, stored, requests } = createService();
  const password = "Ambulance account password";
  const request = await auth.requestAmbulanceRegistration({
    fullName: "Alex Rescue",
    email: "alex.ambulance@example.com",
    password,
  });

  assert.equal(request.status, "PENDING");
  assert.equal(stored.length, 0);
  const pending = requests.get(request.id);
  assert.ok(pending);
  assert.notEqual(pending.passwordHash, password);
  assert.equal(
    await bcrypt.compare(password, pending.passwordHash),
    true
  );
  assert.deepEqual(await auth.listAmbulanceRegistrationRequests(), [request]);
  await assert.rejects(
    auth.login({ email: request.email, password }),
    InvalidCredentialsError
  );

  const approved = await auth.reviewAmbulanceRegistrationRequest(
    request.id,
    "c6fc6c4a-0cac-4719-8e84-4b6f53a2ec5d",
    true
  );
  assert.equal(approved.status, "APPROVED");
  assert.equal((await auth.listAmbulanceRegistrationRequests()).length, 0);

  const login = await auth.login({ email: request.email, password });
  assert.equal(login.user.role, "AMBULANCE");
  const claims = jwt.verify(login.accessToken, JWT_SECRET);
  assert.ok(claims !== null && typeof claims === "object");
  assert.equal(claims.role, "AMBULANCE");
});

test("rejected ambulance requests never create a usable account", async () => {
  const { auth, stored, requests } = createService();
  const request = await auth.requestAmbulanceRegistration({
    fullName: "Alex Rescue",
    email: "rejected.ambulance@example.com",
    password: "Ambulance account password",
  });

  const rejected = await auth.reviewAmbulanceRegistrationRequest(
    request.id,
    "c6fc6c4a-0cac-4719-8e84-4b6f53a2ec5d",
    false
  );
  assert.equal(rejected.status, "REJECTED");
  assert.equal(stored.length, 0);
  assert.equal(requests.get(request.id)?.passwordHash, "");
  assert.deepEqual(await auth.listAmbulanceRegistrationRequests(), []);
  await assert.rejects(
    auth.login({ email: request.email, password: "Ambulance account password" }),
    InvalidCredentialsError
  );
  await assert.rejects(
    auth.reviewAmbulanceRegistrationRequest(
      request.id,
      "c6fc6c4a-0cac-4719-8e84-4b6f53a2ec5d",
      false
    ),
    AmbulanceRegistrationAlreadyReviewedError
  );
});

test("Login returns the user and a valid token for correct credentials", async () => {
  const { auth } = createService();
  await auth.register({
    fullName: "Alex Rescue",
    email: "alex@example.com",
    password: "A secure password",
  });

  const result = await auth.login({
    email: " ALEX@example.com ",
    password: "A secure password",
  });

  assert.equal(result.user.email, "alex@example.com");
  assert.equal(result.user.role, "CITIZEN");
  const claims = jwt.verify(result.accessToken, JWT_SECRET);
  assert.ok(claims !== null && typeof claims === "object");
  assert.equal(claims.sub, result.user.id);
});

test("Login preserves ADMIN in the user and JWT claims", async () => {
  const { auth } = createService();
  await auth.createUser(
    {
      fullName: "Development Admin",
      email: "admin@example.test",
      password: "A secure admin password",
    },
    "ADMIN"
  );

  const result = await auth.login({
    email: "admin@example.test",
    password: "A secure admin password",
  });

  assert.equal(result.user.role, "ADMIN");
  const claims = jwt.verify(result.accessToken, JWT_SECRET);
  assert.ok(claims !== null && typeof claims === "object");
  assert.equal(claims.role, "ADMIN");
});

test("Login refuses inactive accounts with the same generic message", async () => {
  const { auth, setUserActive } = createService();
  const email = "inactive@example.com";
  const password = "Inactive-account-secret";
  await auth.register({
    fullName: "Inactive User",
    email,
    password,
  });
  setUserActive(email, false);

  let inactiveMessage = "";
  await assert.rejects(
    auth.login({ email, password }),
    (error: unknown) => {
      assert.ok(error instanceof InvalidCredentialsError);
      inactiveMessage = error.message;
      assert.equal(error.message.includes(email), false);
      assert.equal(error.message.includes(password), false);
      return true;
    }
  );
  let unknownUserMessage = "";
  await assert.rejects(
    auth.login({ email: "unknown@example.com", password }),
    (error: unknown) => {
      assert.ok(error instanceof InvalidCredentialsError);
      unknownUserMessage = error.message;
      return true;
    }
  );

  assert.equal(inactiveMessage, unknownUserMessage);
  assert.equal(inactiveMessage, "email ou mot de passe invalide");
});

test("Login rejects wrong passwords and unknown users identically", async () => {
  const { auth } = createService();
  await auth.register({
    fullName: "Alex Rescue",
    email: "alex@example.com",
    password: "A secure password",
  });

  await assert.rejects(
    auth.login({ email: "alex@example.com", password: "Wrong password 123" }),
    InvalidCredentialsError
  );
  await assert.rejects(
    auth.login({
      email: "unknown@example.com",
      password: "Wrong password 123",
    }),
    InvalidCredentialsError
  );
});
