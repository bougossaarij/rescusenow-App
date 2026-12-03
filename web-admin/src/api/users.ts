import { authClient } from "./client";
import { UserRole } from "../gen/rescuenow/common/v1/common_pb";

export type CreateAmbulanceAccountInput = {
  adminEmail: string;
  adminPassword: string;
  fullName: string;
  email: string;
  password: string;
};

export async function createAmbulanceAccount(input: CreateAmbulanceAccountInput) {
  const login = await authClient.login({
    email: input.adminEmail,
    password: input.adminPassword,
  });

  if (login.user?.role !== UserRole.ADMIN) {
    throw new Error("Seul un compte administrateur peut créer un compte Ambulance.");
  }
  if (!login.accessToken) {
    throw new Error("Le service Auth n’a pas fourni de jeton d’accès.");
  }

  const response = await authClient.createUser(
    {
      fullName: input.fullName,
      email: input.email,
      password: input.password,
      role: UserRole.AMBULANCE,
    },
    { headers: { authorization: `Bearer ${login.accessToken}` } },
  );

  if (!response.user) {
    throw new Error("Le service Auth n’a pas renvoyé le compte créé.");
  }

  return response.user;
}
