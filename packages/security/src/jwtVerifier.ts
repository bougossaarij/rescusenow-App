import {
  createPrivateKey,
  createPublicKey,
  KeyObject,
} from "node:crypto";
import type { Secret, JwtPayload } from "jsonwebtoken";
import jwt from "jsonwebtoken";
import { TokenVerificationError } from "./errors";
import { isRole, type Principal } from "./types";

export type JwtAlgorithm = "HS256" | "RS256";

export interface JwtVerifierOptions {
  issuer: string;
  algorithms: readonly JwtAlgorithm[];
  hs256Secret?: Secret;
  rs256PublicKeys?: Readonly<
    Record<string, string | Buffer | KeyObject>
  >;
  audience?: string;
  maxTokenLifetimeSeconds?: number;
  clockToleranceSeconds?: number;
}

const USER_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DEFAULT_MAX_TOKEN_LIFETIME_SECONDS = 15 * 60;

export class JwtVerifier {
  private readonly allowedAlgorithms: ReadonlySet<JwtAlgorithm>;
  private readonly maxTokenLifetimeSeconds: number;
  private readonly clockToleranceSeconds: number;
  private readonly rs256PublicKeys: ReadonlyMap<string, KeyObject>;

  constructor(private readonly options: JwtVerifierOptions) {
    if (options.issuer.trim() === "") {
      throw new Error("JWT issuer must not be empty");
    }
    if (
      options.algorithms.length === 0 ||
      options.algorithms.some(
        (algorithm) => algorithm !== "HS256" && algorithm !== "RS256"
      )
    ) {
      throw new Error("At least one supported JWT algorithm must be allowed");
    }
    if (
      options.algorithms.includes("HS256") &&
      options.hs256Secret === undefined
    ) {
      throw new Error("HS256 is allowed but no verification secret was set");
    }
    if (
      options.algorithms.includes("HS256") &&
      !hasMinimumHs256KeyLength(options.hs256Secret)
    ) {
      throw new Error("HS256 verification secret must be at least 32 bytes");
    }
    if (
      options.algorithms.includes("RS256") &&
      (!options.rs256PublicKeys ||
        Object.keys(options.rs256PublicKeys).length === 0)
    ) {
      throw new Error("RS256 is allowed but no public keys were set");
    }

    const publicKeys = new Map<string, KeyObject>();
    for (const [keyId, key] of Object.entries(options.rs256PublicKeys ?? {})) {
      if (keyId.trim() === "" || keyId.length > 128) {
        throw new Error("RS256 key IDs must contain between 1 and 128 characters");
      }
      publicKeys.set(keyId, parseRsaPublicKey(key));
    }
    this.rs256PublicKeys = publicKeys;

    this.allowedAlgorithms = new Set(options.algorithms);
    this.maxTokenLifetimeSeconds =
      options.maxTokenLifetimeSeconds ??
      DEFAULT_MAX_TOKEN_LIFETIME_SECONDS;
    this.clockToleranceSeconds = options.clockToleranceSeconds ?? 0;

    if (
      !Number.isSafeInteger(this.maxTokenLifetimeSeconds) ||
      this.maxTokenLifetimeSeconds <= 0 ||
      !Number.isSafeInteger(this.clockToleranceSeconds) ||
      this.clockToleranceSeconds < 0
    ) {
      throw new Error("JWT lifetime and clock tolerance settings are invalid");
    }
  }

