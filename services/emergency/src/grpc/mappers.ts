import { AmbulanceSummary, Emergency } from "../domain/emergency";
const TYPE_PREFIX = "EMERGENCY_TYPE_";
const STATUS_PREFIX = "EMERGENCY_STATUS_";

export function typeFromProto(value: string): string {
  return value.startsWith(TYPE_PREFIX) ? value.slice(TYPE_PREFIX.length) : value;
}

export function toProtoEmergency(e: Emergency) {
  const ms = e.reportedAt.getTime();
  return {
    id: e.id,
    citizenId: e.citizenId,
    type: TYPE_PREFIX + e.type,
    description: e.description,
    latitude: e.latitude,
    longitude: e.longitude,
    status: STATUS_PREFIX + e.status,
    reportedAt: {
      seconds: Math.floor(ms / 1000),
      nanos: (ms % 1000) * 1_000_000,
    },
    assignedAmbulance: e.ambulance
      ? {
          ambulanceId: e.ambulance.id,
          plateNumber: e.ambulance.plate,
          crewName: e.ambulance.crew,
        }
      : undefined,
  };
}
export function statusFromProto(value: string): string {
  const status = value.startsWith(STATUS_PREFIX)
    ? value.slice(STATUS_PREFIX.length)
    : value;
  return status === "UNSPECIFIED" ? "" : status;
}
export function ambulanceFromProto(a: any): AmbulanceSummary | null {
  if (!a) {
    return null;
  }
  return {
    id: a.ambulanceId ?? "",
    plate: a.plateNumber ?? "",
    crew: a.crewName ?? "",
  };
}