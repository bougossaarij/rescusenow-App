export type AmbulanceStatus = "AVAILABLE" | "BUSY" | "OFFLINE";

export type Location = {
  latitude: number;
  longitude: number;
};

export type Ambulance = {
  id: string;
  name: string;
  plateNumber: string;
  crewName: string;
  status: AmbulanceStatus;
  location: Location | null; // null tant que la position est inconnue
  locationUpdatedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};