  verify(token: string): Principal {
    if (typeof token !== "string" || token.length === 0 || token.length > 8192) {
      throw new TokenVerificationError();
    }

    const decoded = jwt.decode(token, { complete: true });
    if (!decoded || typeof decoded === "string") {
      throw new TokenVerificationError();
    }

    const algorithm = decoded.header.alg;
    if (
      (algorithm !== "HS256" && algorithm !== "RS256") ||
      !this.allowedAlgorithms.has(algorithm)
    ) {
      throw new TokenVerificationError();
    }

    const key = this.verificationKey(algorithm, decoded.header.kid);
    let claims: string | JwtPayload;
    try {
      claims = jwt.verify(token, key, {
        algorithms: [algorithm],
        issuer: this.options.issuer,
        ...(this.options.audience
          ? { audience: this.options.audience }
          : {}),
        clockTolerance: this.clockToleranceSeconds,
      });
    } catch {
      throw new TokenVerificationError();
    }

    if (!this.isValidClaims(claims)) {
      throw new TokenVerificationError();
    }

    return {
      userId: claims.sub,
      email: claims.email,
      role: claims.role,
    };
  }

  private verificationKey(
    algorithm: JwtAlgorithm,
    keyId: unknown
  ): Secret {
    if (algorithm === "HS256") {
      if (keyId !== undefined || this.options.hs256Secret === undefined) {
        throw new TokenVerificationError();
      }
      return this.options.hs256Secret;
    }

    if (
      typeof keyId !== "string" ||
      keyId.trim() === "" ||
      keyId.length > 128 ||
      !this.rs256PublicKeys.has(keyId)
    ) {
      throw new TokenVerificationError();
    }

    const publicKey = this.rs256PublicKeys.get(keyId);
    if (!publicKey) {
      throw new TokenVerificationError();
    }
    return publicKey;
  }

  private isValidClaims(
    claims: string | JwtPayload
  ): claims is JwtPayload & {
    sub: string;
    email: string;
    role: Principal["role"];
    iat: number;
    exp: number;
  } {
    const now = Math.floor(Date.now() / 1000);
    if (
      typeof claims !== "object" ||
      claims.iss !== this.options.issuer ||
      typeof claims.sub !== "string" ||
      !USER_ID_PATTERN.test(claims.sub) ||
      typeof claims.email !== "string" ||
      claims.email.length > 254 ||
      !EMAIL_PATTERN.test(claims.email) ||
      claims.email !== claims.email.trim().toLowerCase() ||
      !isRole(claims.role) ||
      typeof claims.iat !== "number" ||
      !Number.isSafeInteger(claims.iat) ||
      claims.iat > now + this.clockToleranceSeconds ||
      typeof claims.exp !== "number" ||
      !Number.isSafeInteger(claims.exp) ||
      claims.exp <= now - this.clockToleranceSeconds ||
      claims.exp <= claims.iat ||
      claims.exp - claims.iat > this.maxTokenLifetimeSeconds
    ) {
      return false;
    }

    return true;
  }
}

function hasMinimumHs256KeyLength(secret: Secret | undefined): boolean {
  if (typeof secret === "string") {
    return Buffer.byteLength(secret, "utf8") >= 32;
  }
  if (Buffer.isBuffer(secret)) {
    return secret.byteLength >= 32;
  }
  return (
    secret instanceof KeyObject &&
    secret.type === "secret" &&
    (secret.symmetricKeySize ?? 0) >= 32
  );
}

function parseRsaPublicKey(
  key: string | Buffer | KeyObject
): KeyObject {
  if (key instanceof KeyObject && key.type !== "public") {
    throw new Error("RS256 verification keys must be public RSA keys");
  }
  if (
    !(key instanceof KeyObject) &&
    isPrivateKeyMaterial(key)
  ) {
    throw new Error("RS256 verification keys must be public RSA keys");
  }

  const publicKey = createPublicKey(key);
  if (publicKey.type !== "public" || publicKey.asymmetricKeyType !== "rsa") {
    throw new Error("RS256 verification keys must be public RSA keys");
  }
  return publicKey;
}

function isPrivateKeyMaterial(key: string | Buffer): boolean {
  const pem = Buffer.isBuffer(key) ? key.toString("utf8") : key;
  if (/-----BEGIN (?:RSA )?PRIVATE KEY-----|-----BEGIN ENCRYPTED PRIVATE KEY-----/.test(pem)) {
    return true;
  }

  try {
    createPrivateKey(key);
    return true;
  } catch {
    return false;
  }
}
