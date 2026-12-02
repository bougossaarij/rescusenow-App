import { EmergencyStatus } from "../gen/rescuenow/common/v1/common_pb";
import { useEmergencies } from "../hooks/useEmergencies";

export default function DashboardPage() {
  const { emergencies, error, live } = useEmergencies();
  const count = (...statuses: EmergencyStatus[]) =>
    emergencies.filter((e) => statuses.includes(e.status)).length;

  const cards = [
    { label: "Total des urgences", value: emergencies.length },
    { label: "En attente", value: count(EmergencyStatus.REPORTED) },
    { label: "En cours", value: count(EmergencyStatus.ASSIGNED, EmergencyStatus.ON_THE_WAY) },
    { label: "Résolues", value: count(EmergencyStatus.RESOLVED) },
  ];

  return (
    <section>
      <h2>Tableau de bord</h2>
      {error && <div className="error">{error}</div>}
      <p>Temps réel : {live ? "🟢 connecté" : "🔴 déconnecté"}</p>
      <div className="cards">
        {cards.map((c) => (
          <div className="card" key={c.label}>
            <strong>{c.value}</strong>
            <span>{c.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
