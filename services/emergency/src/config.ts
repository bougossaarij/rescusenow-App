import { existsSync } from "node:fs";
import { isAbsolute } from "node:path";
import { loadPublicKeys } from "./security/publicKeyLoader";

if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Variable d'environnement manquante : ${name}`);
  }
  return value;
}

function requiredAbsolutePath(name: string): string {
  const value = required(name);
  if (!isAbsolute(value)) {
    throw new Error(`La variable ${name} doit contenir un chemin absolu`);
  }
  return value;
}

const jwtHs256Secret = required("JWT_HS256_SECRET");
if (Buffer.byteLength(jwtHs256Secret, "utf8") < 32) {
  throw new Error("JWT_HS256_SECRET doit contenir au moins 32 octets");
}
const jwtPublicKeysPath = process.env.JWT_PUBLIC_KEYS_PATH;

export const config = {
  port: Number(process.env.PORT ?? 50051),
  db: {
    host: required("DB_HOST"),
    port: Number(process.env.DB_PORT ?? 5432),
    database: required("DB_NAME"),
    user: required("DB_USER"),
    password: required("DB_PASSWORD"),
    schema: process.env.EMERGENCY_DB_SCHEMA ?? process.env.DB_SCHEMA ?? "emergency",
  },
  jwt: {
    issuer: process.env.JWT_ISSUER ?? "rescuenow-auth",
    hs256Secret: jwtHs256Secret,
    rs256PublicKeys: jwtPublicKeysPath ? loadPublicKeys(jwtPublicKeysPath) : {},
  },
  grpcTls: {
    certificatePath: requiredAbsolutePath("EMERGENCY_TLS_CERT_PATH"),
    privateKeyPath: requiredAbsolutePath("EMERGENCY_TLS_KEY_PATH"),
  },
};