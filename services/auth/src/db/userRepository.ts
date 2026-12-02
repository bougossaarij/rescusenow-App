import type { QueryResultRow } from "pg";
import {
  EmailAlreadyExistsError,
  type NewUser,
  type User,
  type UserCredentials,
  type UserRole,
} from "../domain/user";
import type { UserRepository as UserRepositoryContract } from "../domain/userRepository";
import { pool } from "./pool";

interface UserRow extends QueryResultRow {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at: Date | string;
  updated_at: Date | string;
}

function toUser(row: UserRow): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    isActive: row.is_active,
    createdAt:
      row.created_at instanceof Date
        ? row.created_at
        : new Date(row.created_at),
    updatedAt:
      row.updated_at instanceof Date
        ? row.updated_at
        : new Date(row.updated_at),
  };
}

function isEmailUniqueViolation(error: unknown): boolean {
  if (typeof error !== "object" || error === null || !("code" in error)) {
    return false;
  }
  return (
    error.code === "23505" &&
    "constraint" in error &&
    error.constraint === "users_email_key"
  );
}

export const userRepository: UserRepositoryContract = {
  async emailExists(email: string): Promise<boolean> {
    const result = await pool.query<{ exists: boolean }>(
      "SELECT EXISTS (SELECT 1 FROM users WHERE email = $1) AS exists",
      [email]
    );
    return result.rows[0].exists;
  },

  async create(user: NewUser): Promise<User> {
    try {
      const result = await pool.query<UserRow>(
        `INSERT INTO users (name, email, password_hash, role)
         VALUES ($1, $2, $3, $4)
         RETURNING id, name, email, role, is_active, created_at, updated_at`,
        [user.name, user.email, user.passwordHash, user.role]
      );
      return toUser(result.rows[0]);
    } catch (error) {
      if (isEmailUniqueViolation(error)) {
        throw new EmailAlreadyExistsError(
          "cette adresse email est deja utilisee"
        );
      }
      throw error;
    }
  },

  async findByEmail(email: string): Promise<UserCredentials | null> {
    const result = await pool.query<UserRow & { password_hash: string }>(
      `SELECT id, name, email, role, is_active, created_at, updated_at,
              password_hash
       FROM users
       WHERE email = $1`,
      [email]
    );
    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      user: toUser(row),
      passwordHash: row.password_hash,
    };
  },

  async findById(id: string): Promise<User | null> {
    const result = await pool.query<UserRow>(
      `SELECT id, name, email, role, is_active, created_at, updated_at
       FROM users
       WHERE id = $1`,
      [id]
    );
    return result.rows.length === 0 ? null : toUser(result.rows[0]);
  },
};
