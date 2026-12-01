import type { QueryResultRow } from "pg";
import { pool } from "./pool";
import {
  AmbulanceSummary,
  Emergency,
  EmergencyStatus,
  EmergencyType,
  NewEmergency,
} from "../domain/emergency";

interface EmergencyRow extends QueryResultRow {
  id: string;
  citizen_id: string;
  type: string;
  description: string;
  latitude: number;
  longitude: number;
  status: string;
  reported_at: Date | string;
  ambulance_id: string | null;
  ambulance_plate: string | null;
  ambulance_crew: string | null;
}

function toEmergency(row: EmergencyRow): Emergency {
  return {
    id: row.id,
    citizenId: row.citizen_id,
    type: row.type as EmergencyType,
    description: row.description,
    latitude: row.latitude,
    longitude: row.longitude,
    status: row.status as EmergencyStatus,
    reportedAt:
      row.reported_at instanceof Date
        ? row.reported_at
        : new Date(row.reported_at),
    ambulance: row.ambulance_id
      ? {
          id: row.ambulance_id,
          plate: row.ambulance_plate ?? "",
          crew: row.ambulance_crew ?? "",
        }
      : null,
  };
}

export async function insertEmergency(data: NewEmergency): Promise<Emergency> {
  const result = await pool.query<EmergencyRow>(
    `INSERT INTO emergencies (citizen_id, type, description, latitude, longitude)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [data.citizenId, data.type, data.description, data.latitude, data.longitude]
  );
  return toEmergency(result.rows[0]);
}
export async function findEmergencyById(id: string): Promise<Emergency | null> {
  const result = await pool.query<EmergencyRow>(
    "SELECT * FROM emergencies WHERE id = $1",
    [id]
  );
  return result.rows.length === 0 ? null : toEmergency(result.rows[0]);
}

export async function findEmergencies(
  status: EmergencyStatus | null
): Promise<Emergency[]> {
  const result =
    status === null
      ? await pool.query<EmergencyRow>(
          "SELECT * FROM emergencies ORDER BY reported_at DESC"
        )
      : await pool.query<EmergencyRow>(
          "SELECT * FROM emergencies WHERE status = $1 ORDER BY reported_at DESC",
          [status]
        );
  return result.rows.map(toEmergency);
}
export async function updateStatus(
  id: string,
  expectedStatus: EmergencyStatus,
  newStatus: EmergencyStatus,
  ambulance: AmbulanceSummary | null
): Promise<Emergency | null> {
  const result = await pool.query<EmergencyRow>(
    `WITH updated AS (
       UPDATE emergencies
       SET status = $3,
           ambulance_id = COALESCE($4, ambulance_id),
           ambulance_plate = COALESCE($5, ambulance_plate),
           ambulance_crew = COALESCE($6, ambulance_crew)
       WHERE id = $1 AND status = $2
       RETURNING *
     )
     SELECT updated.*,
            pg_notify(
              'emergency_status_changes',
              json_build_object('id', updated.id, 'status', updated.status)::text
            )
     FROM updated`,
    [
      id,
      expectedStatus,
      newStatus,
      ambulance?.id ?? null,
      ambulance?.plate ?? null,
      ambulance?.crew ?? null,
    ]
  );
  return result.rows.length === 0 ? null : toEmergency(result.rows[0]);
}