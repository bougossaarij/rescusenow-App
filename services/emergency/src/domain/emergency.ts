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