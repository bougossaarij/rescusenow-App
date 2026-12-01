import { pool } from "./pool";
import {
  Emergency,
  EmergencyStatus,
  EmergencyType,
  NewEmergency,
} from "../domain/emergency";

function toEmergency(row: any): Emergency {
  return {
    id: row.id,
    citizenId: row.citizen_id,
    type: row.type as EmergencyType,
    description: row.description,
    latitude: row.latitude,
    longitude: row.longitude,
    status: row.status as EmergencyStatus,
    reportedAt: row.reported_at,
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
  const result = await pool.query(
    `INSERT INTO emergencies (citizen_id, type, description, latitude, longitude)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [data.citizenId, data.type, data.description, data.latitude, data.longitude]
  );
  return toEmergency(result.rows[0]);
}
export async function findEmergencyById(id: string): Promise<Emergency | null> {
  const result = await pool.query("SELECT * FROM emergencies WHERE id = $1", [id]);
  return result.rows.length === 0 ? null : toEmergency(result.rows[0]);
}

export async function findEmergencies(
  status: EmergencyStatus | null
): Promise<Emergency[]> {
  const result =
    status === null
      ? await pool.query("SELECT * FROM emergencies ORDER BY reported_at DESC")
      : await pool.query(
          "SELECT * FROM emergencies WHERE status = $1 ORDER BY reported_at DESC",
          [status]
        );
  return result.rows.map(toEmergency);
}