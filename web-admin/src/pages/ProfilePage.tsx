import { useState, type ChangeEvent, type FormEvent } from "react";
import Icon from "../components/Icon";
import {
  readAdminProfile,
  saveAdminProfile,
  type AdminProfile,
} from "../lib/localSettings";

const MAX_AVATAR_BYTES = 1_000_000;

export default function ProfilePage() {
  const initial = readAdminProfile();
  const [profile, setProfile] = useState(initial.value);
  const [savedProfile, setSavedProfile] = useState(initial.value);
  const [error, setError] = useState(initial.warning);
  const [saved, setSaved] = useState("");

  const initials = profile.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "AD";

  function update<K extends keyof AdminProfile>(key: K, value: AdminProfile[K]) {
    setProfile((current) => ({ ...current, [key]: value }));
    setSaved("");
  }

  function onAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choisis un fichier image.");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setError("L’image doit faire moins de 1 Mo.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        update("avatarDataUrl", reader.result);
        setError("");
      } else {
        setError("Impossible de lire cette image.");
      }
    };
    reader.onerror = () => setError("Impossible de lire cette image.");
    reader.readAsDataURL(file);
  }

  function onSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      saveAdminProfile(profile);
      setSavedProfile(profile);
      setError("");
      setSaved("Profil enregistré dans ce navigateur.");
    } catch {
      setError("Impossible d’enregistrer le profil dans ce navigateur.");
      setSaved("");
    }
  }

  function onCancel() {
    setProfile(savedProfile);
    setError("");
    setSaved("");
  }

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <h1>Mon profil</h1>
          <p>Gérez vos informations</p>
        </div>
      </div>

      {error && <div className="notice error">{error}</div>}
      {saved && <div className="notice success">{saved}</div>}

      <div className="profile-grid">
        <section className="profile-card profile-photo-card">
          <div className="avatar avatar-large">
            {profile.avatarDataUrl ? (
              <img src={profile.avatarDataUrl} alt="Photo de profil" />
            ) : (
              initials
            )}
          </div>
          <h2>{profile.fullName || "Administrateur"}</h2>
          <p>{profile.email || "Adresse e-mail non renseignée"}</p>
          <span className="role-pill">Administrateur</span>
          <label className="button button-secondary upload-button" htmlFor="profile-photo">
            <Icon name="camera" /> Changer la photo
          </label>
          <input
            accept="image/*"
            className="visually-hidden"
            id="profile-photo"
            onChange={onAvatarChange}
            type="file"
          />
          {profile.avatarDataUrl && (
            <button
              className="text-button"
              onClick={() => update("avatarDataUrl", "")}
              type="button"
            >
              <Icon name="trash" /> Supprimer la photo
            </button>
          )}
        </section>

        <form className="profile-card profile-form" onSubmit={onSave}>
          <div className="card-heading">
            <div>
              <h2>Informations personnelles</h2>
              <p>Modifie les informations affichées dans cette interface.</p>
            </div>
          </div>
          <label className="field" htmlFor="profile-full-name">
            <span>Nom complet</span>
            <input
              autoComplete="name"
              id="profile-full-name"
              maxLength={120}
              onChange={(event) => update("fullName", event.target.value)}
              required
              value={profile.fullName}
            />
          </label>
          <label className="field" htmlFor="profile-email">
            <span>E-mail</span>
            <input
              autoComplete="email"
              id="profile-email"
              onChange={(event) => update("email", event.target.value)}
              required
              type="email"
              value={profile.email}
            />
          </label>
          <div className="field">
            <span>Rôle</span>
            <div className="readonly-field">Administrateur</div>
          </div>
          <div className="profile-actions">
            <button className="button button-secondary" onClick={onCancel} type="button">
              <Icon name="close" /> Annuler
            </button>
            <button className="button button-primary" type="submit">
              <Icon name="save" /> Enregistrer les modifications
            </button>
          </div>
        </form>

        <section className="profile-card password-card">
          <div className="password-lock"><Icon name="lock" /></div>
          <div>
            <h2>Mot de passe</h2>
            <p>
              Le changement de mot de passe n’est pas encore disponible dans le service Auth
              connecté à cette interface.
            </p>
          </div>
          <button className="button button-secondary" disabled title="Fonction non disponible">
            <Icon name="key" />
            Changer le mot de passe
          </button>
        </section>
      </div>

      <p className="local-data-note">
        Le profil affiché ici est enregistré uniquement dans ce navigateur, pas dans la base Auth.
      </p>
    </section>
  );
}
