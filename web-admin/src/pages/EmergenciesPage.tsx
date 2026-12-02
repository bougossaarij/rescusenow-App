import { useState } from "react";
import { Link } from "react-router-dom";
import { timestampDate } from "@bufbuild/protobuf/wkt";
import { emergencyClient } from "../api/client";
import { EmergencyStatus, EmergencyType } from "../gen/rescuenow/common/v1/common_pb";
import type { Emergency } from "../gen/rescuenow/emergency/v1/emergency_pb";
import { useEmergencies } from "../hooks/useEmergencies";
import { errorMessage } from "../lib/errors";
import { STATUS_CSS, STATUS_LABEL, TYPE_LABEL } from "../lib/labels";

const seconds = (e: Emergency) => (e.reportedAt ? Number(e.reportedAt.seconds) : 0);

export default function EmergenciesPage() {
  const { emergencies, error, live } = useEmergencies();
  const [status, setStatus] = useState<EmergencyStatus>(EmergencyStatus.UNSPECIFIED);
  const [type, setType] = useState<EmergencyType>(EmergencyType.UNSPECIFIED);
  const [createError, setCreateError] = useState("");

  const rows = emergencies
    .filter((e) => status === EmergencyStatus.UNSPECIFIED || e.status === status)
    .filter((e) => type === EmergencyType.UNSPECIFIED || e.type === type)
    .sort((a, b) => seconds(b) - seconds(a));

  async function createTest() {
    try {
      await emergencyClient.createEmergency({
        citizenId: crypto.randomUUID(),
        type: EmergencyType.ACCIDENT,
        description: "Urgence de test",
        latitude: 36.8065 + (Math.random() - 0.5) * 0.05,
        longitude: 10.1815 + (Math.random() - 0.5) * 0.05,
      });
      setCreateError("");
    } catch (e) {
      setCreateError(errorMessage(e));
    }
  }

  return (
    <section>
      <h2>Urgences {live ? "🟢" : "🔴"}</h2>
      {(error || createError) && <div className="error">{error || createError}</div>}

      <form onSubmit={(e) => e.preventDefault()}>
        <select value={status} onChange={(e) => setStatus(Number(e.target.value))}>
          <option value={EmergencyStatus.UNSPECIFIED}>Tous les statuts</option>
          {Object.entries(STATUS_LABEL).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <select value={type} onChange={(e) => setType(Number(e.target.value))}>
          <option value={EmergencyType.UNSPECIFIED}>Tous les types</option>
          {Object.entries(TYPE_LABEL).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        {import.meta.env.DEV && (
          <button type="button" onClick={() => void createTest()}>
            Créer une urgence de test
          </button>
        )}
      </form>

      <table>
        <thead>
          <tr><th>Heure</th><th>Type</th><th>Description</th><th>Statut</th><th>Ambulance</th><th></th></tr>
        </thead>
        <tbody>
          {rows.map((e) => (
            <tr key={e.id}>
              <td>{e.reportedAt ? timestampDate(e.reportedAt).toLocaleString() : "—"}</td>
              <td>{TYPE_LABEL[e.type] ?? "—"}</td>
              <td>{e.description}</td>
              <td><span className={`badge ${STATUS_CSS[e.status]}`}>{STATUS_LABEL[e.status] ?? "—"}</span></td>
              <td>{e.assignedAmbulance?.plateNumber || "—"}</td>
              <td><Link to={`/emergencies/${e.id}`}>Détails</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
