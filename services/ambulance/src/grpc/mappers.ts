import type { Ambulance, AmbulanceStatus } from "../domain/ambulance";
import { InvalidArgumentError } from "../domain/error";

const STATUS_TO_PROTO: Record<AmbulanceStatus, string> = {
  AVAILABLE: "AMBULANCE_STATUS_AVAILABLE",
  BUSY: "AMBULANCE_STATUS_BUSY",
  OFFLINE: "AMBULANCE_STATUS_OFFLINE",
};

const PROTO_TO_STATUS: Record<string, AmbulanceStatus> = {
  AMBULANCE_STATUS_AVAILABLE: "AVAILABLE",
  AMBULANCE_STATUS_BUSY: "BUSY",
  AMBULANCE_STATUS_OFFLINE: "OFFLINE",
};

// Pour un filtre : UNSPECIFIED signifie « pas de filtre ».
export function parseStatusFilter(value: string): AmbulanceStatus | undefined {
  if (value === "AMBULANCE_STATUS_UNSPECIFIED") {
    return undefined;
  }
  return parseStatus(value);
}

// Pour une valeur obligatoire : UNSPECIFIED est refusé.
export function parseStatus(value: string): AmbulanceStatus {
  const status = PROTO_TO_STATUS[value];
  if (!status) {
    throw new InvalidArgumentError("status invalide ou non renseigné");
  }
  return status;
}

// google.protobuf.Timestamp = secondes + nanosecondes depuis 1970.
function toTimestamp(date: Date): { seconds: number; nanos: number } {
  const ms = date.getTime();
  return { seconds: Math.floor(ms / 1000), nanos: (ms % 1000) * 1_000_000 };
}

export function toProtoAmbulance(ambulance: Ambulance) {
  return {
    id: ambulance.id,
    name: ambulance.name,
    plateNumber: ambulance.plateNumber,
    crewName: ambulance.crewName,
    status: STATUS_TO_PROTO[ambulance.status],
    latitude: ambulance.location?.latitude ?? 0,
    longitude: ambulance.location?.longitude ?? 0,
    lastLocationUpdate: ambulance.locationUpdatedAt
      ? toTimestamp(ambulance.locationUpdatedAt)
      : undefined,
    location: ambulance.location ?? undefined,
    locationUpdatedAt: ambulance.locationUpdatedAt
      ? toTimestamp(ambulance.locationUpdatedAt)
      : undefined,
    createdAt: toTimestamp(ambulance.createdAt),
    updatedAt: toTimestamp(ambulance.updatedAt),
  };
}
