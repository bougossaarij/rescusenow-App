import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import { timestampDate } from "@bufbuild/protobuf/wkt";
import { ambulanceClient } from "../api/client";
import { EmergencyStatus } from "../gen/rescuenow/common/v1/common_pb";
import type { Emergency } from "../gen/rescuenow/emergency/v1/emergency_pb";
import { errorMessage } from "../lib/errors";
import { STATUS_CSS, STATUS_LABEL, TYPE_LABEL } from "../lib/labels";
import { useEmergencies } from "../hooks/useEmergencies";

function dayStart(date: Date) {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

function getDailyCounts(emergencies: Emergency[]) {
  const today = dayStart(new Date());
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    const count = emergencies.filter((emergency) => {
      if (!emergency.reportedAt) return false;
      return dayStart(timestampDate(emergency.reportedAt)).getTime() === date.getTime();
    }).length;
    return {
      label: date.toLocaleDateString("fr-FR", { weekday: "short" }),
      count,
    };
  });
}

export default function DashboardPage() {
  const { emergencies, error, live } = useEmergencies();
  const [ambulanceCount, setAmbulanceCount] = useState<number | null>(null);
  const [ambulanceError, setAmbulanceError] = useState("");

  useEffect(() => {
    let cancelled = false;
    ambulanceClient
      .listAmbulances({})
      .then((result) => {
        if (!cancelled) {
          setAmbulanceCount(result.ambulances.length);
          setAmbulanceError("");
        }
      })
      .catch((requestError: unknown) => {
        if (!cancelled) setAmbulanceError(errorMessage(requestError));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const counts = useMemo(() => {
    const reported = emergencies.filter((item) => item.status === EmergencyStatus.REPORTED).length;
    const active = emergencies.filter(
      (item) =>
        item.status === EmergencyStatus.ASSIGNED ||
        item.status === EmergencyStatus.ON_THE_WAY,
    ).length;
    const resolved = emergencies.filter((item) => item.status === EmergencyStatus.RESOLVED).length;
    return { reported, active, resolved };
  }, [emergencies]);

  const dailyCounts = useMemo(() => getDailyCounts(emergencies), [emergencies]);
  const maxDaily = Math.max(1, ...dailyCounts.map((item) => item.count));
  const chartPoints = dailyCounts
    .map((item, index) => {
      const x = 30 + index * 70;
      const y = 118 - (item.count / maxDaily) * 92;
      return `${x},${y}`;
    })
    .join(" ");
  const recent = [...emergencies]
    .sort(
      (a, b) =>
        (b.reportedAt ? Number(b.reportedAt.seconds) : 0) -
        (a.reportedAt ? Number(a.reportedAt.seconds) : 0),
    )
    .slice(0, 5);
  const totalByStatus = counts.reported + counts.active + counts.resolved;
  const reportedAngle = totalByStatus ? (counts.reported / totalByStatus) * 100 : 0;
  const activeAngle = totalByStatus
    ? reportedAngle + (counts.active / totalByStatus) * 100
    : 0;
  const donutStyle = {
    background:
      totalByStatus === 0
        ? "conic-gradient(var(--line) 0 100%)"
        : `conic-gradient(var(--warning) 0 ${reportedAngle}%, var(--blue) ${reportedAngle}% ${activeAngle}%, var(--success) ${activeAngle}% 100%)`,
  };
  const combinedError = error || ambulanceError;

  return (
    <section className="page">
      <div className="page-heading dashboard-heading">
        <div>
          <h1>Tableau de bord</h1>
          <p>Vue d’ensemble du système RescueNow</p>
        </div>
        <div className="heading-meta">
          <span className={live ? "connection-pill online" : "connection-pill offline"}>
            <i />
            {live ? "Données à jour" : "Hors connexion"}
          </span>
          <span className="date-chip">
            {new Intl.DateTimeFormat("fr-FR", {
              day: "numeric",
              month: "long",
              year: "numeric",
            }).format(new Date())}
          </span>
        </div>
      </div>

      {combinedError && <div className="notice error">{combinedError}</div>}

      <div className="stats-grid">
        <article className="stat-card stat-red">
          <div className="stat-icon">!</div>
          <div><span>Urgences totales</span><strong>{emergencies.length}</strong></div>
          <small>Depuis le début</small>
        </article>
        <article className="stat-card stat-purple">
          <div className="stat-icon">🚑</div>
          <div><span>Ambulances</span><strong>{ambulanceCount ?? "—"}</strong></div>
          <small>Unités enregistrées</small>
        </article>
        <article className="stat-card stat-green">
          <div className="stat-icon">✓</div>
          <div><span>Interventions actives</span><strong>{counts.active}</strong></div>
          <small>Affectées ou en route</small>
        </article>
        <article className="stat-card stat-blue">
          <div className="stat-icon">◉</div>
          <div><span>Urgences résolues</span><strong>{counts.resolved}</strong></div>
          <small>Toutes périodes</small>
        </article>
      </div>

      <div className="dashboard-grid">
        <article className="panel chart-panel">
          <div className="panel-heading">
            <div><h2>Évolution des urgences</h2><p>Signalements sur les 7 derniers jours</p></div>
            <span className="chart-legend"><i /> Urgences</span>
          </div>
          <div className="line-chart">
            <div className="chart-y-labels"><span>{maxDaily}</span><span>{Math.ceil(maxDaily / 2)}</span><span>0</span></div>
            <svg aria-label="Graphique des urgences sur 7 jours" role="img" viewBox="0 0 460 140">
              <line x1="20" x2="450" y1="26" y2="26" />
              <line x1="20" x2="450" y1="72" y2="72" />
              <line x1="20" x2="450" y1="118" y2="118" />
              <polyline points={chartPoints} />
              {dailyCounts.map((item, index) => (
                <circle
                  cx={30 + index * 70}
                  cy={118 - (item.count / maxDaily) * 92}
                  key={item.label}
                  r="4"
                />
              ))}
            </svg>
          </div>
          <div className="chart-x-labels">
            {dailyCounts.map((item, index) => <span key={`${item.label}-${index}`}>{item.label}</span>)}
          </div>
        </article>

        <article className="panel status-panel">
          <div className="panel-heading">
            <div><h2>Répartition par statut</h2><p>État actuel des urgences</p></div>
          </div>
          <div className="status-chart">
            <div className="donut-chart" style={donutStyle}>
              <div><strong>{emergencies.length}</strong><span>total</span></div>
            </div>
            <ul className="chart-legend-list">
              <li><i className="legend-warning" /><span>En attente</span><strong>{counts.reported}</strong></li>
              <li><i className="legend-blue" /><span>En cours</span><strong>{counts.active}</strong></li>
              <li><i className="legend-success" /><span>Résolues</span><strong>{counts.resolved}</strong></li>
            </ul>
          </div>
        </article>

        <article className="panel activity-panel">
          <div className="panel-heading">
            <div><h2>Urgences récentes</h2><p>Derniers signalements reçus</p></div>
            <Link to="/emergencies">Tout voir <Icon name="arrowRight" /></Link>
          </div>
          {recent.length === 0 ? (
            <div className="empty-state compact">
              <span className="empty-icon">✦</span>
              <strong>Aucune urgence signalée</strong>
              <p>Les nouveaux signalements apparaîtront ici.</p>
            </div>
          ) : (
            <ul className="activity-list">
              {recent.map((emergency) => (
                <li key={emergency.id}>
                  <span className={`activity-dot ${STATUS_CSS[emergency.status] ?? ""}`} />
                  <span className="activity-copy">
                    <strong>{TYPE_LABEL[emergency.type] ?? "Urgence"}</strong>
                    <small>{emergency.description || emergency.id}</small>
                  </span>
                  <span className={`badge ${STATUS_CSS[emergency.status] ?? ""}`}>
                    {STATUS_LABEL[emergency.status] ?? "Inconnu"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article className="panel location-panel">
          <div className="panel-heading">
            <div><h2>Localisation des urgences</h2><p>Coordonnées des signalements récents</p></div>
            <Link to="/emergencies">Voir la carte <Icon name="arrowRight" /></Link>
          </div>
          {recent.length === 0 ? (
            <div className="map-placeholder"><span>Les positions apparaîtront avec les urgences.</span></div>
          ) : (
            <div className="location-list">
              {recent.slice(0, 3).map((emergency) => (
                <Link key={emergency.id} to={`/emergencies/${emergency.id}`}>
                  <span className="map-pin"><Icon name="mapPin" /></span>
                  <span><strong>{emergency.description || TYPE_LABEL[emergency.type]}</strong><small>{emergency.latitude.toFixed(4)}, {emergency.longitude.toFixed(4)}</small></span>
                  <Icon name="arrowRight" />
                </Link>
              ))}
            </div>
          )}
        </article>
      </div>
    </section>
  );
}
