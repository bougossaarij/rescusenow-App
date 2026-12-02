import { useEffect, useState } from "react";
import { ambulanceClient } from "./api/client";

export default function App() {
  const [message, setMessage] = useState("Connexion en cours...");

  useEffect(() => {
    ambulanceClient
      .listAmbulances({})
      .then((res) => setMessage(`Connexion OK : ${res.ambulances.length} ambulance(s)`))
      .catch((err) => setMessage(`Échec : ${String(err)}`));
  }, []);

  return (
    <main style={{ padding: 24, fontFamily: "sans-serif" }}>
      <h1>RescueNow Admin</h1>
      <p>{message}</p>
    </main>
  );
}
