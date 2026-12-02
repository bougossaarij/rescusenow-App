import {
  JwtVerifier,
  TokenVerificationError,
  type Principal,
} from "@rescusenow/security";
import jwt from "jsonwebtoken";
import type { User } from "./domain/user";
import type { RsaKeyMaterial } from "./security/rsaKeyLoader";

export type AuthenticatedPrincipal = Principal;

export class InvalidAccessTokenError extends Error {}

const MAX_ACCESS_TOKEN_TTL_SECONDS = 15 * 60;

export class JwtService {
  readonly verifier: JwtVerifier;

  constructor(
    private readonly secret: string,
    rs256PublicKeys?: RsaKeyMaterial["publicKeys"]
  ) {
    this.verifier = new JwtVerifier({
      issuer: "rescuenow-auth",
      algorithms: rs256PublicKeys ? ["HS256", "RS256"] : ["HS256"],
      hs256Secret: secret,
      ...(rs256PublicKeys ? { rs256PublicKeys } : {}),
      maxTokenLifetimeSeconds: MAX_ACCESS_TOKEN_TTL_SECONDS,
    });
  }

  createAccessToken(user: User): string {
    return jwt.sign(
      { email: user.email, role: user.role },
      this.secret,
      {
        algorithm: "HS256",
        expiresIn: "15m",
        issuer: "rescuenow-auth",
        subject: user.id,
      }
    );
  }

  verifyAccessToken(token: string): AuthenticatedPrincipal {
    try {
      return this.verifier.verify(token);
    } catch (error) {
      if (error instanceof TokenVerificationError) {
        throw new InvalidAccessTokenError("jeton invalide ou expire");
      }
      throw error;
    }
  }
}
