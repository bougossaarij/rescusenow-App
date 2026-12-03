import { useEffect, useState, type FormEvent } from "react";
import {
  createAmbulanceAccount,
  listAmbulanceRegistrationRequests,
  reviewAmbulanceRegistrationRequest,
} from "../api/users";
import Icon from "../components/Icon";
import type {
  AmbulanceRegistrationRequest,
  User,
} from "../gen/rescuenow/auth/v1/auth_pb";
import { errorMessage } from "../lib/errors";

function formatRequestDate(value?: { seconds: bigint }) {
  if (!value) return "Date inconnue";
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(Number(value.seconds) * 1000));
}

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
  const [requests, setRequests] = useState<AmbulanceRegistrationRequest[]>([]);
  const [requestsLoading, setRequestsLoading] = useState(true);
  const [requestsError, setRequestsError] = useState("");
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewingId, setReviewingId] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [createdUser, setCreatedUser] = useState<User>();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    void listAmbulanceRegistrationRequests()
      .then((pendingRequests) => {
        if (active) setRequests(pendingRequests);
      })
      .catch((requestError: unknown) => {
        if (active) setRequestsError(errorMessage(requestError));
      })
      .finally(() => {
        if (active) setRequestsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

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

  async function onReview(request: AmbulanceRegistrationRequest, approve: boolean) {
    setReviewingId(request.id);
    setRequestsError("");
    setReviewMessage("");
    try {
      await reviewAmbulanceRegistrationRequest(request.id, approve);
      setRequests((current) => current.filter((item) => item.id !== request.id));
      setReviewMessage(
        approve
          ? `Le compte Ambulance de ${request.fullName} est approuvé.`
          : `La demande de ${request.fullName} est refusée.`,
      );
    } catch (requestError) {
      setRequestsError(errorMessage(requestError));
    } finally {
      setReviewingId("");
    }
  }

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <h1>Utilisateurs</h1>
          <p>Examine les demandes d’inscription Ambulance et gère les accès.</p>
        </div>
      </div>

      <section aria-labelledby="registration-requests-title" className="panel registration-requests">
        <div className="panel-heading">
          <div>
            <h2 id="registration-requests-title">Demandes d’inscription Ambulance</h2>
            <p>Les comptes ne peuvent se connecter qu’après approbation.</p>
          </div>
          <span className="request-count">{requests.length} en attente</span>
        </div>

        {requestsError && <div className="notice error" role="alert">{requestsError}</div>}
        {reviewMessage && <div className="notice success" role="status">{reviewMessage}</div>}
        {requestsLoading ? (
          <p className="requests-empty" role="status">Chargement des demandes…</p>
        ) : requests.length === 0 ? (
          <p className="requests-empty">Aucune demande en attente.</p>
        ) : (
          <ul className="registration-request-list">
            {requests.map((request) => (
              <li className="registration-request" key={request.id}>
                <div className="registration-request-details">
                  <strong>{request.fullName}</strong>
                  <span>{request.email}</span>
                  <small>Reçue le {formatRequestDate(request.createdAt)}</small>
                </div>
                <div className="registration-request-actions">
                  <button
                    className="button button-primary"
                    disabled={reviewingId !== ""}
                    onClick={() => void onReview(request, true)}
                    type="button"
                  >
                    <Icon name="check" />
                    {reviewingId === request.id ? "Traitement…" : "Approuver"}
                  </button>
                  <button
                    className="button button-secondary danger-text"
                    disabled={reviewingId !== ""}
                    onClick={() => void onReview(request, false)}
                    type="button"
                  >
                    Refuser
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="page-heading">
        <div>
          <h2>Créer un compte directement</h2>
          <p>Pour les comptes ajoutés par un administrateur.</p>
        </div>
      </div>
      <div className="provisioning-note" role="note">
        <Icon name="lock" />
        <p>
          La création est autorisée par le service Auth après vérification de tes identifiants
          administrateur.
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
