import assert from "node:assert/strict";
import {
  createHmac,
  generateKeyPairSync,
  randomBytes,
  randomUUID,
} from "node:crypto";
import { test } from "node:test";
import * as grpc from "@grpc/grpc-js";
import jwt from "jsonwebtoken";
import {
  createAuthInterceptor,
  getPrincipal,
  hasPermission,
  hasRole,
  JwtVerifier,
  mapSecurityErrorToGrpc,
  PermissionDeniedError,
  requirePermission,
  requireRole,
  TokenVerificationError,
  type Principal,
  type Role,
} from "../src";

const ISSUER = "rescuenow-auth";
const SUBJECT = randomUUID();
const EMAIL = "security-test@example.test";
const HS256_SECRET = randomBytes(32);
const rsaKeys = generateKeyPairSync("rsa", {
  modulusLength: 2048,
  publicKeyEncoding: { type: "spki", format: "pem" },
  privateKeyEncoding: { type: "pkcs8", format: "pem" },
});
const otherRsaKeys = generateKeyPairSync("rsa", {
  modulusLength: 2048,
  publicKeyEncoding: { type: "spki", format: "pem" },
  privateKeyEncoding: { type: "pkcs8", format: "pem" },
});

function signToken(
  algorithm: "HS256" | "RS256",
  options: {
    role?: string;
    expired?: boolean;
    privateKey?: string | Buffer;
    secret?: string | Buffer;
    keyId?: string;
  } = {}
): string {
  const signingKey =
    algorithm === "HS256"
      ? (options.secret ?? HS256_SECRET)
      : (options.privateKey ?? rsaKeys.privateKey);

  return jwt.sign(
    {
      email: EMAIL,
      role: options.role ?? "CITIZEN",
    },
    signingKey,
    {
      algorithm,
      issuer: ISSUER,
      subject: SUBJECT,
      expiresIn: options.expired ? -60 : "15m",
      ...(options.keyId ? { keyid: options.keyId } : {}),
    }
  );
}

function verifier(
  algorithms: readonly ("HS256" | "RS256")[] = ["HS256", "RS256"]
): JwtVerifier {
  return new JwtVerifier({
    issuer: ISSUER,
    algorithms,
    hs256Secret: HS256_SECRET,
    rs256PublicKeys: { "test-key": rsaKeys.publicKey },
  });
}

function signClaimsToken(claims: Record<string, unknown>): string {
  const header = Buffer.from(
    JSON.stringify({ alg: "HS256", typ: "JWT" })
  ).toString("base64url");
  const payload = Buffer.from(JSON.stringify(claims)).toString("base64url");
  const signingInput = `${header}.${payload}`;
  const signature = createHmac("sha256", HS256_SECRET)
    .update(signingInput)
    .digest("base64url");
  return `${signingInput}.${signature}`;
}

test("vérifie un JWT HS256 et retourne le Principal attendu", () => {
  const principal = verifier(["HS256"]).verify(signToken("HS256"));

  assert.deepEqual(principal, {
    userId: SUBJECT,
    email: EMAIL,
    role: "CITIZEN",
  });
});

test("vérifie un JWT RS256 avec un kid connu", () => {
  const principal = verifier(["RS256"]).verify(
    signToken("RS256", { keyId: "test-key" })
  );

  assert.equal(principal.role, "CITIZEN");
});

test("refuse une clé HS256 de moins de 32 octets", () => {
  assert.throws(
    () =>
      new JwtVerifier({
        issuer: ISSUER,
        algorithms: ["HS256"],
        hs256Secret: randomBytes(31),
      }),
    /at least 32 bytes/
  );
});

test("refuse une clé privée configurée comme clé publique RS256", () => {
  assert.throws(
    () =>
      new JwtVerifier({
        issuer: ISSUER,
        algorithms: ["RS256"],
        rs256PublicKeys: { "private-key": rsaKeys.privateKey },
      }),
    /must be public RSA keys/
  );
});

test("refuse un algorithme non autorisé", () => {
  assert.throws(
    () => verifier(["RS256"]).verify(signToken("HS256")),
    TokenVerificationError
  );
});

