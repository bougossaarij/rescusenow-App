import { UserRole } from "../gen/rescuenow/common/v1/common_pb";
import { authClient } from "./client";
import { setAdminAccessToken } from "./adminSession";

export async function loginAdmin(email: string, password: string) {
  const response = await authClient.login({
    email: email.trim(),
    password,
  });

  if (response.user?.role !== UserRole.ADMIN) {
    throw new Error("Seul un compte administrateur peut accéder au web-admin.");
  }
  const accessToken = response.accessToken.trim();
  if (!accessToken) {
    throw new Error("Le service Auth n’a pas fourni de jeton d’accès.");
  }

  setAdminAccessToken(accessToken);
  return response.user;
}
