import assert from "node:assert/strict";
import {
  createPublicKey,
  generateKeyPairSync,
  type KeyObject,
} from "node:crypto";
import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { test } from "node:test";
import jwt from "jsonwebtoken";
import {
  InvalidAccessTokenError,
  JwtService,
} from "../src/jwtService";
import {
  loadRsaKeyMaterial,
  readRsaKeyPaths,
  type RsaKeyPaths,
} from "../src/security/rsaKeyLoader";

function createRsaKeyPair() {
  return generateKeyPairSync("rsa", {
    modulusLength: 3072,
    publicKeyEncoding: { type: "spki", format: "pem" },
    privateKeyEncoding: { type: "pkcs8", format: "pem" },
  });
}

function writeKeyFixture(
  privateKey: string,
  publicKeys: Readonly<Record<string, string>>
): { root: string; paths: RsaKeyPaths } {
  const root = mkdtempSync(join(tmpdir(), "rescusenow-auth-rsa-"));
  const publicKeysPath = join(root, "public");
  mkdirSync(publicKeysPath);
  const privateKeyPath = join(root, "private.pem");
  writeFileSync(privateKeyPath, privateKey, { mode: 0o600 });
  for (const [kid, pem] of Object.entries(publicKeys)) {
    writeFileSync(join(publicKeysPath, `${kid}.pem`), pem);
  }
  return {
    root,
    paths: {
      privateKeyPath,
      activeKid: Object.keys(publicKeys)[0],
      publicKeysPath,
    },
  };
}

function removeFixture(root: string): void {
  rmSync(root, { recursive: true, force: true });
}

function exportedPublicKey(key: KeyObject): Buffer {
  return key.export({ format: "der", type: "spki" });
}

test("RSA key paths are optional but must be configured together", () => {
  assert.equal(readRsaKeyPaths({}), undefined);
  assert.throws(
    () => readRsaKeyPaths({ JWT_PRIVATE_KEY_PATH: "C:\\keys\\private.pem" }),
    /doivent etre definies ensemble/
  );
  assert.throws(
    () =>
      readRsaKeyPaths({
        JWT_PRIVATE_KEY_PATH: "relative\\private.pem",
        JWT_ACTIVE_KID: "auth-key",
        JWT_PUBLIC_KEYS_PATH: "C:\\keys\\public",
      }),
    /doivent etre absolus/
  );
});

test("loads a matching private key and multiple public keys by kid", () => {
  const active = createRsaKeyPair();
  const previous = createRsaKeyPair();
  const fixture = writeKeyFixture(active.privateKey, {
    "auth-active": active.publicKey,
    "auth-previous": previous.publicKey,
  });

  try {
    fixture.paths.activeKid = "auth-active";
    const material = loadRsaKeyMaterial(fixture.paths);

    assert.equal(material.activeKid, "auth-active");
    assert.equal(material.privateKey.type, "private");
    assert.equal(Object.keys(material.publicKeys).length, 2);
    assert.deepEqual(
      exportedPublicKey(createPublicKey(material.publicKeys["auth-active"])),
      exportedPublicKey(createPublicKey(active.publicKey))
    );

    const jwtService = new JwtService(
      "rsa-key-loader-test-secret-at-least-32-bytes",
      material.publicKeys
    );
    const userId = "c6fc6c4a-0cac-4719-8e84-4b6f53a2ec5d";
    const rs256Token = jwt.sign(
      { email: "citizen@example.test", role: "CITIZEN" },
      active.privateKey,
      {
        algorithm: "RS256",
        issuer: "rescuenow-auth",
        subject: userId,
        expiresIn: "15m",
        keyid: "auth-active",
      }
    );
    assert.deepEqual(jwtService.verifyAccessToken(rs256Token), {
      userId,
      email: "citizen@example.test",
      role: "CITIZEN",
    });

    const previousKeyToken = jwt.sign(
      { email: "citizen@example.test", role: "CITIZEN" },
      previous.privateKey,
      {
        algorithm: "RS256",
        issuer: "rescuenow-auth",
        subject: userId,
        expiresIn: "15m",
        keyid: "auth-previous",
      }
    );
    assert.deepEqual(jwtService.verifyAccessToken(previousKeyToken), {
      userId,
      email: "citizen@example.test",
      role: "CITIZEN",
    });

    const unknownKidToken = jwt.sign(
      { email: "citizen@example.test", role: "CITIZEN" },
      active.privateKey,
      {
        algorithm: "RS256",
        issuer: "rescuenow-auth",
        subject: userId,
        expiresIn: "15m",
        keyid: "unknown-kid",
      }
    );
    assert.throws(
      () => jwtService.verifyAccessToken(unknownKidToken),
      InvalidAccessTokenError
    );

    const hs256Token = jwtService.createAccessToken({
      id: userId,
      name: "Citizen",
      email: "citizen@example.test",
      role: "CITIZEN",
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    assert.equal(jwt.decode(hs256Token, { complete: true })?.header.alg, "HS256");
  } finally {
    removeFixture(fixture.root);
  }
});

test("rejects private keys in the public key directory", () => {
  const pair = createRsaKeyPair();
  const fixture = writeKeyFixture(pair.privateKey, {
    "auth-active": pair.privateKey,
  });

  try {
    assert.throws(
      () => loadRsaKeyMaterial(fixture.paths),
      /cle privee ne peut pas etre placee dans le trousseau public/
    );
  } finally {
    removeFixture(fixture.root);
  }
});

test("rejects a private key that does not match the active kid", () => {
  const privatePair = createRsaKeyPair();
  const publicPair = createRsaKeyPair();
  const fixture = writeKeyFixture(privatePair.privateKey, {
    "auth-active": publicPair.publicKey,
  });

  try {
    assert.throws(
      () => loadRsaKeyMaterial(fixture.paths),
      /ne correspond pas a la cle publique du JWT_ACTIVE_KID/
    );
  } finally {
    removeFixture(fixture.root);
  }
});
