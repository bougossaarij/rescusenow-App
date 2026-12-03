import { useEffect, useMemo, useState, type FormEvent } from "react";
import { timestampDate } from "@bufbuild/protobuf/wkt";
import { ambulanceClient, dispatchClient, emergencyClient } from "../api/client";
import Icon from "../components/Icon";
import type { Ambulance } from "../gen/rescuenow/ambulance/v1/ambulance_pb";
import { AmbulanceStatus, EmergencyStatus } from "../gen/rescuenow/common/v1/common_pb";
import type { Emergency } from "../gen/rescuenow/emergency/v1/emergency_pb";
import {
  AssignmentStatus,
  type Assignment,
} from "../gen/rescuenow/dispatch/v1/dispatch_pb";
import { errorMessage } from "../lib/errors";
import { TYPE_LABEL } from "../lib/labels";

const ASSIGNMENT_LABEL: Record<number, string> = {
  [AssignmentStatus.PENDING]: "En attente",
  [AssignmentStatus.ACCEPTED]: "Acceptée",
  [AssignmentStatus.REJECTED]: "Refusée",
  [AssignmentStatus.CANCELLED]: "Annulée",
  [AssignmentStatus.COMPLETED]: "Terminée",
};

const ASSIGNMENT_CSS: Record<number, string> = {
  [AssignmentStatus.PENDING]: "assignment-pending",
  [AssignmentStatus.ACCEPTED]: "assignment-accepted",
  [AssignmentStatus.REJECTED]: "assignment-rejected",
  [AssignmentStatus.CANCELLED]: "assignment-cancelled",
  [AssignmentStatus.COMPLETED]: "assignment-completed",
};

