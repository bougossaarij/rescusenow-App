import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { timestampDate } from "@bufbuild/protobuf/wkt";
import Icon from "../components/Icon";
import { EmergencyStatus, EmergencyType } from "../gen/rescuenow/common/v1/common_pb";
import type { Emergency } from "../gen/rescuenow/emergency/v1/emergency_pb";
import { useEmergencies } from "../hooks/useEmergencies";
import { STATUS_CSS, STATUS_LABEL, TYPE_LABEL } from "../lib/labels";

const seconds = (emergency: Emergency) =>
  emergency.reportedAt ? Number(emergency.reportedAt.seconds) : 0;

export default function EmergenciesPage() {
  const { emergencies, error, live } = useEmergencies();
  const [status, setStatus] = useState<EmergencyStatus>(EmergencyStatus.UNSPECIFIED);
  const [type, setType] = useState<EmergencyType>(EmergencyType.UNSPECIFIED);
  const [query, setQuery] = useState("");

  const rows = useMemo(
    () =>
      emergencies
        .filter((emergency) => status === EmergencyStatus.UNSPECIFIED || emergency.status === status)
        .filter((emergency) => type === EmergencyType.UNSPECIFIED || emergency.type === type)
        .filter((emergency) => {
          const search = query.trim().toLocaleLowerCase();
          return (
            !search ||
            emergency.id.toLocaleLowerCase().includes(search) ||
            emergency.description.toLocaleLowerCase().includes(search) ||
            (TYPE_LABEL[emergency.type] ?? "").toLocaleLowerCase().includes(search)
          );
        })
        .sort((a, b) => seconds(b) - seconds(a)),
    [emergencies, query, status, type],
  );

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <h1>Urgences <span className={live ? "heading-status online" : "heading-status offline"} /></h1>
          <p>Liste des urgences signalées</p>
        </div>
        <span className={live ? "connection-pill online" : "connection-pill offline"}>
          <i />
          {live ? "Connecté" : "Hors connexion"}
        </span>
      </div>

      {error && <div className="notice error">{error}</div>}

      <div className="panel list-panel">
        <div className="toolbar">
          <label className="select-field" htmlFor="emergency-status-filter">
            <span>Statut</span>
            <select
              id="emergency-status-filter"
              onChange={(event) => setStatus(Number(event.target.value))}
              value={status}
            >
              <option value={EmergencyStatus.UNSPECIFIED}>Tous les statuts</option>
              {Object.entries(STATUS_LABEL).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
          <label className="select-field" htmlFor="emergency-type-filter">
            <span>Type</span>
            <select
              id="emergency-type-filter"
              onChange={(event) => setType(Number(event.target.value))}
              value={type}
            >
              <option value={EmergencyType.UNSPECIFIED}>Tous les types</option>
              {Object.entries(TYPE_LABEL).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
          <label className="search-field" htmlFor="emergency-search">
            <Icon name="search" />
            <input
              id="emergency-search"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rechercher une urgence…"
              type="search"
              value={query}
            />
          </label>
          <span className="result-count">{rows.length} résultat{rows.length === 1 ? "" : "s"}</span>
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Heure</th>
                <th>Signalement</th>
                <th>Type</th>
                <th>Description</th>
                <th>Statut</th>
                <th>Ambulance</th>
                <th><span className="visually-hidden">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((emergency) => (
                <tr key={emergency.id}>
                  <td className="nowrap">
                    {emergency.reportedAt
                      ? timestampDate(emergency.reportedAt).toLocaleTimeString("fr-FR", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "—"}
                  </td>
                  <td><strong className="table-id">#{emergency.id.slice(0, 8).toUpperCase()}</strong></td>
                  <td>{TYPE_LABEL[emergency.type] ?? "Autre"}</td>
                  <td className="description-cell">{emergency.description || "—"}</td>
                  <td>
                    <span className={`badge ${STATUS_CSS[emergency.status] ?? ""}`}>
                      {STATUS_LABEL[emergency.status] ?? "Inconnu"}
                    </span>
                  </td>
                  <td>{emergency.assignedAmbulance?.plateNumber || "—"}</td>
                  <td><Link className="row-link" to={`/emergencies/${emergency.id}`}>Détails <Icon name="arrowRight" /></Link></td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && (
            <div className="empty-state">
              <span className="empty-icon">⌕</span>
              <strong>{emergencies.length ? "Aucun résultat" : "Aucune urgence"}</strong>
              <p>{emergencies.length ? "Essaie de modifier tes filtres." : "Les nouveaux signalements apparaîtront ici."}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
