export type AdminProfile = {
  fullName: string;
  email: string;
  avatarDataUrl: string;
};

export type AdminSettings = {
  theme: "light" | "dark";
  refreshIntervalSeconds: 3 | 5 | 10;
  desktopNotifications: boolean;
};

const PROFILE_KEY = "rescuenow.admin-profile";
const SETTINGS_KEY = "rescuenow.admin-settings";

export const PROFILE_CHANGED_EVENT = "rescuenow:profile-changed";
export const SETTINGS_CHANGED_EVENT = "rescuenow:settings-changed";

export const DEFAULT_PROFILE: AdminProfile = {
  fullName: "Admin User",
  email: "admin@rescuenow.tn",
  avatarDataUrl: "",
};

export const DEFAULT_SETTINGS: AdminSettings = {
  theme: "light",
  refreshIntervalSeconds: 3,
  desktopNotifications: false,
};

type ReadResult<T> = { value: T; warning: string };

function readStored<T>(
  key: string,
  fallback: T,
  parse: (value: unknown) => T,
): ReadResult<T> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return { value: fallback, warning: "" };
    return { value: parse(JSON.parse(raw)), warning: "" };
  } catch {
    return {
      value: fallback,
      warning: "Les données locales sont illisibles. Les valeurs par défaut sont utilisées.",
    };
  }
}

function parseProfile(value: unknown): AdminProfile {
  if (
    typeof value !== "object" ||
    value === null ||
    !("fullName" in value) ||
    typeof value.fullName !== "string" ||
    !("email" in value) ||
    typeof value.email !== "string" ||
    !("avatarDataUrl" in value) ||
    typeof value.avatarDataUrl !== "string"
  ) {
    throw new Error("Profil local invalide");
  }
  return {
    fullName: value.fullName,
    email: value.email,
    avatarDataUrl: value.avatarDataUrl,
  };
}

function parseSettings(value: unknown): AdminSettings {
  if (typeof value !== "object" || value === null) {
    throw new Error("Paramètres locaux invalides");
  }
  const settings = value as Record<string, unknown>;
  if (
    (settings.theme !== "light" && settings.theme !== "dark") ||
    (settings.refreshIntervalSeconds !== 3 &&
      settings.refreshIntervalSeconds !== 5 &&
      settings.refreshIntervalSeconds !== 10) ||
    typeof settings.desktopNotifications !== "boolean"
  ) {
    throw new Error("Paramètres locaux invalides");
  }
  return {
    theme: settings.theme,
    refreshIntervalSeconds: settings.refreshIntervalSeconds,
    desktopNotifications: settings.desktopNotifications,
  };
}

export const readAdminProfile = () =>
  readStored(PROFILE_KEY, DEFAULT_PROFILE, parseProfile);

export const readAdminSettings = () =>
  readStored(SETTINGS_KEY, DEFAULT_SETTINGS, parseSettings);

export function saveAdminProfile(profile: AdminProfile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  window.dispatchEvent(new Event(PROFILE_CHANGED_EVENT));
}

export function saveAdminSettings(settings: AdminSettings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  window.dispatchEvent(new Event(SETTINGS_CHANGED_EVENT));
}

export function applyTheme(theme: AdminSettings["theme"]) {
  document.documentElement.dataset.theme = theme;
}