export default function AssignmentsPage() {
  const [emergencies, setEmergencies] = useState<Emergency[]>([]);
  const [ambulances, setAmbulances] = useState<Ambulance[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [emergencyId, setEmergencyId] = useState("");
  const [ambulanceId, setAmbulanceId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    void Promise.all([
      emergencyClient.listEmergencies({}),
      ambulanceClient.listAmbulances({
        statusFilter: AmbulanceStatus.UNSPECIFIED,
      }),
      dispatchClient.listAssignments({}),
    ])
      .then(([emergencyResult, ambulanceResult, assignmentResult]) => {
        if (!active) return;
        setEmergencies(emergencyResult.emergencies);
        setAmbulances(ambulanceResult.ambulances);
        setAssignments(assignmentResult.assignments);
        setError("");
      })
      .catch((requestError: unknown) => {
        if (active) setError(errorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const eligible = useMemo(() => {
    const activeAssignments = assignments.filter(
      (assignment) =>
        assignment.status === AssignmentStatus.PENDING ||
        assignment.status === AssignmentStatus.ACCEPTED,
    );
    const assignedEmergencyIds = new Set(
      activeAssignments.map((assignment) => assignment.emergencyId),
    );
    const assignedAmbulanceIds = new Set(
      activeAssignments.map((assignment) => assignment.ambulanceId),
    );
    return {
      emergencies: emergencies.filter(
        (emergency) =>
          emergency.status === EmergencyStatus.REPORTED &&
          !emergency.assignedAmbulance &&
          !assignedEmergencyIds.has(emergency.id),
      ),
      ambulances: ambulances.filter(
        (ambulance) =>
          ambulance.status === AmbulanceStatus.AVAILABLE &&
          !assignedAmbulanceIds.has(ambulance.id),
      ),
    };
  }, [ambulances, assignments, emergencies]);

  const emergencyById = useMemo(
    () => new Map(emergencies.map((emergency) => [emergency.id, emergency])),
    [emergencies],
  );
  const ambulanceById = useMemo(
    () => new Map(ambulances.map((ambulance) => [ambulance.id, ambulance])),
    [ambulances],
  );

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      await dispatchClient.assignAmbulance({ emergencyId, ambulanceId });
      setEmergencyId("");
      setAmbulanceId("");
      setSuccess("L’ambulance a été affectée à l’urgence.");
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <h1>Affectations</h1>
          <p>Affecte une ambulance disponible à une urgence non prise en charge.</p>
        </div>
        <button
          aria-label="Actualiser les affectations"
          className="icon-button"
          onClick={() => setReloadKey((key) => key + 1)}
          type="button"
        >
          <Icon name="reset" />
        </button>
      </div>

      {error && <div className="notice error" role="alert">{error}</div>}
      {success && <div className="notice success" role="status">{success}</div>}

      <form className="panel assignment-form" onSubmit={(event) => void onSubmit(event)}>
        <div className="panel-heading">
          <div>
            <h2>Nouvelle affectation</h2>
            <p>Les choix proposés sont vérifiés par Dispatch au moment de l’affectation.</p>
          </div>
        </div>
        {loading ? (
          <p className="requests-empty" role="status">Chargement des urgences et des ambulances…</p>
        ) : (
          <>
            <div className="assignment-form-grid">
              <label className="field" htmlFor="assignment-emergency">
                <span>Urgence à traiter</span>
                <select
                  id="assignment-emergency"
                  onChange={(event) => setEmergencyId(event.target.value)}
                  required
                  value={emergencyId}
                >
                  <option value="">Sélectionner une urgence</option>
                  {eligible.emergencies.map((emergency) => (
                    <option key={emergency.id} value={emergency.id}>
                      {TYPE_LABEL[emergency.type] ?? "Urgence"} — {emergency.description.slice(0, 70) || emergency.id}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field" htmlFor="assignment-ambulance">
                <span>Ambulance disponible</span>
                <select
                  id="assignment-ambulance"
                  onChange={(event) => setAmbulanceId(event.target.value)}
                  required
                  value={ambulanceId}
                >
                  <option value="">Sélectionner une ambulance</option>
                  {eligible.ambulances.map((ambulance) => (
                    <option key={ambulance.id} value={ambulance.id}>
                      {ambulance.name} — {ambulance.plateNumber}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="assignment-form-footer">
              <span>
                {eligible.emergencies.length} urgence{eligible.emergencies.length === 1 ? "" : "s"} ·{" "}
                {eligible.ambulances.length} ambulance{eligible.ambulances.length === 1 ? "" : "s"} disponible{eligible.ambulances.length === 1 ? "" : "s"}
              </span>
              <button
                className="button button-primary"
                disabled={
                  submitting ||
                  !eligible.emergencies.some((item) => item.id === emergencyId) ||
                  !eligible.ambulances.some((item) => item.id === ambulanceId)
                }
                type="submit"
              >
                <Icon name="ambulance" />
                {submitting ? "Affectation…" : "Affecter l’ambulance"}
              </button>
            </div>
          </>
        )}
      </form>

      <div className="panel list-panel">
        <div className="panel-heading">
          <div>
            <h2>Affectations existantes</h2>
            <p>Suivi des demandes d’affectation envoyées aux équipes.</p>
          </div>
          <span className="result-count">{assignments.length} affectation{assignments.length === 1 ? "" : "s"}</span>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Urgence</th>
                <th>Ambulance</th>
                <th>Statut</th>
                <th>Réponse</th>
              </tr>
            </thead>
            <tbody>
              {assignments.map((assignment) => (
                <tr key={assignment.id}>
                  <td className="nowrap">
                    {assignment.assignedAt
                      ? timestampDate(assignment.assignedAt).toLocaleString("fr-FR")
                      : "—"}
                  </td>
                  <td>
                    <strong className="table-id">
                      #{assignment.emergencyId.slice(0, 8).toUpperCase()}
                    </strong>
                    <small className="table-subtext">
                      {emergencyById.get(assignment.emergencyId)?.description || "Urgence"}
                    </small>
                  </td>
                  <td>
                    {ambulanceById.get(assignment.ambulanceId)?.name || "Ambulance"}
                    <small className="table-subtext">
                      {ambulanceById.get(assignment.ambulanceId)?.plateNumber || assignment.ambulanceId}
                    </small>
                  </td>
                  <td>
                    <span className={`badge ${ASSIGNMENT_CSS[assignment.status] ?? ""}`}>
                      {ASSIGNMENT_LABEL[assignment.status] ?? "Inconnu"}
                    </span>
                  </td>
                  <td>
                    {assignment.respondedAt
                      ? timestampDate(assignment.respondedAt).toLocaleString("fr-FR")
                      : "En attente de réponse"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && assignments.length === 0 && (
            <div className="empty-state">
              <strong>Aucune affectation</strong>
              <p>Les affectations créées apparaîtront ici.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
