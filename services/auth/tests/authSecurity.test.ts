import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import * as path from "node:path";
import { test } from "node:test";
import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import jwt from "jsonwebtoken";
import { AuthService } from "../src/authService";
import type { AmbulanceRegistrationRepository } from "../src/domain/ambulanceRegistration";
import type { NewUser, User } from "../src/domain/user";
import type { UserRepository } from "../src/domain/userRepository";
import { createAuthHandlers } from "../src/grpc/authHandlers";
import { createAuthInterceptor } from "../src/grpc/authInterceptor";
import { JwtService } from "../src/jwtService";

const JWT_SECRET = "auth-security-test-key-at-least-32-bytes-long";
const ADMIN_ID = "c6fc6c4a-0cac-4719-8e84-4b6f53a2ec5d";

function createUser(input: NewUser, id = randomUUID()): User {
  const now = new Date();
  return {
    id,
    name: input.name,
    email: input.email,
    role: input.role,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  };
}

function createRepository(): UserRepository {
  const users = new Map<string, User>();
  const credentials = new Map<string, string>();
  const admin = createUser(
    {
      name: "Test Admin",
      email: "admin@example.test",
      passwordHash: "unused",
      role: "ADMIN",
    },
    ADMIN_ID
  );
  users.set(admin.email, admin);
  credentials.set(admin.email, "admin-hash");

  return {
    async emailExists(email) {
      return users.has(email);
    },
    async create(input) {
      if (users.has(input.email)) {
        throw new Error("duplicate email in test repository");
      }
      const user = createUser(input);
      users.set(user.email, user);
      credentials.set(user.email, input.passwordHash);
      return user;
    },
    async findByEmail(email) {
      const user = users.get(email);
      const passwordHash = credentials.get(email);
      return user && passwordHash ? { user, passwordHash } : null;
    },
    async findById(id) {
      return [...users.values()].find((user) => user.id === id) ?? null;
    },
  };
}

function createAmbulanceRegistrationRepository(): AmbulanceRegistrationRepository {
  return {
    async pendingEmailExists() {
      return false;
    },
    async createPending(input) {
      return {
        id: "6833f2a5-7300-45bd-a9e7-5e8e43cde1a2",
        fullName: input.fullName,
        email: input.email,
        status: "PENDING",
        createdAt: new Date(),
        reviewedAt: null,
      };
    },
    async listPending() {
      return [];
    },
    async review() {
      throw new Error("not used in this test");
    },
  };
}

