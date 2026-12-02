import { existsSync } from "node:fs";
import {
  loadRsaKeyMaterial,
  readRsaKeyPaths,
} from "./security/rsaKeyLoader";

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

function positiveInteger(name: string, value: string): number {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0 || parsed > 65535) {
    throw new Error(`Variable d'environnement invalide : ${name}`);
  }
  return parsed;
}

const jwtSecret = required("JWT_SECRET");
if (Buffer.byteLength(jwtSecret, "utf8") < 32) {
  throw new Error("JWT_SECRET doit contenir au moins 32 octets");
}

const jwtRsaKeyPaths = readRsaKeyPaths(process.env);
const jwtRsaKeys = jwtRsaKeyPaths
  ? loadRsaKeyMaterial(jwtRsaKeyPaths)
  : undefined;

export const config = {
  port: positiveInteger("PORT", process.env.PORT ?? "50054"),
  db: {
    host: required("DB_HOST"),
    port: positiveInteger("DB_PORT", process.env.DB_PORT ?? "5432"),
    database: required("DB_NAME"),
    user: required("DB_USER"),
    password: required("DB_PASSWORD"),
  },
  jwtSecret,
  jwtRsaKeys,
};
