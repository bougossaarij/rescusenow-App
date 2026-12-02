import { NavLink, Route, Routes } from "react-router-dom";
import AmbulancesPage from "./pages/AmbulancesPage";
import DashboardPage from "./pages/DashboardPage";
import EmergenciesPage from "./pages/EmergenciesPage";
import EmergencyDetailPage from "./pages/EmergencyDetailPage";

export default function App() {
  return (
    <div className="app">
      <header>
        <h1>RescueNow Admin</h1>
        <nav>
          <NavLink to="/" end>Tableau de bord</NavLink>
          <NavLink to="/emergencies">Urgences</NavLink>
          <NavLink to="/ambulances">Ambulances</NavLink>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/emergencies" element={<EmergenciesPage />} />
          <Route path="/emergencies/:id" element={<EmergencyDetailPage />} />
          <Route path="/ambulances" element={<AmbulancesPage />} />
        </Routes>
      </main>
    </div>
  );
}