test("gRPC enforces JWT claims, profile ownership and role permissions", async () => {
  const jwtService = new JwtService(JWT_SECRET);
  const auth = new AuthService(
    createRepository(),
    jwtService,
    createAmbulanceRegistrationRepository()
  );
  const protoRoot = path.resolve(__dirname, "../../../proto");
  const definition = protoLoader.loadSync(
    path.join(protoRoot, "rescuenow", "auth", "v1", "auth.proto"),
    {
      includeDirs: [protoRoot],
      longs: String,
      enums: String,
      defaults: true,
    }
  );
  const authProto = grpc.loadPackageDefinition(definition).rescuenow.auth.v1;
  const server = new grpc.Server({
    interceptors: [createAuthInterceptor(jwtService)],
  });
  server.addService(authProto.AuthService.service, createAuthHandlers(auth));

  let client: InstanceType<typeof authProto.AuthService> | undefined;
  let serverStarted = false;
  const port = await new Promise<number>((resolve, reject) => {
    server.bindAsync(
      "127.0.0.1:0",
      grpc.ServerCredentials.createInsecure(),
      (error, boundPort) => (error ? reject(error) : resolve(boundPort))
    );
  });
  serverStarted = true;
  client = new authProto.AuthService(
    `127.0.0.1:${port}`,
    grpc.credentials.createInsecure()
  );

  const call = (method: string, request: object, token?: string) =>
    new Promise<any>((resolve, reject) => {
      const metadata = new grpc.Metadata();
      if (token) {
        metadata.set("authorization", `Bearer ${token}`);
      }
      if (token) {
        metadata.set("x-rescuenow-authenticated-role", "ADMIN");
        metadata.set(
          "x-rescuenow-authenticated-user-id",
          ADMIN_ID
        );
      }
      client![method](request, metadata, (error: grpc.ServiceError | null, response: any) =>
        error ? reject(error) : resolve(response)
      );
    });

  const expectCode = async (
    method: string,
    request: object,
    token: string | undefined,
    code: grpc.status
  ) => {
    await assert.rejects(call(method, request, token), (error: grpc.ServiceError) => {
      assert.equal(error.code, code);
      return true;
    });
  };

  try {
    await new Promise<void>((resolve, reject) =>
      client!.waitForReady(Date.now() + 3000, (error) =>
        error ? reject(error) : resolve()
      )
    );

    const registered = await call("register", {
      fullName: "Citizen Test",
      email: "citizen@example.test",
      password: "A secure password",
    });
    const citizenId = registered.user.id as string;
    const citizenToken = registered.accessToken as string;
    const citizenClaims = jwt.decode(citizenToken, { complete: true });
    assert.equal(citizenClaims?.header.alg, "HS256");
    assert.deepEqual(jwtService.verifyAccessToken(citizenToken), {
      userId: citizenId,
      email: "citizen@example.test",
      role: "CITIZEN",
    });
    const login = await call("login", {
      email: "citizen@example.test",
      password: "A secure password",
    });
    assert.equal(login.user.id, citizenId);

    assert.equal(
      (await call("getProfile", { userId: citizenId }, citizenToken)).user.id,
      citizenId
    );
    await expectCode(
      "getProfile",
      { userId: ADMIN_ID },
      citizenToken,
      grpc.status.PERMISSION_DENIED
    );
    await expectCode(
      "getProfile",
      { userId: citizenId },
      undefined,
      grpc.status.UNAUTHENTICATED
    );
    await expectCode(
      "listAmbulanceRegistrationRequests",
      {},
      undefined,
      grpc.status.UNAUTHENTICATED
    );
    await expectCode(
      "listAmbulanceRegistrationRequests",
      {},
      citizenToken,
      grpc.status.PERMISSION_DENIED
    );
    await expectCode(
      "reviewAmbulanceRegistrationRequest",
      {
        requestId: "6833f2a5-7300-45bd-a9e7-5e8e43cde1a2",
        approve: true,
      },
      undefined,
      grpc.status.UNAUTHENTICATED
    );
    await expectCode(
      "reviewAmbulanceRegistrationRequest",
      {
        requestId: "6833f2a5-7300-45bd-a9e7-5e8e43cde1a2",
        approve: true,
      },
      citizenToken,
      grpc.status.PERMISSION_DENIED
    );
    const invalidToken = "invalid-token-must-not-be-disclosed";
    await assert.rejects(
      call("getProfile", { userId: citizenId }, invalidToken),
      (error: grpc.ServiceError) => {
        assert.equal(error.code, grpc.status.UNAUTHENTICATED);
        assert.equal(error.details.includes(invalidToken), false);
        return true;
      }
    );

    const invalidSignatureToken = jwt.sign(
      { email: "citizen@example.test", role: "CITIZEN" },
      "different-test-secret-that-is-also-long-enough",
      {
        algorithm: "HS256",
        issuer: "rescuenow-auth",
        subject: citizenId,
        expiresIn: "15m",
      }
    );
    await expectCode(
      "getProfile",
      { userId: citizenId },
      invalidSignatureToken,
      grpc.status.UNAUTHENTICATED
    );

    const invalidClaimsToken = jwt.sign(
      { email: "citizen@example.test", role: "ROOT" },
      JWT_SECRET,
      {
        algorithm: "HS256",
        issuer: "rescuenow-auth",
        subject: citizenId,
        expiresIn: "15m",
      }
    );
    await expectCode(
      "getProfile",
      { userId: citizenId },
      invalidClaimsToken,
      grpc.status.UNAUTHENTICATED
    );

    const expiredToken = jwt.sign(
      { email: "citizen@example.test", role: "CITIZEN" },
      JWT_SECRET,
      {
        algorithm: "HS256",
        issuer: "rescuenow-auth",
        subject: citizenId,
        expiresIn: -60,
      }
    );
    await expectCode(
      "getProfile",
      { userId: citizenId },
      expiredToken,
      grpc.status.UNAUTHENTICATED
    );

    const overlongToken = jwt.sign(
      { email: "citizen@example.test", role: "CITIZEN" },
      JWT_SECRET,
      {
        algorithm: "HS256",
        issuer: "rescuenow-auth",
        subject: citizenId,
        expiresIn: "16m",
      }
    );
    await expectCode(
      "getProfile",
      { userId: citizenId },
      overlongToken,
      grpc.status.UNAUTHENTICATED
    );

    await expectCode(
      "createUser",
      {
        fullName: "Escalation Attempt",
        email: "escalation@example.test",
        password: "A secure password",
        role: "USER_ROLE_ADMIN",
      },
      citizenToken,
      grpc.status.PERMISSION_DENIED
    );

    const dispatchToken = jwtService.createAccessToken(
      createUser({
        name: "Test Dispatch",
        email: "dispatch@example.test",
        passwordHash: "unused",
        role: "DISPATCH",
      })
    );
    await expectCode(
      "createUser",
      {
        fullName: "Unauthorized Admin",
        email: "unauthorized-admin@example.test",
        password: "A secure password",
        role: "USER_ROLE_ADMIN",
      },
      dispatchToken,
      grpc.status.PERMISSION_DENIED
    );

    const adminToken = jwtService.createAccessToken({
      id: ADMIN_ID,
      name: "Test Admin",
      email: "admin@example.test",
      role: "ADMIN",
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const created = await call(
      "createUser",
      {
        fullName: "Dispatch Test",
        email: "dispatch@example.test",
        password: "A secure password",
        role: "USER_ROLE_DISPATCH",
      },
      adminToken
    );
    assert.equal(created.user.role, "USER_ROLE_DISPATCH");
    assert.notEqual(created.user.id, ADMIN_ID);
    assert.deepEqual(
      (
        await call(
          "listAmbulanceRegistrationRequests",
          {},
          adminToken
        )
      ).requests,
      []
    );

    const sensitivePassword = "wrong-password-must-not-be-disclosed";
    await assert.rejects(
      call("login", {
        email: "citizen@example.test",
        password: sensitivePassword,
      }),
      (error: grpc.ServiceError) => {
        assert.equal(error.code, grpc.status.UNAUTHENTICATED);
        assert.equal(error.details, "email ou mot de passe invalide");
        assert.equal(error.details.includes(sensitivePassword), false);
        return true;
      }
    );

    const registrationPassword = "registration-secret-must-not-be-disclosed";
    await assert.rejects(
      call("register", {
        fullName: " ",
        email: "new-user@example.test",
        password: registrationPassword,
      }),
      (error: grpc.ServiceError) => {
        assert.equal(error.code, grpc.status.INVALID_ARGUMENT);
        assert.equal(error.details.includes(registrationPassword), false);
        return true;
      }
    );
  } finally {
    client?.close();
    if (serverStarted) {
      await new Promise<void>((resolve) => server.tryShutdown(() => resolve()));
    }
  }
});
