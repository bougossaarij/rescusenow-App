import { NavLink, Route, Routes } from "react-router-dom";
import AmbulancesPage from "./pages/AmbulancesPage";

function Home() {
  return <p>Tableau de bord : statistiques à venir.</p>;
}

export default function App() {
  return (
    <div className="app">
      <header>
        <h1>RescueNow Admin</h1>
        <nav>
          <NavLink to="/" end>Tableau de bord</NavLink>
          <NavLink to="/ambulances">Ambulances</NavLink>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/ambulances" element={<AmbulancesPage />} />
        </Routes>
      </main>
    </div>
  );
}
