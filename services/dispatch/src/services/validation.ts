import {
  ASSIGNMENT_STATUSES,
  EMERGENCY_STATUSES,
  type AssignmentListFilters,
  type AssignmentStatus,
  type EmergencyStatus,
  type NewAssignment,
} from "../domain/assignment";
import {
  FailedPreconditionError,
  InvalidArgumentError,
} from "../domain/error";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const STATUS_PREFIX = "ASSIGNMENT_STATUS_";

export function requireUuid(value: string, field: string): string {
  const normalized = value.trim();
  if (!UUID_PATTERN.test(normalized)) {
    throw new InvalidArgumentError(`${field} invalide (un UUID est attendu)`);
  }
  return normalized.toLowerCase();
}

export function validateNewAssignment(input: {
  emergencyId: string;
  ambulanceId: string;
}): NewAssignment {
  return {
    emergencyId: requireUuid(input.emergencyId, "emergency_id"),
    ambulanceId: requireUuid(input.ambulanceId, "ambulance_id"),
  };
}

function optionalUuid(value: string, field: string): string | undefined {
  const normalized = value.trim();
  return normalized === "" ? undefined : requireUuid(normalized, field);
}

export function parseAssignmentStatus(value: string): AssignmentStatus | null {
  const normalized = value.startsWith(STATUS_PREFIX)
    ? value.slice(STATUS_PREFIX.length)
    : value;
  if (normalized === "" || normalized === "UNSPECIFIED") {
    return null;
  }
  if (!(ASSIGNMENT_STATUSES as readonly string[]).includes(normalized)) {
    throw new InvalidArgumentError("status_filter invalide");
  }
  return normalized as AssignmentStatus;
}

export function validateAssignmentListFilters(input: {
  ambulanceId: string;
  emergencyId: string;
  statusFilter: string;
}): AssignmentListFilters {
  const ambulanceId = optionalUuid(input.ambulanceId, "ambulance_id");
  const emergencyId = optionalUuid(input.emergencyId, "emergency_id");
  const status = parseAssignmentStatus(input.statusFilter);
  return {
    ...(ambulanceId ? { ambulanceId } : {}),
    ...(emergencyId ? { emergencyId } : {}),
    ...(status ? { status } : {}),
  };
}

export function optionalReason(value: string, field: string): string | null {
  const reason = value.trim();
  if (reason.length > 1000) {
    throw new InvalidArgumentError(`${field} dépasse 1000 caractères`);
  }
  return reason === "" ? null : reason;
}

export function parseInterventionStatus(value: string): EmergencyStatus {
  const prefix = "EMERGENCY_STATUS_";
  const normalized = value.startsWith(prefix)
    ? value.slice(prefix.length)
    : value;
  if (
    normalized === "" ||
    normalized === "UNSPECIFIED" ||
    !(EMERGENCY_STATUSES as readonly string[]).includes(normalized)
  ) {
    throw new InvalidArgumentError("new_status invalide ou non renseigné");
  }
  if (normalized !== "ON_THE_WAY" && normalized !== "RESOLVED") {
    throw new FailedPreconditionError(
      "Le statut d'intervention doit être ON_THE_WAY ou RESOLVED",
    );
  }
  return normalized;
}
