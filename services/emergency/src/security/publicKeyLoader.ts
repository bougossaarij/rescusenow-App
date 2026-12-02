import { createPublicKey, type KeyObject } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { isAbsolute, join, resolve } from "node:path";

const KID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
const PRIVATE_KEY_PEM_PATTERN =
  /-----BEGIN (?:RSA |ENCRYPTED )?PRIVATE KEY-----/;
const CERTIFICATE_PEM_PATTERN =
  /-----BEGIN (?:X509 |TRUSTED )?CERTIFICATE-----/;

export function loadPublicKeys(
  directoryPath: string
): Readonly<Record<string, string>> {
  if (!isAbsolute(directoryPath)) {
    throw new Error("JWT_PUBLIC_KEYS_PATH doit etre un chemin absolu");
  }

  const resolvedPath = resolve(directoryPath);
  const entries = readdirSync(resolvedPath, { withFileTypes: true })
    .filter((entry) => entry.name.endsWith(".pem"))
    .sort((left, right) => left.name.localeCompare(right.name));

  if (entries.length === 0) {
    throw new Error("JWT_PUBLIC_KEYS_PATH ne contient aucun fichier .pem");
  }

  const publicKeys: Record<string, string> = {};
  for (const entry of entries) {
    const kid = entry.name.slice(0, -".pem".length);
    if (!KID_PATTERN.test(kid)) {
      throw new Error(`Nom de fichier de cle publique invalide : ${entry.name}`);
    }
    if (!entry.isFile()) {
      throw new Error(`La cle publique ${entry.name} doit etre un fichier regulier`);
    }

    const pem = readFileSync(join(resolvedPath, entry.name), "utf8");
    if (PRIVATE_KEY_PEM_PATTERN.test(pem)) {
      throw new Error(
        `Une cle privee ne peut pas etre placee dans le trousseau public : ${entry.name}`
      );
    }
    if (CERTIFICATE_PEM_PATTERN.test(pem)) {
      throw new Error(
        `Un certificat TLS ne peut pas etre utilise comme cle JWT : ${entry.name}`
      );
    }

    const publicKey: KeyObject = createPublicKey(pem);
    if (
      publicKey.type !== "public" ||
      publicKey.asymmetricKeyType !== "rsa" ||
      (publicKey.asymmetricKeyDetails?.modulusLength ?? 0) < 3072
    ) {
      throw new Error(
        `La cle publique ${kid} doit etre une cle RSA d'au moins 3072 bits`
      );
    }
    publicKeys[kid] = pem;
  }

  return publicKeys;
}
