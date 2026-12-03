import { useEffect, useState } from "react";
import Icon from "../components/Icon";
import {
  applyTheme,
  DEFAULT_SETTINGS,
  readAdminSettings,
  saveAdminSettings,
  type AdminSettings,
} from "../lib/localSettings";

type Tab = "general" | "notifications" | "security" | "services";

const TABS: { id: Tab; label: string }[] = [
  { id: "general", label: "Général" },
  { id: "notifications", label: "Notifications" },
  { id: "security", label: "Sécurité" },
  { id: "services", label: "Services" },
];

export default function SettingsPage() {
  const initial = readAdminSettings();
  const [settings, setSettings] = useState(initial.value);
  const [tab, setTab] = useState<Tab>("general");
  const [error, setError] = useState(initial.warning);
  const [saved, setSaved] = useState("");

  useEffect(() => {
    applyTheme(settings.theme);
  }, [settings.theme]);

  function update<K extends keyof AdminSettings>(key: K, value: AdminSettings[K]) {
    setSettings((current) => ({ ...current, [key]: value }));
    setSaved("");
  }

  async function toggleNotifications(enabled: boolean) {
    setError("");
    if (enabled) {
      if (typeof Notification === "undefined") {
        setError("Les notifications de bureau ne sont pas prises en charge par ce navigateur.");
        return;
      }
      try {
        const permission =
          Notification.permission === "default"
            ? await Notification.requestPermission()
            : Notification.permission;
        if (permission !== "granted") {
          setError("Autorise les notifications dans ton navigateur pour activer cette option.");
          return;
        }
      } catch {
        setError("Le navigateur n’a pas pu demander l’autorisation des notifications.");
        return;
      }
    }
    update("desktopNotifications", enabled);
  }

  function save() {
    try {
      saveAdminSettings(settings);
      applyTheme(settings.theme);
      setError("");
      setSaved("Paramètres enregistrés sur ce navigateur.");
    } catch {
      setError("Impossible d’enregistrer les paramètres dans ce navigateur.");
      setSaved("");
    }
  }

  function reset() {
    setSettings(DEFAULT_SETTINGS);
    applyTheme(DEFAULT_SETTINGS.theme);
    setSaved("");
    setError("");
  }

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <h1>Paramètres</h1>
          <p>Configuration du système</p>
        </div>
      </div>

      <div className="settings-tabs" role="tablist" aria-label="Catégories de paramètres">
        {TABS.map((item) => (
          <button
            aria-selected={tab === item.id}
            className={tab === item.id ? "settings-tab active" : "settings-tab"}
            key={item.id}
            onClick={() => setTab(item.id)}
            role="tab"
            type="button"
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && <div className="notice error">{error}</div>}
      {saved && <div className="notice success">{saved}</div>}

      <div className="settings-layout">
        <div className="settings-card">
          {tab === "general" && (
            <>
              <div className="card-heading">
                <div>
                  <h2>Préférences générales</h2>
                  <p>Apparence et actualisation des données.</p>
                </div>
                <span className="settings-icon">⚙</span>
              </div>
              <label className="setting-row" htmlFor="theme">
                <span>
                  <strong>Thème</strong>
                  <small>Choisis l’apparence de l’interface.</small>
                </span>
                <select
                  id="theme"
                  value={settings.theme}
                  onChange={(event) => update("theme", event.target.value as AdminSettings["theme"])}
                >
                  <option value="light">Clair</option>
                  <option value="dark">Sombre</option>
                </select>
              </label>
              <label className="setting-row" htmlFor="refresh-interval">
                <span>
                  <strong>Actualisation des urgences</strong>
                  <small>Fréquence de mise à jour automatique.</small>
                </span>
                <select
                  id="refresh-interval"
                  value={settings.refreshIntervalSeconds}
                  onChange={(event) =>
                    update(
                      "refreshIntervalSeconds",
                      Number(event.target.value) as AdminSettings["refreshIntervalSeconds"],
                    )
                  }
                >
                  <option value={3}>Toutes les 3 secondes</option>
                  <option value={5}>Toutes les 5 secondes</option>
                  <option value={10}>Toutes les 10 secondes</option>
                </select>
              </label>
            </>
          )}

          {tab === "notifications" && (
            <>
              <div className="card-heading">
                <div>
                  <h2>Notifications</h2>
                  <p>Choisis comment être averti des nouvelles urgences.</p>
                </div>
                <span className="settings-icon">♧</span>
              </div>
              <div className="setting-row">
                <span>
                  <strong>Notifications de bureau</strong>
                  <small>Afficher une alerte quand une nouvelle urgence est signalée.</small>
                </span>
                <label className="switch">
                  <input
                    checked={settings.desktopNotifications}
                    onChange={(event) => void toggleNotifications(event.target.checked)}
                    type="checkbox"
                  />
                  <span className="switch-track" />
                </label>
              </div>
              <p className="helper-text">
                Le navigateur demandera l’autorisation la première fois. Les préférences sont
                enregistrées sur cet appareil.
              </p>
            </>
          )}

          {tab === "security" && (
            <>
              <div className="card-heading">
                <div>
                  <h2>Sécurité du compte</h2>
                  <p>Informations sur la sécurité disponible dans cette version.</p>
                </div>
                <span className="settings-icon">⌑</span>
              </div>
              <div className="security-callout">
                <strong>Gestion du mot de passe</strong>
                <p>
                  Le service Auth de cette version n’expose pas encore d’opération de changement
                  de mot de passe. Ne saisis pas ton mot de passe dans ce panneau.
                </p>
              </div>
            </>
          )}

          {tab === "services" && (
            <>
              <div className="card-heading">
                <div>
                  <h2>Services connectés</h2>
                  <p>Les services RescueNow sont accessibles via Envoy.</p>
                </div>
                <span className="settings-icon">◈</span>
              </div>
              <div className="service-row">
                <span className="service-indicator" />
                <span>
                  <strong>Passerelle API (Envoy)</strong>
                  <small>{import.meta.env.VITE_API_URL ?? "http://localhost:8080"}</small>
                </span>
                <span className="service-label">Configurée</span>
              </div>
              <p className="helper-text">
                L’état de chaque service est confirmé lorsqu’une page métier charge ses données.
              </p>
            </>
          )}
        </div>

        <aside className="settings-aside">
          <div className="settings-aside-icon">✦</div>
          <h2>Ton espace, tes règles</h2>
          <p>
            Les préférences sont conservées dans ce navigateur. Elles ne sont pas synchronisées
            avec les autres appareils.
          </p>
        </aside>
      </div>

      <div className="form-actions">
        <button className="button button-secondary" onClick={reset} type="button">
          <Icon name="reset" /> Réinitialiser
        </button>
        <button className="button button-primary" onClick={save} type="button">
          <Icon name="save" /> Enregistrer les modifications
        </button>
      </div>
    </section>
  );
}
