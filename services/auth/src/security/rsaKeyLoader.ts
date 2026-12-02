import { createPrivateKey, createPublicKey, type KeyObject } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { isAbsolute, join, resolve } from "node:path";

const KID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
const PRIVATE_KEY_PEM_PATTERN =
  /-----BEGIN (?:RSA |ENCRYPTED )?PRIVATE KEY-----/;

export interface RsaKeyPaths {
  privateKeyPath: string;
  activeKid: string;
  publicKeysPath: string;
}

export interface RsaKeyMaterial {
  activeKid: string;
  privateKey: KeyObject;
  publicKeys: Readonly<Record<string, string>>;
}

export function readRsaKeyPaths(
  env: NodeJS.ProcessEnv
): RsaKeyPaths | undefined {
  const privateKeyPath = env.JWT_PRIVATE_KEY_PATH?.trim() || undefined;
  const activeKid = env.JWT_ACTIVE_KID?.trim() || undefined;
  const publicKeysPath = env.JWT_PUBLIC_KEYS_PATH?.trim() || undefined;
  const configuredValues = [privateKeyPath, activeKid, publicKeysPath];

  if (configuredValues.every((value) => value === undefined)) {
    return undefined;
  }
  if (!privateKeyPath || !activeKid || !publicKeysPath) {
    throw new Error(
      "JWT_PRIVATE_KEY_PATH, JWT_ACTIVE_KID et JWT_PUBLIC_KEYS_PATH doivent etre definies ensemble"
    );
  }
  if (!KID_PATTERN.test(activeKid)) {
    throw new Error(
      "JWT_ACTIVE_KID doit contenir 1 a 64 caracteres alphanumeriques, _ ou -"
    );
  }
  if (!isAbsolute(privateKeyPath) || !isAbsolute(publicKeysPath)) {
    throw new Error("Les chemins des cles JWT doivent etre absolus");
  }

  return {
    privateKeyPath: resolve(privateKeyPath),
    activeKid,
    publicKeysPath: resolve(publicKeysPath),
  };
}

export function loadRsaKeyMaterial(paths: RsaKeyPaths): RsaKeyMaterial {
  const privateKey = createPrivateKey(readFileSync(paths.privateKeyPath));
  assertRsa3072OrStronger(privateKey, "JWT private key", "private");

  const publicKeys: Record<string, string> = {};
  const parsedPublicKeys: Record<string, KeyObject> = {};
  const entries = readdirSync(paths.publicKeysPath, { withFileTypes: true })
    .filter((entry) => entry.name.endsWith(".pem"))
    .sort((left, right) => left.name.localeCompare(right.name));

  if (entries.length === 0) {
    throw new Error("JWT_PUBLIC_KEYS_PATH ne contient aucun fichier .pem");
  }

  for (const entry of entries) {
    const kid = entry.name.slice(0, -".pem".length);
    if (!KID_PATTERN.test(kid)) {
      throw new Error(`Nom de fichier de cle publique invalide : ${entry.name}`);
    }
    if (!entry.isFile()) {
      throw new Error(`La cle publique ${entry.name} doit etre un fichier regulier`);
    }

    const pem = readFileSync(join(paths.publicKeysPath, entry.name), "utf8");
    if (PRIVATE_KEY_PEM_PATTERN.test(pem)) {
      throw new Error(
        `Une cle privee ne peut pas etre placee dans le trousseau public : ${entry.name}`
      );
    }

    const publicKey = createPublicKey(pem);
    assertRsa3072OrStronger(publicKey, `JWT public key ${kid}`, "public");
    publicKeys[kid] = pem;
    parsedPublicKeys[kid] = publicKey;
  }

  const activePublicKey = parsedPublicKeys[paths.activeKid];
  if (!activePublicKey) {
    throw new Error("JWT_ACTIVE_KID doit correspondre a un fichier <kid>.pem");
  }

  const derivedPublicKey = createPublicKey(privateKey);
  if (
    !derivedPublicKey
      .export({ format: "der", type: "spki" })
      .equals(activePublicKey.export({ format: "der", type: "spki" }))
  ) {
    throw new Error(
      "La cle privee JWT ne correspond pas a la cle publique du JWT_ACTIVE_KID"
    );
  }

  return {
    activeKid: paths.activeKid,
    privateKey,
    publicKeys,
  };
}

function assertRsa3072OrStronger(
  key: KeyObject,
  name: string,
  expectedType: "private" | "public"
): void {
  if (
    key.type !== expectedType ||
    key.asymmetricKeyType !== "rsa" ||
    (key.asymmetricKeyDetails?.modulusLength ?? 0) < 3072
  ) {
    throw new Error(
      `${name} doit etre une cle RSA ${expectedType} d'au moins 3072 bits`
    );
  }
}
