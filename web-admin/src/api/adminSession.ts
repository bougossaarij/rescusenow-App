const ACCESS_TOKEN_KEY = "rescuenow.admin-access-token";

export function getAdminAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem(ACCESS_TOKEN_KEY);
}

export function setAdminAccessToken(token: string): void {
  window.sessionStorage.setItem(ACCESS_TOKEN_KEY, token);
}

export function clearAdminAccessToken(): void {
  window.sessionStorage.removeItem(ACCESS_TOKEN_KEY);
}