test("refuse un kid absent ou inconnu", () => {
  assert.throws(
    () => verifier(["RS256"]).verify(signToken("RS256")),
    TokenVerificationError
  );
  assert.throws(
    () =>
      verifier(["RS256"]).verify(
        signToken("RS256", { keyId: "unknown-key" })
      ),
    TokenVerificationError
  );
});

test("refuse un issuer incorrect", () => {
  const now = Math.floor(Date.now() / 1000);
  assert.throws(
    () =>
      verifier(["HS256"]).verify(
        signClaimsToken({
          iss: "another-issuer",
          sub: SUBJECT,
          email: EMAIL,
          role: "CITIZEN",
          iat: now,
          exp: now + 60,
        })
      ),
    TokenVerificationError
  );
});

test("refuse les claims obligatoires absents ou malformés", () => {
  const now = Math.floor(Date.now() / 1000);
  const validClaims: Record<string, unknown> = {
    iss: ISSUER,
    sub: SUBJECT,
    email: EMAIL,
    role: "CITIZEN",
    iat: now,
    exp: now + 60,
  };
  const cases: Record<string, unknown>[] = [
    { ...validClaims, sub: "not-a-uuid" },
    { ...validClaims, email: "not-an-email" },
    { ...validClaims, role: "UNKNOWN" },
    { ...validClaims, iat: "now" },
    { ...validClaims, exp: "later" },
  ];
  const missingSubject = { ...validClaims };
  delete missingSubject.sub;
  const missingEmail = { ...validClaims };
  delete missingEmail.email;
  const missingRole = { ...validClaims };
  delete missingRole.role;
  const missingIssuedAt = { ...validClaims };
  delete missingIssuedAt.iat;
  const missingExpiration = { ...validClaims };
  delete missingExpiration.exp;
  cases.push(
    missingSubject,
    missingEmail,
    missingRole,
    missingIssuedAt,
    missingExpiration
  );

  for (const claims of cases) {
    assert.throws(
      () => verifier(["HS256"]).verify(signClaimsToken(claims)),
      TokenVerificationError
    );
  }
});

test("refuse les signatures HS256 et RS256 invalides", () => {
  assert.throws(
    () =>
      verifier(["HS256"]).verify(
        signToken("HS256", { secret: randomBytes(32) })
      ),
    TokenVerificationError
  );
  assert.throws(
    () =>
      verifier(["RS256"]).verify(
        signToken("RS256", {
          keyId: "test-key",
          privateKey: otherRsaKeys.privateKey,
        })
      ),
    TokenVerificationError
  );
});

test("refuse les tokens expirés pour les deux algorithmes", () => {
  assert.throws(
    () =>
      verifier(["HS256"]).verify(signToken("HS256", { expired: true })),
    TokenVerificationError
  );
  assert.throws(
    () =>
      verifier(["RS256"]).verify(
        signToken("RS256", { expired: true, keyId: "test-key" })
      ),
    TokenVerificationError
  );
});

test("refuse un rôle inconnu pour les deux algorithmes", () => {
  assert.throws(
    () =>
      verifier(["HS256"]).verify(signToken("HS256", { role: "ROOT" })),
    TokenVerificationError
  );
  assert.throws(
    () =>
      verifier(["RS256"]).verify(
        signToken("RS256", { role: "ROOT", keyId: "test-key" })
      ),
    TokenVerificationError
  );
});

test("les helpers de rôles et permissions refusent par défaut", () => {
  const citizen: Principal = {
    userId: SUBJECT,
    email: EMAIL,
    role: "CITIZEN",
  };
  const permissions: Partial<Record<Role, readonly string[]>> = {
    ADMIN: ["users:create"],
  };

  assert.equal(hasRole(citizen, ["CITIZEN", "DISPATCH"]), true);
  assert.equal(hasRole(citizen, "ADMIN"), false);
  assert.equal(hasPermission(citizen, "users:create", permissions), false);
  assert.throws(
    () => requireRole(citizen, "ADMIN"),
    PermissionDeniedError
  );
  assert.throws(
    () => requirePermission(citizen, "users:create", permissions),
    PermissionDeniedError
  );

  const mapped = mapSecurityErrorToGrpc(new PermissionDeniedError("forbidden"));
  assert.equal(mapped.code, grpc.status.PERMISSION_DENIED);
});

