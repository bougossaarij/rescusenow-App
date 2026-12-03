import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { loadPublicKeys } from "./security/publicKeyLoader";

const envPath = resolve(__dirname, "../../../.env");
if (existsSync(envPath)) {
  process.loadEnvFile(envPath);
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Variable d'environnement manquante : ${name}`);
  }
  return value;
}

const jwtHs256Secret = required("JWT_HS256_SECRET");
if (Buffer.byteLength(jwtHs256Secret, "utf8") < 32) {
  throw new Error("JWT_HS256_SECRET doit contenir au moins 32 octets");
}
const jwtPublicKeysPath = process.env.JWT_PUBLIC_KEYS_PATH;

export const config = {
  grpcHost: process.env.EMERGENCY_GRPC_HOST?.trim() || "127.0.0.1",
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
};