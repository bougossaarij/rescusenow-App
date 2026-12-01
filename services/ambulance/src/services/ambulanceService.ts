import type { Ambulance, AmbulanceStatus, Location } from "../domain/ambulance";
import { FailedPreconditionError, NotFoundError } from "../domain/error";
import type {
  AmbulanceChanges,
  NewAmbulance,
} from "../repositories/ambulanceRepository";
import {
  optionalText,
  requireLocation,
  requirePlateNumber,
  requireText,
  requireUuid,
} from "./validation";

// Ce dont le service a besoin pour stocker les ambulances.
// Le repository PostgreSQL le respecte, et les tests utilisent une version en mémoire.
export interface AmbulanceStore {
  create(input: NewAmbulance): Promise<Ambulance>;
  findById(id: string): Promise<Ambulance | null>;
  list(status?: AmbulanceStatus): Promise<Ambulance[]>;
  update(id: string, changes: AmbulanceChanges): Promise<Ambulance | null>;
  delete(id: string): Promise<boolean>;
  updateStatus(
    id: string,
    newStatus: AmbulanceStatus,
    allowedFrom: AmbulanceStatus[],
  ): Promise<Ambulance | null>;
  updateLocation(id: string, location: Location): Promise<Ambulance | null>;
}

// Pour chaque statut demandé, les statuts de départ autorisés.
export const ALLOWED_FROM: Record<AmbulanceStatus, AmbulanceStatus[]> = {
  AVAILABLE: ["OFFLINE", "BUSY", "AVAILABLE"],
  BUSY: ["AVAILABLE"],
  OFFLINE: ["AVAILABLE", "OFFLINE"],
};

export type CreateAmbulanceInput = {
  name: string;
  plateNumber: string;
  crewName?: string;
  location?: Location | null;
};

export type UpdateAmbulanceInput = {
  name: string;
  plateNumber: string;
  crewName?: string;
};

export class AmbulanceService {
  constructor(private readonly store: AmbulanceStore) {}

  async createAmbulance(input: CreateAmbulanceInput): Promise<Ambulance> {
    return this.store.create({
      name: requireText(input.name, "name", 100),
      plateNumber: requirePlateNumber(input.plateNumber),
      crewName: optionalText(input.crewName ?? "", "crewName", 100),
      location: input.location ? requireLocation(input.location) : null,
    });
  }

  async getAmbulanceById(id: string): Promise<Ambulance> {
    return this.mustFind(requireUuid(id, "id"));
  }

  async listAmbulances(status?: AmbulanceStatus): Promise<Ambulance[]> {
    return this.store.list(status);
  }

  async getAvailableAmbulances(): Promise<Ambulance[]> {
    return this.store.list("AVAILABLE");
  }

  async updateAmbulance(id: string, input: UpdateAmbulanceInput): Promise<Ambulance> {
    const validId = requireUuid(id, "id");
    const updated = await this.store.update(validId, {
      name: requireText(input.name, "name", 100),
      plateNumber: requirePlateNumber(input.plateNumber),
      crewName: optionalText(input.crewName ?? "", "crewName", 100),
    });
    if (!updated) {
      throw new NotFoundError(`Ambulance ${validId} introuvable`);
    }
    return updated;
  }

  async deleteAmbulance(id: string): Promise<void> {
    const validId = requireUuid(id, "id");
    const ambulance = await this.mustFind(validId);
    if (ambulance.status === "BUSY") {
      throw new FailedPreconditionError(
        "Impossible de supprimer une ambulance en intervention (BUSY)",
      );
    }
    await this.store.delete(validId);
  }

  async updateAmbulanceStatus(id: string, status: AmbulanceStatus): Promise<Ambulance> {
    const validId = requireUuid(id, "id");
    const updated = await this.store.updateStatus(validId, status, ALLOWED_FROM[status]);
    if (updated) {
      return updated;
    }
    // Pas de mise à jour : soit l'ambulance n'existe pas, soit la transition est interdite.
    const current = await this.store.findById(validId);
    if (!current) {
      throw new NotFoundError(`Ambulance ${validId} introuvable`);
    }
    throw new FailedPreconditionError(
      `Transition interdite : ${current.status} vers ${status}`,
    );
  }

  async updateAmbulanceLocation(id: string, location: Location): Promise<Ambulance> {
    const validId = requireUuid(id, "id");
    const updated = await this.store.updateLocation(validId, requireLocation(location));
    if (!updated) {
      throw new NotFoundError(`Ambulance ${validId} introuvable`);
    }
    return updated;
  }

  private async mustFind(id: string): Promise<Ambulance> {
    const ambulance = await this.store.findById(id);
    if (!ambulance) {
      throw new NotFoundError(`Ambulance ${id} introuvable`);
    }
    return ambulance;
  }
}
