import { useEffect, useMemo, useState } from "react";
import { timestampDate } from "@bufbuild/protobuf/wkt";
import { dispatchClient, emergencyClient } from "../api/client";
import Icon from "../components/Icon";
import { EmergencyStatus } from "../gen/rescuenow/common/v1/common_pb";
import {
  AssignmentStatus,
  type Assignment,
} from "../gen/rescuenow/dispatch/v1/dispatch_pb";
import type { Emergency } from "../gen/rescuenow/emergency/v1/emergency_pb";
import { errorMessage } from "../lib/errors";
import { STATUS_CSS, STATUS_LABEL, TYPE_LABEL } from "../lib/labels";

type ActiveIntervention = {
  assignment: Assignment;
  emergency: Emergency;
};

export default function InterventionsPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [emergencies, setEmergencies] = useState<Emergency[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    void Promise.all([
      dispatchClient.listAssignments({}),
      emergencyClient.listEmergencies({}),
    ])
      .then(([assignmentResult, emergencyResult]) => {
        if (!active) return;
        setAssignments(assignmentResult.assignments);
        setEmergencies(emergencyResult.emergencies);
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

  const activeInterventions = useMemo(() => {
    const emergencyById = new Map(
      emergencies.map((emergency) => [emergency.id, emergency]),
    );
    return assignments.flatMap((assignment) => {
      const emergency = emergencyById.get(assignment.emergencyId);
      if (
        assignment.status !== AssignmentStatus.ACCEPTED ||
        !emergency ||
        (emergency.status !== EmergencyStatus.ASSIGNED &&
          emergency.status !== EmergencyStatus.ON_THE_WAY)
      ) {
        return [];
      }
      return [{ assignment, emergency }];
    });
  }, [assignments, emergencies]);

  async function updateStatus(item: ActiveIntervention) {
    setUpdatingId(item.assignment.id);
    setError("");
    const newStatus =
      item.emergency.status === EmergencyStatus.ASSIGNED
        ? EmergencyStatus.ON_THE_WAY
        : EmergencyStatus.RESOLVED;
    try {
      await dispatchClient.updateInterventionStatus({
        assignmentId: item.assignment.id,
        newStatus,
      });
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setUpdatingId("");
    }
  }

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <h1>Interventions</h1>
          <p>Consulte les urgences affectées et mets à jour leur progression.</p>
        </div>
        <button
          aria-label="Actualiser les interventions"
          className="icon-button"
          onClick={() => setReloadKey((key) => key + 1)}
          type="button"
        >
          <Icon name="reset" />
        </button>
      </div>

      {error && <div className="notice error" role="alert">{error}</div>}

      <div className="panel list-panel">
        <div className="panel-heading">
          <div>
            <h2>Interventions en cours</h2>
            <p>Les actions disponibles suivent le statut confirmé par Dispatch.</p>
          </div>
          <span className="result-count">
            {activeInterventions.length} intervention{activeInterventions.length === 1 ? "" : "s"}
          </span>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Urgence</th>
                <th>Type</th>
                <th>Description</th>
                <th>Ambulance</th>
                <th>Progression</th>
                <th><span className="visually-hidden">Action</span></th>
              </tr>
            </thead>
            <tbody>
              {activeInterventions.map((item) => {
                const isOnTheWay =
                  item.emergency.status === EmergencyStatus.ON_THE_WAY;
                return (
                  <tr key={item.assignment.id}>
                    <td>
                      <strong className="table-id">
                        #{item.emergency.id.slice(0, 8).toUpperCase()}
                      </strong>
                      <small className="table-subtext">
                        {item.emergency.reportedAt
                          ? timestampDate(item.emergency.reportedAt).toLocaleString("fr-FR")
                          : "Date inconnue"}
                      </small>
                    </td>
                    <td>{TYPE_LABEL[item.emergency.type] ?? "Autre"}</td>
                    <td className="description-cell">
                      {item.emergency.description || "—"}
                    </td>
                    <td>
                      {item.emergency.assignedAmbulance?.plateNumber ||
                        item.assignment.ambulanceId}
                      {item.emergency.assignedAmbulance?.crewName && (
                        <small className="table-subtext">
                          {item.emergency.assignedAmbulance.crewName}
                        </small>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${STATUS_CSS[item.emergency.status] ?? ""}`}>
                        {STATUS_LABEL[item.emergency.status] ?? "Inconnu"}
                      </span>
                    </td>
                    <td>
                      <button
                        className="button button-primary"
                        disabled={updatingId !== ""}
                        onClick={() => void updateStatus(item)}
                        type="button"
                      >
                        <Icon name={isOnTheWay ? "check" : "activity"} />
                        {updatingId === item.assignment.id
                          ? "Mise à jour…"
                          : isOnTheWay
                            ? "Terminer"
                            : "Marquer en route"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!loading && activeInterventions.length === 0 && (
            <div className="empty-state">
              <strong>Aucune intervention en cours</strong>
              <p>Une intervention apparaît ici après acceptation d’une affectation.</p>
            </div>
          )}
          {loading && (
            <div className="empty-state compact" role="status">
              <strong>Chargement des interventions…</strong>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
