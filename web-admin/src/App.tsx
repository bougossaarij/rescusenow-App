import { useEffect, useState } from "react";
import {
  Link,
  Navigate,
  NavLink,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import type { ReactNode } from "react";
import AmbulancesPage from "./pages/AmbulancesPage";
import DashboardPage from "./pages/DashboardPage";
import EmergenciesPage from "./pages/EmergenciesPage";
import EmergencyDetailPage from "./pages/EmergencyDetailPage";
import InterventionsPage from "./pages/InterventionsPage";
import AssignmentsPage from "./pages/AssignmentsPage";
import ProfilePage from "./pages/ProfilePage";
import SettingsPage from "./pages/SettingsPage";
import UsersPage from "./pages/UsersPage";
import LoginPage from "./pages/LoginPage";
import Icon from "./components/Icon";
import { clearAdminAccessToken, getAdminAccessToken } from "./api/adminSession";
import {
  applyTheme,
  PROFILE_CHANGED_EVENT,
  readAdminProfile,
  readAdminSettings,
} from "./lib/localSettings";

type NavIconName =
  | "dashboard"
  | "emergency"
  | "activity"
  | "clipboard"
  | "ambulance"
  | "users"
  | "settings"
  | "profile";

const NAV_ITEMS: {
  to: string;
  label: string;
  icon: NavIconName;
  end?: boolean;
}[] = [
  { to: "/", label: "Tableau de bord", icon: "dashboard", end: true },
  { to: "/emergencies", label: "Urgences", icon: "emergency" },
  { to: "/interventions", label: "Interventions", icon: "activity" },
  { to: "/assignments", label: "Affectations", icon: "clipboard" },
  { to: "/ambulances", label: "Ambulances", icon: "ambulance" },
  { to: "/users", label: "Utilisateurs", icon: "users" },
  { to: "/settings", label: "Paramètres", icon: "settings" },
  { to: "/profile", label: "Profil", icon: "profile" },
];

function initials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "AD"
  );
}

function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(readAdminProfile().value);
  const title =
    location.pathname === "/"
      ? "Tableau de bord"
      : location.pathname.startsWith("/emergencies/")
        ? "Détail d’urgence"
        : NAV_ITEMS.find((item) => item.to === location.pathname)?.label ?? "RescueNow";

  useEffect(() => {
    applyTheme(readAdminSettings().value.theme);
    const refreshProfile = () => setProfile(readAdminProfile().value);
    window.addEventListener(PROFILE_CHANGED_EVENT, refreshProfile);
    return () => window.removeEventListener(PROFILE_CHANGED_EVENT, refreshProfile);
  }, []);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link aria-label="RescueNow, accueil" className="brand" to="/">
          <img
            alt=""
            aria-hidden="true"
            className="brand-mark"
            src="/rescuenow-mark.png"
          />
          <span>RescueNow</span>
        </Link>
        <nav aria-label="Navigation principale" className="side-nav">
          {NAV_ITEMS.map((item) => (
            <NavLink
              end={"end" in item ? item.end : undefined}
              key={item.to}
              to={item.to}
            >
              <Icon className="nav-icon" name={item.icon} />
              <span className="nav-label">{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <Link className="sidebar-profile" to="/profile">
            <span className="avatar">
              {profile.avatarDataUrl ? (
                <img src={profile.avatarDataUrl} alt="" />
              ) : (
                initials(profile.fullName)
              )}
            </span>
            <span className="sidebar-profile-text">
              <strong>{profile.fullName || "Administrateur"}</strong>
              <small>Administrateur</small>
            </span>
          </Link>
          <button
            aria-label="Déconnexion"
            className="sidebar-logout"
            onClick={() => {
              clearAdminAccessToken();
              navigate("/login", { replace: true });
            }}
            type="button"
          >
            <Icon name="logout" />
            <span className="sidebar-logout-label">Déconnexion</span>
          </button>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <div className="topbar-title">
            <span className="topbar-kicker">RESCUENOW / ADMINISTRATION</span>
            <strong>{title}</strong>
          </div>
          <div className="topbar-actions">
            <span className="date-chip">
              {new Intl.DateTimeFormat("fr-FR", {
                weekday: "short",
                day: "numeric",
                month: "short",
                year: "numeric",
              }).format(new Date())}
            </span>
            <Link aria-label="Notifications des urgences" className="icon-button" title="Urgences" to="/emergencies">
              <Icon name="bell" />
            </Link>
            <Link aria-label="Ouvrir mon profil" className="avatar topbar-avatar" to="/profile">
              {profile.avatarDataUrl ? (
                <img src={profile.avatarDataUrl} alt="" />
              ) : (
                initials(profile.fullName)
              )}
            </Link>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function RequireAdmin({ children }: { children: ReactNode }) {
  if (!getAdminAccessToken()) {
    return <Navigate replace to="/login" />;
  }
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route element={<LoginPage />} path="/login" />
      <Route element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
        <Route index element={<DashboardPage />} />
        <Route path="emergencies" element={<EmergenciesPage />} />
        <Route path="emergencies/:id" element={<EmergencyDetailPage />} />
        <Route path="interventions" element={<InterventionsPage />} />
        <Route path="assignments" element={<AssignmentsPage />} />
        <Route path="ambulances" element={<AmbulancesPage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="*" element={<section className="empty-state"><h1>Page introuvable</h1><p>Cette page n’existe pas.</p><Link to="/">Retour au tableau de bord</Link></section>} />
      </Route>
    </Routes>
  );
}
