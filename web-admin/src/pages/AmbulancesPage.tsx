import { useCallback, useEffect, useState, type FormEvent } from "react";
import { timestampDate } from "@bufbuild/protobuf/wkt";
import { ambulanceClient } from "../api/client";
import type { Ambulance } from "../gen/rescuenow/ambulance/v1/ambulance_pb";
import { AmbulanceStatus } from "../gen/rescuenow/common/v1/common_pb";
import { errorMessage } from "../lib/errors";

const LABEL: Record<number, string> = {
  [AmbulanceStatus.AVAILABLE]: "Disponible",
  [AmbulanceStatus.BUSY]: "Occupée",
  [AmbulanceStatus.OFFLINE]: "Hors ligne",
};
const CSS: Record<number, string> = {
  [AmbulanceStatus.AVAILABLE]: "available",
  [AmbulanceStatus.BUSY]: "busy",
  [AmbulanceStatus.OFFLINE]: "offline",
};

export default function AmbulancesPage() {
  const [ambulances, setAmbulances] = useState<Ambulance[]>([]);
  const [filter, setFilter] = useState<AmbulanceStatus>(AmbulanceStatus.UNSPECIFIED);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", plateNumber: "", crewName: "" });

  const load = useCallback(async () => {
    try {
      const res = await ambulanceClient.listAmbulances({ statusFilter: filter });
      setAmbulances(res.ambulances);
      setError("");
    } catch (e) {
      setError(errorMessage(e));
    }
  }, [filter]);

  useEffect(() => {
    let cancelled = false;
    async function fetchAmbulances() {
      try {
        const res = await ambulanceClient.listAmbulances({ statusFilter: filter });
        if (cancelled) return;
        setAmbulances(res.ambulances);
        setError("");
      } catch (e) {
        if (!cancelled) setError(errorMessage(e));
      }
    }

    void fetchAmbulances();
    return () => {
      cancelled = true;
    };
  }, [filter]);

  // Exécute une action puis recharge la liste ; affiche l'erreur du service si elle échoue.
  async function run(action: () => Promise<unknown>) {
    try {
      await action();
      await load();
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  function onCreate(event: FormEvent) {
    event.preventDefault();
    void run(async () => {
      await ambulanceClient.createAmbulance(form);
      setForm({ name: "", plateNumber: "", crewName: "" });
    });
  }

  function onEdit(a: Ambulance) {
    const name = window.prompt("Nom", a.name);
    if (name === null) return;
    const plateNumber = window.prompt("Immatriculation", a.plateNumber);
    if (plateNumber === null) return;
    const crewName = window.prompt("Équipe", a.crewName);
    if (crewName === null) return;
    void run(() => ambulanceClient.updateAmbulance({ id: a.id, name, plateNumber, crewName }));
  }

  function onDelete(a: Ambulance) {
    if (window.confirm(`Supprimer ${a.name} ?`)) {
      void run(() => ambulanceClient.deleteAmbulance({ id: a.id }));
    }
  }

  function setStatus(a: Ambulance, status: AmbulanceStatus) {
    void run(() => ambulanceClient.updateAmbulanceStatus({ id: a.id, newStatus: status }));
  }

  return (
    <section>
      <h2>Ambulances</h2>
      {error && <div className="error">{error}</div>}

      <form onSubmit={onCreate}>
        <input placeholder="Nom" required value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input placeholder="Immatriculation" required value={form.plateNumber}
          onChange={(e) => setForm({ ...form, plateNumber: e.target.value })} />
        <input placeholder="Équipe" value={form.crewName}
          onChange={(e) => setForm({ ...form, crewName: e.target.value })} />
        <button type="submit">Ajouter</button>
      </form>

      <p>
        Filtrer :{" "}
        <select value={filter} onChange={(e) => setFilter(Number(e.target.value))}>
          <option value={AmbulanceStatus.UNSPECIFIED}>Toutes</option>
          <option value={AmbulanceStatus.AVAILABLE}>Disponibles</option>
          <option value={AmbulanceStatus.BUSY}>Occupées</option>
          <option value={AmbulanceStatus.OFFLINE}>Hors ligne</option>
        </select>
      </p>

      <table>
        <thead>
          <tr>
            <th>Nom</th><th>Immatriculation</th><th>Équipe</th>
            <th>Statut</th><th>Dernière position</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {ambulances.map((a) => (
            <tr key={a.id}>
              <td>{a.name}</td>
              <td>{a.plateNumber}</td>
              <td>{a.crewName || "—"}</td>
              <td><span className={`badge ${CSS[a.status]}`}>{LABEL[a.status]}</span></td>
              <td>
                {a.location
                  ? `${a.location.latitude.toFixed(4)}, ${a.location.longitude.toFixed(4)}`
                  : "—"}
                {a.lastLocationUpdate && (
                  <small> ({timestampDate(a.lastLocationUpdate).toLocaleTimeString()})</small>
                )}
              </td>
              <td>
                {a.status === AmbulanceStatus.OFFLINE && (
                  <button onClick={() => setStatus(a, AmbulanceStatus.AVAILABLE)}>Mettre disponible</button>
                )}
                {a.status === AmbulanceStatus.AVAILABLE && (
                  <button onClick={() => setStatus(a, AmbulanceStatus.OFFLINE)}>Mettre hors ligne</button>
                )}
                {a.status === AmbulanceStatus.BUSY && <small>Gérée par Dispatch </small>}
                <button onClick={() => onEdit(a)}>Modifier</button>
                <button disabled={a.status === AmbulanceStatus.BUSY} onClick={() => onDelete(a)}>
                  Supprimer
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