test("l'interceptor autorise uniquement les méthodes explicitement configurées", async () => {
  const securityService = {
    Public: {
      path: "/test.Security/Public",
      requestStream: false,
      responseStream: false,
      requestSerialize: serialize,
      requestDeserialize: deserialize,
      responseSerialize: serialize,
      responseDeserialize: deserialize,
    },
    Protected: {
      path: "/test.Security/Protected",
      requestStream: false,
      responseStream: false,
      requestSerialize: serialize,
      requestDeserialize: deserialize,
      responseSerialize: serialize,
      responseDeserialize: deserialize,
    },
    AdminOnly: {
      path: "/test.Security/AdminOnly",
      requestStream: false,
      responseStream: false,
      requestSerialize: serialize,
      requestDeserialize: deserialize,
      responseSerialize: serialize,
      responseDeserialize: deserialize,
    },
    Unlisted: {
      path: "/test.Security/Unlisted",
      requestStream: false,
      responseStream: false,
      requestSerialize: serialize,
      requestDeserialize: deserialize,
      responseSerialize: serialize,
      responseDeserialize: deserialize,
    },
  } as const;
  const policies = {
    "/test.Security/Public": { access: "public" },
    "/test.Security/Protected": { access: "authenticated" },
    "/test.Security/AdminOnly": {
      access: "authenticated",
      roles: ["ADMIN"],
    },
  } as const;
  const server = new grpc.Server({
    interceptors: [
      createAuthInterceptor({
        verifier: verifier(["HS256"]),
        methods: policies,
      }),
    ],
  });
  server.addService(securityService, {
    Public(_call: unknown, callback: (error: null, value: object) => void) {
      callback(null, { ok: true });
    },
    Protected(
      call: grpc.ServerUnaryCall<object, object>,
      callback: grpc.sendUnaryData<object>
    ) {
      callback(null, { principal: getPrincipal(call.metadata) });
    },
    AdminOnly(
      call: grpc.ServerUnaryCall<object, object>,
      callback: grpc.sendUnaryData<object>
    ) {
      callback(null, { principal: getPrincipal(call.metadata) });
    },
    Unlisted(_call: unknown, callback: (error: null, value: object) => void) {
      callback(null, { reachedHandler: true });
    },
  });

  const Client = grpc.makeGenericClientConstructor(
    securityService,
    "SecurityTestClient"
  );
  const address = await new Promise<string>((resolve, reject) => {
    server.bindAsync(
      "127.0.0.1:0",
      grpc.ServerCredentials.createInsecure(),
      (error, port) =>
        error ? reject(error) : resolve(`127.0.0.1:${port}`)
    );
  });
  const client = new Client(address, grpc.credentials.createInsecure());
  const invoke = (
    method: string,
    token?: string,
    spoofedRole?: string
  ): Promise<any> =>
    new Promise((resolve, reject) => {
      const metadata = new grpc.Metadata();
      if (token) {
        metadata.set("authorization", `Bearer ${token}`);
      }
      if (spoofedRole) {
        metadata.set("x-rescuenow-security-principal-role", spoofedRole);
      }
      client[method]({}, metadata, (error: unknown, response: unknown) =>
        error ? reject(error) : resolve(response)
      );
    });

  try {
    assert.deepEqual(await invoke("Public"), { ok: true });
    const citizenToken = signToken("HS256");
    assert.equal(
      (await invoke("Protected", citizenToken)).principal.role,
      "CITIZEN"
    );
    await assert.rejects(invoke("Protected"), (error: grpc.ServiceError) => {
      assert.equal(error.code, grpc.status.UNAUTHENTICATED);
      return true;
    });
    await assert.rejects(
      invoke("AdminOnly", citizenToken, "ADMIN"),
      (error: grpc.ServiceError) => {
        assert.equal(error.code, grpc.status.PERMISSION_DENIED);
        return true;
      }
    );
    await assert.rejects(
      invoke("Unlisted", citizenToken),
      (error: grpc.ServiceError) => {
        assert.equal(error.code, grpc.status.PERMISSION_DENIED);
        return true;
      }
    );
  } finally {
    client.close();
    await new Promise<void>((resolve) => server.tryShutdown(() => resolve()));
  }
});

function serialize(value: unknown): Buffer {
  return Buffer.from(JSON.stringify(value));
}

function deserialize(value: Buffer): unknown {
  return JSON.parse(value.toString("utf8"));
}
