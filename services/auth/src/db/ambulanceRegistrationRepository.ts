import type { PoolClient, QueryResultRow } from "pg";
import {
  AmbulanceRegistrationAlreadyReviewedError,
  AmbulanceRegistrationNotFoundError,
  type AmbulanceRegistrationRequest,
  type AmbulanceRegistrationRepository,
  type AmbulanceRegistrationStatus,
  type NewAmbulanceRegistrationRequest,
} from "../domain/ambulanceRegistration";
import { EmailAlreadyExistsError } from "../domain/user";
import { pool } from "./pool";

interface RegistrationRow extends QueryResultRow {
  id: string;
  name: string;
  email: string;
  status: AmbulanceRegistrationStatus;
  created_at: Date | string;
  reviewed_at: Date | string | null;
}

interface LockedRegistrationRow extends RegistrationRow {
  password_hash: string | null;
}

const PUBLIC_COLUMNS = "id, name, email, status, created_at, reviewed_at";

function toRequest(row: RegistrationRow): AmbulanceRegistrationRequest {
  return {
    id: row.id,
    fullName: row.name,
    email: row.email,
    status: row.status,
    createdAt:
      row.created_at instanceof Date
        ? row.created_at
        : new Date(row.created_at),
    reviewedAt:
      row.reviewed_at === null
        ? null
        : row.reviewed_at instanceof Date
          ? row.reviewed_at
          : new Date(row.reviewed_at),
  };
}

function isUniqueViolation(
  error: unknown,
  constraint: string
): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23505" &&
    "constraint" in error &&
    error.constraint === constraint
  );
}

async function rollback(client: PoolClient): Promise<void> {
  try {
    await client.query("ROLLBACK");
  } catch (error) {
    console.error("Erreur lors de l'annulation d'une revue d'inscription :", error);
  }
}

export const ambulanceRegistrationRepository: AmbulanceRegistrationRepository = {
  async pendingEmailExists(email) {
    const result = await pool.query<{ exists: boolean }>(
      `SELECT EXISTS (
         SELECT 1
         FROM ambulance_registration_requests
         WHERE email = $1 AND status = 'PENDING'
       ) AS exists`,
      [email]
    );
    return result.rows[0].exists;
  },

  async createPending(
    request: NewAmbulanceRegistrationRequest
  ): Promise<AmbulanceRegistrationRequest> {
    try {
      const result = await pool.query<RegistrationRow>(
        `INSERT INTO ambulance_registration_requests (name, email, password_hash)
         VALUES ($1, $2, $3)
         RETURNING ${PUBLIC_COLUMNS}`,
        [request.fullName, request.email, request.passwordHash]
      );
      return toRequest(result.rows[0]);
    } catch (error) {
      if (
        isUniqueViolation(
          error,
          "ambulance_registration_requests_pending_email_key"
        )
      ) {
        throw new EmailAlreadyExistsError(
          "une demande est déjà en attente pour cette adresse email"
        );
      }
      throw error;
    }
  },

  async listPending(): Promise<AmbulanceRegistrationRequest[]> {
    const result = await pool.query<RegistrationRow>(
      `SELECT ${PUBLIC_COLUMNS}
       FROM ambulance_registration_requests
       WHERE status = 'PENDING'
       ORDER BY created_at ASC`
    );
    return result.rows.map(toRequest);
  },

  async review(
    requestId,
    reviewerId,
    approve
  ): Promise<AmbulanceRegistrationRequest> {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const selected = await client.query<LockedRegistrationRow>(
        `SELECT ${PUBLIC_COLUMNS}, password_hash
         FROM ambulance_registration_requests
         WHERE id = $1
         FOR UPDATE`,
        [requestId]
      );
      const request = selected.rows[0];
      if (!request) {
        throw new AmbulanceRegistrationNotFoundError(
          "demande d'inscription introuvable"
        );
      }
      if (request.status !== "PENDING") {
        throw new AmbulanceRegistrationAlreadyReviewedError(
          "cette demande a déjà été traitée"
        );
      }

      let userId: string | null = null;
      if (approve) {
        if (!request.password_hash) {
          throw new Error(
            "La demande en attente ne contient pas de hash de mot de passe."
          );
        }
        const createdUser = await client.query<{ id: string }>(
          `INSERT INTO users (name, email, password_hash, role)
           VALUES ($1, $2, $3, 'AMBULANCE')
           RETURNING id`,
          [request.name, request.email, request.password_hash]
        );
        userId = createdUser.rows[0].id;
      }

      const updated = await client.query<RegistrationRow>(
        `UPDATE ambulance_registration_requests
         SET status = $2,
             password_hash = NULL,
             reviewed_at = now(),
             reviewed_by = $3,
             user_id = $4
         WHERE id = $1
         RETURNING ${PUBLIC_COLUMNS}`,
        [
          requestId,
          approve ? "APPROVED" : "REJECTED",
          reviewerId,
          userId,
        ]
      );
      await client.query("COMMIT");
      return toRequest(updated.rows[0]);
    } catch (error) {
      await rollback(client);
      if (isUniqueViolation(error, "users_email_key")) {
        throw new EmailAlreadyExistsError(
          "cette adresse email est déjà utilisée par un compte"
        );
      }
      throw error;
    } finally {
      client.release();
    }
  },
};
