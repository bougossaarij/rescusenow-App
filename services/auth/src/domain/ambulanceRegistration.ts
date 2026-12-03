import { ValidationError } from "./user";

export type AmbulanceRegistrationStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface AmbulanceRegistrationRequest {
  id: string;
  fullName: string;
  email: string;
  status: AmbulanceRegistrationStatus;
  createdAt: Date;
  reviewedAt: Date | null;
}

export interface NewAmbulanceRegistrationRequest {
  fullName: string;
  email: string;
  passwordHash: string;
}

export interface AmbulanceRegistrationRepository {
  pendingEmailExists(email: string): Promise<boolean>;
  createPending(
    request: NewAmbulanceRegistrationRequest
  ): Promise<AmbulanceRegistrationRequest>;
  listPending(): Promise<AmbulanceRegistrationRequest[]>;
  review(
    requestId: string,
    reviewerId: string,
    approve: boolean
  ): Promise<AmbulanceRegistrationRequest>;
}

export class AmbulanceRegistrationNotFoundError extends Error {}
export class AmbulanceRegistrationAlreadyReviewedError extends Error {}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function validateAmbulanceRegistrationId(id: unknown): string {
  if (typeof id !== "string" || !UUID_PATTERN.test(id.trim())) {
    throw new ValidationError("identifiant de demande invalide");
  }
  return id.trim();
}
