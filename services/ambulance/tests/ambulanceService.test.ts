import { beforeEach, describe, expect, it } from "vitest";
import type { Ambulance, AmbulanceStatus, Location } from "../src/domain/ambulance";
import {
  AlreadyExistsError,
  FailedPreconditionError,
  InvalidArgumentError,
  NotFoundError,
} from "../src/domain/error";
import type { AmbulanceChanges, NewAmbulance } from "../src/repositories/ambulanceRepository";
import { AmbulanceService, type AmbulanceStore } from "../src/services/ambulanceService";

// Faux stockage en mémoire : même comportement que le repository, sans base de données.
class FakeStore implements AmbulanceStore {
  private items = new Map<string, Ambulance>();
  private counter = 0;

  private plateTaken(plate: string, exceptId?: string): boolean {
    return [...this.items.values()].some(
      (a) => a.plateNumber === plate && a.id !== exceptId,
    );
  }

  async create(input: NewAmbulance): Promise<Ambulance> {
    if (this.plateTaken(input.plateNumber)) {
      throw new AlreadyExistsError("immatriculation déjà utilisée");
    }
    const id = `00000000-0000-4000-8000-${String(++this.counter).padStart(12, "0")}`;
    const now = new Date();
    const ambulance: Ambulance = {
      id,
      name: input.name,
      plateNumber: input.plateNumber,
      crewName: input.crewName,
      status: "OFFLINE",
      location: input.location,
      locationUpdatedAt: input.location ? now : null,
      createdAt: now,
      updatedAt: now,
    };
    this.items.set(id, ambulance);
    return ambulance;
  }

  async findById(id: string): Promise<Ambulance | null> {
    return this.items.get(id) ?? null;
  }

  async list(status?: AmbulanceStatus): Promise<Ambulance[]> {
    return [...this.items.values()].filter((a) => !status || a.status === status);
  }

  async update(id: string, changes: AmbulanceChanges): Promise<Ambulance | null> {
    const current = this.items.get(id);
    if (!current) return null;
    if (this.plateTaken(changes.plateNumber, id)) {
      throw new AlreadyExistsError("immatriculation déjà utilisée");
    }
    const updated = { ...current, ...changes, updatedAt: new Date() };
    this.items.set(id, updated);
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    return this.items.delete(id);
  }

  async updateStatus(
    id: string,
    newStatus: AmbulanceStatus,
    allowedFrom: AmbulanceStatus[],
  ): Promise<Ambulance | null> {
    const current = this.items.get(id);
    if (!current || !allowedFrom.includes(current.status)) return null;
    const updated = { ...current, status: newStatus, updatedAt: new Date() };
    this.items.set(id, updated);
    return updated;
  }

  async updateLocation(id: string, location: Location): Promise<Ambulance | null> {
    const current = this.items.get(id);
    if (!current) return null;
    const updated = { ...current, location, locationUpdatedAt: new Date() };
    this.items.set(id, updated);
    return updated;
  }
}

const UNKNOWN_ID = "11111111-1111-4111-8111-111111111111";

