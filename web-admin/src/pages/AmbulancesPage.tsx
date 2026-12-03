import { useEffect, useState, type FormEvent } from "react";
import { timestampDate } from "@bufbuild/protobuf/wkt";
import { ambulanceClient } from "../api/client";
import Icon from "../components/Icon";
import type { Ambulance } from "../gen/rescuenow/ambulance/v1/ambulance_pb";
import { AmbulanceStatus } from "../gen/rescuenow/common/v1/common_pb";
import { errorMessage } from "../lib/errors";

const LABEL: Record<number, string> = {
  [AmbulanceStatus.AVAILABLE]: "Disponible",
  [AmbulanceStatus.BUSY]: "En intervention",
  [AmbulanceStatus.OFFLINE]: "Hors ligne",
};
const CSS: Record<number, string> = {
  [AmbulanceStatus.AVAILABLE]: "available",
  [AmbulanceStatus.BUSY]: "busy",
  [AmbulanceStatus.OFFLINE]: "offline",
};
const EMPTY_FORM = { name: "", plateNumber: "", crewName: "" };

export default function AmbulancesPage() {
  const [ambulances, setAmbulances] = useState<Ambulance[]>([]);
  const [filter, setFilter] = useState<AmbulanceStatus>(AmbulanceStatus.UNSPECIFIED);
  const [error, setError] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function fetchAmbulances() {
      try {
        const result = await ambulanceClient.listAmbulances({ statusFilter: filter });
        if (cancelled) return;
        setAmbulances(result.ambulances);
        setError("");
      } catch (requestError) {
        if (!cancelled) setError(errorMessage(requestError));
      }
    }

    void fetchAmbulances();
    return () => {
      cancelled = true;
    };
  }, [filter, reloadKey]);

  async function run(action: () => Promise<unknown>) {
    try {
      await action();
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      setError(errorMessage(requestError));
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      if (editingId) {
        await ambulanceClient.updateAmbulance({ id: editingId, ...form });
      } else {
        await ambulanceClient.createAmbulance(form);
      }
      setForm(EMPTY_FORM);
      setEditingId("");
      setFormOpen(false);
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      setError(errorMessage(requestError));
    }
  }

  function startEdit(ambulance: Ambulance) {
    setEditingId(ambulance.id);
    setForm({
      name: ambulance.name,
      plateNumber: ambulance.plateNumber,
      crewName: ambulance.crewName,
    });
    setFormOpen(true);
  }

  function cancelEdit() {
    setEditingId("");
    setForm(EMPTY_FORM);
    setFormOpen(false);
  }

  function onDelete(ambulance: Ambulance) {
    if (window.confirm(`Supprimer ${ambulance.name} ?`)) {
      void run(() => ambulanceClient.deleteAmbulance({ id: ambulance.id }));
    }
  }

  function setStatus(ambulance: Ambulance, status: AmbulanceStatus) {
    void run(() =>
      ambulanceClient.updateAmbulanceStatus({ id: ambulance.id, newStatus: status }),
    );
  }

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <h1>Ambulances</h1>
          <p>Gestion des ambulances</p>
        </div>
        <button
          className="button button-primary"
          onClick={() => {
            setEditingId("");
            setForm(EMPTY_FORM);
            setFormOpen((open) => !open);
          }}
          type="button"
        >
          <Icon name="plus" /> Ajouter une ambulance
        </button>
      </div>

      {error && <div className="notice error">{error}</div>}

      {formOpen && (
        <form className="panel ambulance-form" onSubmit={(event) => void onSubmit(event)}>
          <div className="panel-heading">
            <div>
              <h2>{editingId ? "Modifier l’ambulance" : "Nouvelle ambulance"}</h2>
              <p>Renseigne les informations du véhicule.</p>
            </div>
            <button aria-label="Fermer le formulaire" className="icon-button" onClick={cancelEdit} type="button">
              <Icon name="close" />
            </button>
          </div>
          <div className="form-grid">
            <label className="field" htmlFor="ambulance-name">
              <span>Nom du véhicule</span>
              <input
                id="ambulance-name"
                maxLength={100}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                required
                value={form.name}
              />
            </label>
            <label className="field" htmlFor="ambulance-plate">
              <span>Immatriculation</span>
              <input
                id="ambulance-plate"
                maxLength={20}
                onChange={(event) => setForm({ ...form, plateNumber: event.target.value })}
                required
                value={form.plateNumber}
              />
            </label>
            <label className="field" htmlFor="ambulance-crew">
              <span>Équipe</span>
              <input
                id="ambulance-crew"
                maxLength={120}
                onChange={(event) => setForm({ ...form, crewName: event.target.value })}
                value={form.crewName}
              />
            </label>
          </div>
          <div className="form-actions">
            <button className="button button-secondary" onClick={cancelEdit} type="button">
              <Icon name="close" /> Annuler
            </button>
            <button className="button button-primary" type="submit">
              <Icon name={editingId ? "save" : "plus"} />
              {editingId ? "Enregistrer" : "Ajouter le véhicule"}
            </button>
          </div>
        </form>
      )}

      <div className="panel list-panel">
        <div className="toolbar">
          <label className="select-field" htmlFor="ambulance-status-filter">
            <span>Disponibilité</span>
            <select
              id="ambulance-status-filter"
              onChange={(event) => setFilter(Number(event.target.value))}
              value={filter}
            >
              <option value={AmbulanceStatus.UNSPECIFIED}>Tous les statuts</option>
              <option value={AmbulanceStatus.AVAILABLE}>Disponibles</option>
              <option value={AmbulanceStatus.BUSY}>En intervention</option>
              <option value={AmbulanceStatus.OFFLINE}>Hors ligne</option>
            </select>
          </label>
          <span className="result-count">{ambulances.length} véhicule{ambulances.length === 1 ? "" : "s"}</span>
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Véhicule</th>
                <th>Immatriculation</th>
                <th>Équipe</th>
                <th>Statut</th>
                <th>Dernière position</th>
                <th><span className="visually-hidden">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {ambulances.map((ambulance) => (
                <tr key={ambulance.id}>
                  <td><strong>{ambulance.name}</strong></td>
                  <td><span className="table-id">{ambulance.plateNumber}</span></td>
                  <td>{ambulance.crewName || "—"}</td>
                  <td><span className={`badge ${CSS[ambulance.status] ?? "offline"}`}>{LABEL[ambulance.status] ?? "Inconnu"}</span></td>
                  <td>
                    {ambulance.location
                      ? `${ambulance.location.latitude.toFixed(4)}, ${ambulance.location.longitude.toFixed(4)}`
                      : "—"}
                    {ambulance.lastLocationUpdate && (
                      <small className="table-subtext">
                        {timestampDate(ambulance.lastLocationUpdate).toLocaleTimeString("fr-FR", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </small>
                    )}
                  </td>
                  <td className="row-actions">
                    <button className="text-button" onClick={() => startEdit(ambulance)} type="button">
                      <Icon name="edit" /> Modifier
                    </button>
                    <select
                      aria-label={`Statut de ${ambulance.name}`}
                      disabled={ambulance.status === AmbulanceStatus.BUSY}
                      onChange={(event) => setStatus(ambulance, Number(event.target.value))}
                      value={ambulance.status}
                    >
                      <option value={AmbulanceStatus.AVAILABLE}>Disponible</option>
                      <option value={AmbulanceStatus.OFFLINE}>Hors ligne</option>
                    </select>
                    <button
                      className="text-button danger-text"
                      disabled={ambulance.status === AmbulanceStatus.BUSY}
                      onClick={() => onDelete(ambulance)}
                      type="button"
                    >
                      <Icon name="trash" /> Supprimer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {ambulances.length === 0 && (
            <div className="empty-state">
              <span className="empty-icon">🚑</span>
              <strong>Aucune ambulance trouvée</strong>
              <p>Ajoute un véhicule ou modifie le filtre sélectionné.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
