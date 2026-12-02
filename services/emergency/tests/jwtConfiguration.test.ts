import assert from "node:assert/strict";
import { createHmac, generateKeyPairSync, sign } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createEmergencyJwtVerifier } from "../src/security/jwt";
import { loadPublicKeys } from "../src/security/publicKeyLoader";

const HS256_SECRET = "unit-test-secret-with-at-least-32-bytes";
const RSA_KEY_ID = "test-rsa-key";
const USER_ID = "10000000-0000-4000-8000-000000000001";
const rsaPair = generateKeyPairSync("rsa", { modulusLength: 3072 });
const rsaPublicKey = rsaPair.publicKey
  .export({ type: "spki", format: "pem" })
  .toString();

function issueToken(options: {
  algorithm: "HS256" | "RS256";
  issuer?: string;
  lifetimeSeconds?: number;
  expired?: boolean;
}): string {
  const now = Math.floor(Date.now() / 1000);
  const header = {
    alg: options.algorithm,
    typ: "JWT",
    ...(options.algorithm === "RS256" ? { kid: RSA_KEY_ID } : {}),
  };
  const payload = {
    sub: USER_ID,
    email: "citizen@example.test",
    role: "CITIZEN",
    iss: options.issuer ?? "rescuenow-auth",
    iat: now,
    exp: options.expired
      ? now - 1
      : now + (options.lifetimeSeconds ?? 600),
  };
  const signingInput = [
    Buffer.from(JSON.stringify(header)).toString("base64url"),
    Buffer.from(JSON.stringify(payload)).toString("base64url"),
  ].join(".");
  const signature =
    options.algorithm === "HS256"
      ? createHmac("sha256", HS256_SECRET)
          .update(signingInput)
          .digest("base64url")
      : sign("RSA-SHA256", Buffer.from(signingInput), rsaPair.privateKey)
          .toString("base64url");
  return `${signingInput}.${signature}`;
}

function createVerifier(
  rs256PublicKeys?: Readonly<Record<string, string>>
) {
  return createEmergencyJwtVerifier({
    issuer: "rescuenow-auth",
    hs256Secret: HS256_SECRET,
    ...(rs256PublicKeys ? { rs256PublicKeys } : {}),
  });
}

test("HS256-only mode accepts HS256 and rejects invalid or RS256 tokens", () => {
  const verifier = createVerifier();
  const validToken = issueToken({ algorithm: "HS256" });

  assert.deepEqual(verifier.verify(validToken), {
    userId: USER_ID,
    email: "citizen@example.test",
    role: "CITIZEN",
  });
  assert.throws(() => verifier.verify("not-a-jwt"));
  assert.throws(() =>
    verifier.verify(issueToken({ algorithm: "HS256", expired: true }))
  );
  assert.throws(() =>
    verifier.verify(issueToken({ algorithm: "HS256", issuer: "other-issuer" }))
  );
  assert.throws(() =>
    verifier.verify(
      issueToken({ algorithm: "HS256", lifetimeSeconds: 15 * 60 + 1 })
    )
  );
  assert.throws(() => verifier.verify(issueToken({ algorithm: "RS256" })));
});

test("RS256 is enabled only when public keys are configured", () => {
  const verifier = createVerifier({ [RSA_KEY_ID]: rsaPublicKey });

  assert.deepEqual(verifier.verify(issueToken({ algorithm: "RS256" })), {
    userId: USER_ID,
    email: "citizen@example.test",
    role: "CITIZEN",
  });
  assert.deepEqual(verifier.verify(issueToken({ algorithm: "HS256" })), {
    userId: USER_ID,
    email: "citizen@example.test",
    role: "CITIZEN",
  });
});

test("TLS certificates are rejected as JWT public keys", () => {
  const directory = mkdtempSync(join(tmpdir(), "rescusenow-emergency-jwt-"));
  try {
    writeFileSync(
      join(directory, "tls-cert.pem"),
      "-----BEGIN CERTIFICATE-----\nnot-a-certificate\n-----END CERTIFICATE-----\n"
    );
    assert.throws(
      () => loadPublicKeys(directory),
      /certificat TLS ne peut pas etre utilise comme cle JWT/
    );
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