describe("AmbulanceService", () => {
  let service: AmbulanceService;

  beforeEach(() => {
    service = new AmbulanceService(new FakeStore());
  });

  const newAmbulance = (plate = "100 TUN 1") =>
    service.createAmbulance({ name: "Ambulance", plateNumber: plate });

  describe("création", () => {
    it("crée une ambulance OFFLINE et normalise l'immatriculation", async () => {
      const a = await newAmbulance("  123   tun 4567 ");
      expect(a.status).toBe("OFFLINE");
      expect(a.plateNumber).toBe("123 TUN 4567");
    });

    it("refuse un nom vide", async () => {
      await expect(
        service.createAmbulance({ name: "   ", plateNumber: "100 TUN 1" }),
      ).rejects.toBeInstanceOf(InvalidArgumentError);
    });

    it("refuse une latitude hors limites", async () => {
      await expect(
        service.createAmbulance({
          name: "A",
          plateNumber: "100 TUN 1",
          location: { latitude: 120, longitude: 10 },
        }),
      ).rejects.toBeInstanceOf(InvalidArgumentError);
    });

    it("refuse une immatriculation en double", async () => {
      await newAmbulance("100 TUN 1");
      await expect(newAmbulance("100 tun 1")).rejects.toBeInstanceOf(AlreadyExistsError);
    });
  });

  describe("consultation", () => {
    it("refuse un identifiant qui n'est pas un UUID", async () => {
      await expect(service.getAmbulanceById("abc")).rejects.toBeInstanceOf(
        InvalidArgumentError,
      );
    });

    it("signale une ambulance inconnue", async () => {
      await expect(service.getAmbulanceById(UNKNOWN_ID)).rejects.toBeInstanceOf(
        NotFoundError,
      );
    });

    it("ne renvoie que les ambulances disponibles", async () => {
      const a = await newAmbulance("100 TUN 1");
      await newAmbulance("100 TUN 2");
      await service.updateAmbulanceStatus(a.id, "AVAILABLE");
      const available = await service.getAvailableAmbulances();
      expect(available.map((x) => x.id)).toEqual([a.id]);
    });
  });

  describe("changement de statut", () => {
    it("refuse OFFLINE vers BUSY", async () => {
      const a = await newAmbulance();
      await expect(service.updateAmbulanceStatus(a.id, "BUSY")).rejects.toBeInstanceOf(
        FailedPreconditionError,
      );
    });

    it("accepte le cycle OFFLINE, AVAILABLE, BUSY, AVAILABLE", async () => {
      const a = await newAmbulance();
      expect((await service.updateAmbulanceStatus(a.id, "AVAILABLE")).status).toBe("AVAILABLE");
      expect((await service.updateAmbulanceStatus(a.id, "BUSY")).status).toBe("BUSY");
      expect((await service.updateAmbulanceStatus(a.id, "AVAILABLE")).status).toBe("AVAILABLE");
    });

    it("refuse une deuxième affectation (BUSY vers BUSY)", async () => {
      const a = await newAmbulance();
      await service.updateAmbulanceStatus(a.id, "AVAILABLE");
      await service.updateAmbulanceStatus(a.id, "BUSY");
      await expect(service.updateAmbulanceStatus(a.id, "BUSY")).rejects.toBeInstanceOf(
        FailedPreconditionError,
      );
    });

    it("accepte AVAILABLE vers AVAILABLE (sans effet)", async () => {
      const a = await newAmbulance();
      await service.updateAmbulanceStatus(a.id, "AVAILABLE");
      expect((await service.updateAmbulanceStatus(a.id, "AVAILABLE")).status).toBe("AVAILABLE");
    });

    it("refuse BUSY vers OFFLINE", async () => {
      const a = await newAmbulance();
      await service.updateAmbulanceStatus(a.id, "AVAILABLE");
      await service.updateAmbulanceStatus(a.id, "BUSY");
      await expect(service.updateAmbulanceStatus(a.id, "OFFLINE")).rejects.toBeInstanceOf(
        FailedPreconditionError,
      );
    });

    it("signale une ambulance inconnue", async () => {
      await expect(
        service.updateAmbulanceStatus(UNKNOWN_ID, "AVAILABLE"),
      ).rejects.toBeInstanceOf(NotFoundError);
    });
  });

  describe("suppression", () => {
    it("refuse de supprimer une ambulance BUSY", async () => {
      const a = await newAmbulance();
      await service.updateAmbulanceStatus(a.id, "AVAILABLE");
      await service.updateAmbulanceStatus(a.id, "BUSY");
      await expect(service.deleteAmbulance(a.id)).rejects.toBeInstanceOf(
        FailedPreconditionError,
      );
    });

    it("supprime une ambulance OFFLINE", async () => {
      const a = await newAmbulance();
      await service.deleteAmbulance(a.id);
      await expect(service.getAmbulanceById(a.id)).rejects.toBeInstanceOf(NotFoundError);
    });
  });

  describe("localisation", () => {
    it("enregistre une position valide", async () => {
      const a = await newAmbulance();
      const updated = await service.updateAmbulanceLocation(a.id, {
        latitude: 36.8,
        longitude: 10.18,
      });
      expect(updated.location).toEqual({ latitude: 36.8, longitude: 10.18 });
      expect(updated.locationUpdatedAt).not.toBeNull();
    });

    it("refuse une longitude invalide", async () => {
      const a = await newAmbulance();
      await expect(
        service.updateAmbulanceLocation(a.id, { latitude: 36.8, longitude: 200 }),
      ).rejects.toBeInstanceOf(InvalidArgumentError);
    });
  });
});
