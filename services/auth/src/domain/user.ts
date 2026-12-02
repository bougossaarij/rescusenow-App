export const USER_ROLES = [
  "CITIZEN",
  "DISPATCH",
  "AMBULANCE",
  "ADMIN",
] as const;
export type UserRole = (typeof USER_ROLES)[number];

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface NewUser {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
}

export interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface UserCredentials {
  user: User;
  passwordHash: string;
}

export class ValidationError extends Error {}
export class EmailAlreadyExistsError extends Error {}
export class InvalidCredentialsError extends Error {}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_BCRYPT_PASSWORD_BYTES = 72;

function normalizeEmail(value: unknown): string {
  if (typeof value !== "string") {
    throw new ValidationError("email obligatoire");
  }
  const email = value.trim().toLowerCase();
  if (
    email.length === 0 ||
    email.length > 254 ||
    !EMAIL_PATTERN.test(email)
  ) {
    throw new ValidationError("adresse email invalide");
  }
  return email;
}

export function validateRegisterInput(input: unknown): RegisterInput {
  if (typeof input !== "object" || input === null) {
    throw new ValidationError("requete d'inscription invalide");
  }

  if (!("fullName" in input) || typeof input.fullName !== "string") {
    throw new ValidationError("nom obligatoire");
  }
  const fullName = input.fullName.trim();
  if (fullName.length === 0 || fullName.length > 120) {
    throw new ValidationError("nom invalide (1 a 120 caracteres requis)");
  }

  if (!("password" in input) || typeof input.password !== "string") {
    throw new ValidationError("mot de passe obligatoire");
  }
  const passwordBytes = Buffer.byteLength(input.password, "utf8");
  if (passwordBytes < 8 || passwordBytes > MAX_BCRYPT_PASSWORD_BYTES) {
    throw new ValidationError(
      "le mot de passe doit contenir entre 8 et 72 octets UTF-8"
    );
  }

  return {
    fullName,
    email: normalizeEmail("email" in input ? input.email : undefined),
    password: input.password,
  };
}

export function validateLoginInput(input: unknown): LoginInput {
  if (typeof input !== "object" || input === null) {
    throw new ValidationError("requete de connexion invalide");
  }
  if (!("password" in input) || typeof input.password !== "string") {
    throw new ValidationError("mot de passe obligatoire");
  }
  const passwordBytes = Buffer.byteLength(input.password, "utf8");
  if (passwordBytes === 0 || passwordBytes > MAX_BCRYPT_PASSWORD_BYTES) {
    throw new ValidationError("mot de passe invalide");
  }

  return {
    email: normalizeEmail("email" in input ? input.email : undefined),
    password: input.password,
  };
}
