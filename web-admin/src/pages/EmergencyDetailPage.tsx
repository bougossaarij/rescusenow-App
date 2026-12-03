import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { timestampDate } from "@bufbuild/protobuf/wkt";
import { emergencyClient } from "../api/client";
import Icon from "../components/Icon";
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
    <section className="page">
      <Link className="back-link" to="/emergencies"><Icon name="arrowLeft" /> Retour aux urgences</Link>
      <div className="page-heading">
        <div>
          <h1>Détails de l’urgence</h1>
          <p>Informations sur le signalement</p>
        </div>
      </div>
      {error && <div className="notice error">{error}</div>}
      {emergency && (
        <dl className="detail-card">
          <div className="detail-item"><dt>Identifiant</dt><dd>{emergency.id}</dd></div>
          <div className="detail-item"><dt>Type</dt><dd>{TYPE_LABEL[emergency.type] ?? "—"}</dd></div>
          <div className="detail-item"><dt>Description</dt><dd>{emergency.description || "—"}</dd></div>
          <div className="detail-item"><dt>Statut</dt><dd><span className={`badge ${STATUS_CSS[emergency.status] ?? ""}`}>{STATUS_LABEL[emergency.status] ?? "—"}</span></dd></div>
          <div className="detail-item"><dt>Signalée le</dt><dd>{emergency.reportedAt ? timestampDate(emergency.reportedAt).toLocaleString("fr-FR") : "—"}</dd></div>
          <div className="detail-item"><dt>Position</dt><dd>{emergency.latitude.toFixed(5)}, {emergency.longitude.toFixed(5)}</dd></div>
          <div className="detail-item"><dt>Citoyen</dt><dd>{emergency.citizenId}</dd></div>
          <div className="detail-item"><dt>Ambulance</dt><dd>{emergency.assignedAmbulance ? `${emergency.assignedAmbulance.plateNumber} (${emergency.assignedAmbulance.crewName})` : "Non affectée"}</dd></div>
        </dl>
      )}
      {!emergency && !error && <div className="empty-state"><strong>Chargement du signalement…</strong></div>}
    </section>
  );
}
