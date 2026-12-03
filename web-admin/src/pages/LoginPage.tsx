import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { loginAdmin } from "../api/adminAuth";
import { errorMessage } from "../lib/errors";

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await loginAdmin(email, password);
      setPassword("");
      navigate("/", { replace: true });
    } catch (loginError) {
      setError(errorMessage(loginError));
      setPassword("");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <section aria-labelledby="login-title" className="panel login-panel">
        <div className="login-brand">
          <img alt="" aria-hidden="true" src="/rescuenow-mark.png" />
          <span>RescueNow</span>
        </div>
        <h1 id="login-title">Connexion administrateur</h1>
        <p>Connecte-toi avec un compte Admin pour consulter les urgences.</p>

        {error && <div className="notice error" role="alert">{error}</div>}

        <form className="login-form" onSubmit={(event) => void onSubmit(event)}>
          <label className="field" htmlFor="admin-login-email">
            <span>E-mail</span>
            <input
              autoComplete="username"
              autoFocus
              id="admin-login-email"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </label>
          <label className="field" htmlFor="admin-login-password">
            <span>Mot de passe</span>
            <input
              autoComplete="current-password"
              id="admin-login-password"
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </label>
          <button className="button button-primary" disabled={submitting} type="submit">
            {submitting ? "Connexion…" : "Se connecter"}
          </button>
        </form>
      </section>
    </main>
  );
}
