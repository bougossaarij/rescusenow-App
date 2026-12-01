import { pool } from "../db/pool";
import type { Ambulance, AmbulanceStatus, Location } from "../domain/ambulance";
import { AlreadyExistsError } from "../domain/error";

// Une ligne telle que PostgreSQL la renvoie (noms de colonnes en snake_case).
type AmbulanceRow = {
  id: string;
  name: string;
  plate_number: string;
  crew_name: string;
  status: AmbulanceStatus;
  latitude: number | null;
  longitude: number | null;
  location_updated_at: Date | null;
  created_at: Date;
  updated_at: Date;
};

const COLUMNS =
  "id, name, plate_number, crew_name, status, latitude, longitude, " +
  "location_updated_at, created_at, updated_at";

function toAmbulance(row: AmbulanceRow): Ambulance {
  return {
    id: row.id,
    name: row.name,
    plateNumber: row.plate_number,
    crewName: row.crew_name,
    status: row.status,
    location:
      row.latitude !== null && row.longitude !== null
        ? { latitude: row.latitude, longitude: row.longitude }
        : null,
    locationUpdatedAt: row.location_updated_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// Code d'erreur PostgreSQL pour « violation de contrainte d'unicité ».
function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as { code?: string }).code === "23505"
  );
}

export type NewAmbulance = {
  name: string;
  plateNumber: string;
  crewName: string;
  location: Location | null;
};

export type AmbulanceChanges = {
  name: string;
  plateNumber: string;
  crewName: string;
};

export class AmbulanceRepository {
  async create(input: NewAmbulance): Promise<Ambulance> {
    try {
      const result = await pool.query<AmbulanceRow>(
        `INSERT INTO ambulance.ambulances
           (name, plate_number, crew_name, latitude, longitude, location_updated_at)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING ${COLUMNS}`,
        [
          input.name,
          input.plateNumber,
          input.crewName,
          input.location?.latitude ?? null,
          input.location?.longitude ?? null,
          input.location ? new Date() : null,
        ],
      );
      return toAmbulance(result.rows[0]);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new AlreadyExistsError(
          `Une ambulance avec l'immatriculation ${input.plateNumber} existe déjà`,
        );
      }
      throw error;
    }
  }

  async findById(id: string): Promise<Ambulance | null> {
    const result = await pool.query<AmbulanceRow>(
      `SELECT ${COLUMNS} FROM ambulance.ambulances WHERE id = $1`,
      [id],
    );
    return result.rows[0] ? toAmbulance(result.rows[0]) : null;
  }

  async list(status?: AmbulanceStatus): Promise<Ambulance[]> {
    const result = status
      ? await pool.query<AmbulanceRow>(
          `SELECT ${COLUMNS} FROM ambulance.ambulances
           WHERE status = $1 ORDER BY created_at`,
          [status],
        )
      : await pool.query<AmbulanceRow>(
          `SELECT ${COLUMNS} FROM ambulance.ambulances ORDER BY created_at`,
        );
    return result.rows.map(toAmbulance);
  }

  async update(id: string, changes: AmbulanceChanges): Promise<Ambulance | null> {
    try {
      const result = await pool.query<AmbulanceRow>(
        `UPDATE ambulance.ambulances
         SET name = $2, plate_number = $3, crew_name = $4, updated_at = now()
         WHERE id = $1
         RETURNING ${COLUMNS}`,
        [id, changes.name, changes.plateNumber, changes.crewName],
      );
      return result.rows[0] ? toAmbulance(result.rows[0]) : null;
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new AlreadyExistsError(
          `Une ambulance avec l'immatriculation ${changes.plateNumber} existe déjà`,
        );
      }
      throw error;
    }
  }

  async delete(id: string): Promise<boolean> {
    const result = await pool.query(
      "DELETE FROM ambulance.ambulances WHERE id = $1",
      [id],
    );
    return (result.rowCount ?? 0) > 0;
  }

  // Change le statut seulement si le statut actuel est dans `allowedFrom`.
  // Renvoie null si l'ambulance n'existe pas OU si la transition n'est pas permise.
  async updateStatus(
    id: string,
    newStatus: AmbulanceStatus,
    allowedFrom: AmbulanceStatus[],
  ): Promise<Ambulance | null> {
    const result = await pool.query<AmbulanceRow>(
      `UPDATE ambulance.ambulances
       SET status = $2, updated_at = now()
       WHERE id = $1 AND status = ANY($3::text[])
       RETURNING ${COLUMNS}`,
      [id, newStatus, allowedFrom],
    );
    return result.rows[0] ? toAmbulance(result.rows[0]) : null;
  }

  async updateLocation(id: string, location: Location): Promise<Ambulance | null> {
    const result = await pool.query<AmbulanceRow>(
      `UPDATE ambulance.ambulances
       SET latitude = $2, longitude = $3,
           location_updated_at = now(), updated_at = now()
       WHERE id = $1
       RETURNING ${COLUMNS}`,
      [id, location.latitude, location.longitude],
    );
    return result.rows[0] ? toAmbulance(result.rows[0]) : null;
  }
}

export const ambulanceRepository = new AmbulanceRepository();
