import { create } from "@bufbuild/protobuf";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LoginResponseSchema, UserSchema } from "../gen/rescuenow/auth/v1/auth_pb";
import { UserRole } from "../gen/rescuenow/common/v1/common_pb";
import { authClient } from "./client";
import { setAdminAccessToken } from "./adminSession";
import { loginAdmin } from "./adminAuth";

vi.mock("./client", () => ({
  authClient: {
    login: vi.fn(),
  },
}));

vi.mock("./adminSession", () => ({
  setAdminAccessToken: vi.fn(),
}));

describe("loginAdmin", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects non-admin accounts", async () => {
    vi.mocked(authClient.login).mockResolvedValue(
      create(LoginResponseSchema, {
        user: create(UserSchema, { role: UserRole.CITIZEN }),
        accessToken: "citizen-token",
      }),
    );

    await expect(loginAdmin("citizen@example.com", "password")).rejects.toThrow(
      "Seul un compte administrateur",
    );
    expect(setAdminAccessToken).not.toHaveBeenCalled();
  });

  it("stores the access token for an admin session", async () => {
    vi.mocked(authClient.login).mockResolvedValue(
      create(LoginResponseSchema, {
        user: create(UserSchema, {
          id: "admin-id",
          fullName: "Admin",
          email: "admin@example.com",
          role: UserRole.ADMIN,
        }),
        accessToken: "admin-token",
      }),
    );

    const user = await loginAdmin(" admin@example.com ", "password");

    expect(authClient.login).toHaveBeenCalledWith({
      email: "admin@example.com",
      password: "password",
    });
    expect(setAdminAccessToken).toHaveBeenCalledWith("admin-token");
    expect(user.role).toBe(UserRole.ADMIN);
  });
});
