import type { EmergencyStatus } from "../../domain/assignment";

export type RemoteAmbulanceStatus = "AVAILABLE" | "BUSY" | "OFFLINE";
export type RemoteEmergencyStatus = EmergencyStatus;

export interface RemoteAmbulance {
  id: string;
  status: RemoteAmbulanceStatus;
  plateNumber: string;
  crewName: string;
}

export interface RemoteAmbulanceSummary {
  ambulanceId: string;
  plateNumber: string;
  crewName: string;
}

export interface RemoteEmergency {
  id: string;
  status: RemoteEmergencyStatus;
  assignedAmbulance: RemoteAmbulanceSummary | null;
}

export interface AmbulanceGateway {
  getAmbulance(id: string): Promise<RemoteAmbulance>;
  getAvailableAmbulances(): Promise<RemoteAmbulance[]>;
  updateStatus(
    id: string,
    status: RemoteAmbulanceStatus,
  ): Promise<RemoteAmbulance>;
  close(): void;
}

export interface EmergencyGateway {
  getEmergency(id: string): Promise<RemoteEmergency>;
  updateStatus(
    id: string,
    status: RemoteEmergencyStatus,
    ambulance?: RemoteAmbulanceSummary,
  ): Promise<RemoteEmergency>;
  close(): void;
}
