import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { timestampDate } from "@bufbuild/protobuf/wkt";
import { emergencyClient } from "../api/client";
import type { Emergency } from "../gen/rescuenow/emergency/v1/emergency_pb";
import { errorMessage } from "../lib/errors";
import { STATUS_CSS, STATUS_LABEL, TYPE_LABEL } from "../lib/labels";

export default function EmergencyDetailPage() {
  const { id = "" } = useParams();
  const [emergency, setEmergency] = useState<Emergency | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    emergencyClient
      .getEmergency({ id })
      .then((res) => setEmergency(res.emergency ?? null))
      .catch((e) => setError(errorMessage(e)));
  }, [id]);

  return (
    <section>
      <p><Link to="/emergencies">← Retour à la liste</Link></p>
      <h2>Détails de l'urgence</h2>
      {error && <div className="error">{error}</div>}
      {emergency && (
        <table>
          <tbody>
            <tr><th>Identifiant</th><td>{emergency.id}</td></tr>
            <tr><th>Type</th><td>{TYPE_LABEL[emergency.type] ?? "—"}</td></tr>
            <tr><th>Description</th><td>{emergency.description}</td></tr>
            <tr><th>Statut</th><td><span className={`badge ${STATUS_CSS[emergency.status]}`}>{STATUS_LABEL[emergency.status] ?? "—"}</span></td></tr>
            <tr><th>Signalée le</th><td>{emergency.reportedAt ? timestampDate(emergency.reportedAt).toLocaleString() : "—"}</td></tr>
            <tr><th>Position</th><td>{emergency.latitude.toFixed(5)}, {emergency.longitude.toFixed(5)}</td></tr>
            <tr><th>Citoyen</th><td>{emergency.citizenId}</td></tr>
            <tr><th>Ambulance</th><td>{emergency.assignedAmbulance ? `${emergency.assignedAmbulance.plateNumber} (${emergency.assignedAmbulance.crewName})` : "—"}</td></tr>
          </tbody>
        </table>
      )}
    </section>
  );
}
