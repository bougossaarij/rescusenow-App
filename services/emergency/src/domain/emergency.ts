export const EMERGENCY_TYPES = [
  "ACCIDENT",
  "MEDICAL_EMERGENCY",
  "FIRE",
  "OTHER",
] as const;
export type EmergencyType = (typeof EMERGENCY_TYPES)[number];

export const EMERGENCY_STATUSES = [
  "REPORTED",
  "ASSIGNED",
  "ON_THE_WAY",
  "RESOLVED",
] as const;
export type EmergencyStatus = (typeof EMERGENCY_STATUSES)[number];

export interface AmbulanceSummary {
  id: string;
  plate: string;
  crew: string;
}

export interface Emergency {
  id: string;
  citizenId: string;
  type: EmergencyType;
  description: string;
  latitude: number;
  longitude: number;
  status: EmergencyStatus;
  reportedAt: Date;
  ambulance: AmbulanceSummary | null;
}

export interface NewEmergency {
  citizenId: string;
  type: EmergencyType;
  description: string;
  latitude: number;
  longitude: number;
}

export class ValidationError extends Error {}

export function validateNewEmergency(input: {
  citizenId: string;
  type: string;
  description: string;
  latitude: number;
  longitude: number;
}): NewEmergency {
  const citizenId = input.citizenId.trim();
  if (citizenId === "") {
    throw new ValidationError("citizen_id est obligatoire");
  }
  if (!(EMERGENCY_TYPES as readonly string[]).includes(input.type)) {
    throw new ValidationError("type d'urgence invalide");
  }
  if (
    !Number.isFinite(input.latitude) ||
    input.latitude < -90 ||
    input.latitude > 90
  ) {
    throw new ValidationError("latitude invalide (entre -90 et 90)");
  }
  if (
    !Number.isFinite(input.longitude) ||
    input.longitude < -180 ||
    input.longitude > 180
  ) {
    throw new ValidationError("longitude invalide (entre -180 et 180)");
  }
  const description = input.description.trim();
  if (description.length > 1000) {
    throw new ValidationError("description trop longue (1000 caracteres max)");
  }
  return {
    citizenId,
    type: input.type as EmergencyType,
    description,
    latitude: input.latitude,
    longitude: input.longitude,
  };

}
export class NotFoundError extends Error {}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function validateEmergencyId(id: string): string {
  const trimmed = id.trim();
  if (!UUID_REGEX.test(trimmed)) {
    throw new ValidationError("identifiant invalide");
  }
  return trimmed;
}

export function parseStatusFilter(status: string): EmergencyStatus | null {
  if (status === "") {
    return null;
  }
  if (!(EMERGENCY_STATUSES as readonly string[]).includes(status)) {
    throw new ValidationError("statut invalide");
  }
  return status as EmergencyStatus;

}
export class InvalidTransitionError extends Error {}

const NEXT_STATUS: Record<EmergencyStatus, EmergencyStatus | null> = {
  REPORTED: "ASSIGNED",
  ASSIGNED: "ON_THE_WAY",
  ON_THE_WAY: "RESOLVED",
  RESOLVED: null,
};

export function assertTransition(
  current: EmergencyStatus,
  next: EmergencyStatus
): void {
  if (NEXT_STATUS[current] !== next) {
    throw new InvalidTransitionError(
      `transition interdite : ${current} -> ${next}`
    );
  }
}

export interface StatusUpdate {
  newStatus: EmergencyStatus;
  ambulance: AmbulanceSummary | null;
}

export function validateStatusUpdate(input: {
  newStatus: string;
  ambulance: AmbulanceSummary | null;
}): StatusUpdate {
  if (!(EMERGENCY_STATUSES as readonly string[]).includes(input.newStatus)) {
    throw new ValidationError("nouveau statut invalide");
  }
  const newStatus = input.newStatus as EmergencyStatus;
  if (newStatus !== "ASSIGNED") {
    return { newStatus, ambulance: null };
  }
  const ambulanceId = input.ambulance?.id.trim() ?? "";
  if (input.ambulance === null || ambulanceId === "") {
    throw new ValidationError("ambulance obligatoire pour le statut ASSIGNED");
  }
  return {
    newStatus,
    ambulance: {
      id: ambulanceId,
      plate: input.ambulance.plate.trim(),
      crew: input.ambulance.crew.trim(),
    },
  };
}