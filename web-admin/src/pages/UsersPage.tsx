import { useState, type FormEvent } from "react";
import { createAmbulanceAccount } from "../api/users";
import Icon from "../components/Icon";
import type { User } from "../gen/rescuenow/auth/v1/auth_pb";
import { errorMessage } from "../lib/errors";

type FormFields = {
  adminEmail: string;
  adminPassword: string;
  fullName: string;
  email: string;
  password: string;
  passwordConfirmation: string;
};

const EMPTY_FORM: FormFields = {
  adminEmail: "",
  adminPassword: "",
  fullName: "",
  email: "",
  password: "",
  passwordConfirmation: "",
};

export default function UsersPage() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [createdUser, setCreatedUser] = useState<User>();
  const [submitting, setSubmitting] = useState(false);

  function update<K extends keyof FormFields>(key: K, value: FormFields[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setError("");
    setCreatedUser(undefined);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setCreatedUser(undefined);

    if (form.password !== form.passwordConfirmation) {
      setError("Les deux mots de passe du compte Ambulance ne correspondent pas.");
      return;
    }

    setSubmitting(true);
    try {
      const user = await createAmbulanceAccount({
        adminEmail: form.adminEmail.trim(),
        adminPassword: form.adminPassword,
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      setCreatedUser(user);
      setForm((current) => ({
        ...current,
        adminPassword: "",
        password: "",
        passwordConfirmation: "",
      }));
    } catch (requestError) {
      setError(errorMessage(requestError));
      setForm((current) => ({
        ...current,
        adminPassword: "",
        password: "",
        passwordConfirmation: "",
      }));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <h1>Créer un compte Ambulance</h1>
          <p>Autorise un membre de l’équipe à se connecter à l’application mobile.</p>
        </div>
      </div>

      <div className="provisioning-note" role="note">
        <Icon name="lock" />
        <p>
          La création passe par le service Auth via Envoy. Son routage n’est pas encore configuré
          dans la passerelle actuelle; les soumissions échoueront tant que ce routage n’est pas
          configuré.
        </p>
      </div>

      {error && <div className="notice error" role="alert">{error}</div>}
      {createdUser && (
        <div className="notice success" role="status">
          Compte Ambulance créé pour {createdUser.fullName} ({createdUser.email}).
        </div>
      )}

      <form className="panel user-provisioning-form" onSubmit={(event) => void onSubmit(event)}>
        <section className="user-form-section">
          <div className="card-heading">
            <div>
              <h2>Vérification administrateur</h2>
              <p>Confirme ton compte Admin pour autoriser cette création.</p>
            </div>
            <span className="settings-icon"><Icon name="lock" /></span>
          </div>
          <div className="user-form-grid">
            <label className="field" htmlFor="admin-email">
              <span>E-mail administrateur</span>
              <input
                autoComplete="email"
                id="admin-email"
                onChange={(event) => update("adminEmail", event.target.value)}
                required
                type="email"
                value={form.adminEmail}
              />
            </label>
            <label className="field" htmlFor="admin-password">
              <span>Mot de passe administrateur</span>
              <input
                autoComplete="off"
                id="admin-password"
                onChange={(event) => update("adminPassword", event.target.value)}
                required
                type="password"
                value={form.adminPassword}
              />
            </label>
          </div>
        </section>

        <section className="user-form-section">
          <div className="card-heading">
            <div>
              <h2>Nouveau compte</h2>
              <p>Le rôle est attribué automatiquement : Ambulance.</p>
            </div>
            <span className="settings-icon"><Icon name="users" /></span>
          </div>
          <div className="user-form-grid">
            <label className="field" htmlFor="ambulance-user-name">
              <span>Nom complet</span>
              <input
                autoComplete="name"
                id="ambulance-user-name"
                maxLength={120}
                onChange={(event) => update("fullName", event.target.value)}
                required
                value={form.fullName}
              />
            </label>
            <label className="field" htmlFor="ambulance-user-email">
              <span>E-mail</span>
              <input
                autoComplete="email"
                id="ambulance-user-email"
                onChange={(event) => update("email", event.target.value)}
                required
                type="email"
                value={form.email}
              />
            </label>
            <label className="field" htmlFor="ambulance-user-password">
              <span>Mot de passe temporaire</span>
              <input
                autoComplete="new-password"
                id="ambulance-user-password"
                minLength={8}
                onChange={(event) => update("password", event.target.value)}
                required
                type="password"
                value={form.password}
              />
            </label>
            <label className="field" htmlFor="ambulance-user-password-confirmation">
              <span>Confirmer le mot de passe</span>
              <input
                autoComplete="new-password"
                id="ambulance-user-password-confirmation"
                minLength={8}
                onChange={(event) => update("passwordConfirmation", event.target.value)}
                required
                type="password"
                value={form.passwordConfirmation}
              />
            </label>
          </div>
        </section>

        <div className="provisioning-footer">
          <p>Les mots de passe ne sont pas enregistrés dans le navigateur et sont effacés après l’envoi.</p>
          <button className="button button-primary" disabled={submitting} type="submit">
            <Icon name="plus" />
            {submitting ? "Création en cours…" : "Créer le compte Ambulance"}
          </button>
        </div>
      </form>
    </section>
  );
}
