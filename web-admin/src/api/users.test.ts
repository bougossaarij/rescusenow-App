import { create } from "@bufbuild/protobuf";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { authClient } from "./client";
import { createAmbulanceAccount } from "./users";
import {
  CreateUserResponseSchema,
  LoginResponseSchema,
  UserSchema,
} from "../gen/rescuenow/auth/v1/auth_pb";
import { UserRole } from "../gen/rescuenow/common/v1/common_pb";

vi.mock("./client", () => ({
  authClient: {
    login: vi.fn(),
    createUser: vi.fn(),
  },
}));

describe("createAmbulanceAccount", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("does not create an account when the authenticated user is not an admin", async () => {
    vi.mocked(authClient.login).mockResolvedValue(
      create(LoginResponseSchema, {
        user: create(UserSchema, { role: UserRole.CITIZEN }),
        accessToken: "citizen-token",
      }),
    );

    await expect(
      createAmbulanceAccount({
        adminEmail: "citizen@example.com",
        adminPassword: "temporary-password",
        fullName: "Ambulance Operator",
        email: "operator@example.com",
        password: "operator-password",
      }),
    ).rejects.toThrow("Seul un compte administrateur");

    expect(authClient.createUser).not.toHaveBeenCalled();
  });

  it("creates an ambulance account using the admin token only for the request", async () => {
    vi.mocked(authClient.login).mockResolvedValue(
      create(LoginResponseSchema, {
        user: create(UserSchema, { role: UserRole.ADMIN }),
        accessToken: "temporary-admin-token",
      }),
    );
    vi.mocked(authClient.createUser).mockResolvedValue(
      create(CreateUserResponseSchema, {
        user: create(UserSchema, {
          id: "ambulance-user-id",
          fullName: "Ambulance Operator",
          email: "operator@example.com",
          role: UserRole.AMBULANCE,
        }),
      }),
    );

    const user = await createAmbulanceAccount({
      adminEmail: "admin@example.com",
      adminPassword: "temporary-admin-password",
      fullName: "Ambulance Operator",
      email: "operator@example.com",
      password: "operator-password",
    });

    expect(authClient.createUser).toHaveBeenCalledWith(
      {
        fullName: "Ambulance Operator",
        email: "operator@example.com",
        password: "operator-password",
        role: UserRole.AMBULANCE,
      },
      { headers: { authorization: "Bearer temporary-admin-token" } },
    );
    expect(user.role).toBe(UserRole.AMBULANCE);
  });
});
