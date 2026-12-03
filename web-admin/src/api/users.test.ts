import { create } from "@bufbuild/protobuf";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { authClient } from "./client";
import {
  createAmbulanceAccount,
  listAmbulanceRegistrationRequests,
  reviewAmbulanceRegistrationRequest,
} from "./users";
import {
  AmbulanceRegistrationRequestSchema,
  CreateUserResponseSchema,
  ListAmbulanceRegistrationRequestsResponseSchema,
  LoginResponseSchema,
  ReviewAmbulanceRegistrationRequestResponseSchema,
  UserSchema,
} from "../gen/rescuenow/auth/v1/auth_pb";
import { UserRole } from "../gen/rescuenow/common/v1/common_pb";

vi.mock("./client", () => ({
  authClient: {
    login: vi.fn(),
    createUser: vi.fn(),
    listAmbulanceRegistrationRequests: vi.fn(),
    reviewAmbulanceRegistrationRequest: vi.fn(),
  },
}));

describe("ambulance registration requests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("lists the pending requests returned by Auth", async () => {
    const request = create(AmbulanceRegistrationRequestSchema, {
      id: "request-1",
      fullName: "Ambulance Operator",
      email: "operator@example.com",
    });
    vi.mocked(authClient.listAmbulanceRegistrationRequests).mockResolvedValue(
      create(ListAmbulanceRegistrationRequestsResponseSchema, {
        requests: [request],
      }),
    );

    await expect(listAmbulanceRegistrationRequests()).resolves.toEqual([
      request,
    ]);
    expect(authClient.listAmbulanceRegistrationRequests).toHaveBeenCalledWith(
      {},
    );
  });

  it("sends the selected approval decision to Auth", async () => {
    const request = create(AmbulanceRegistrationRequestSchema, {
      id: "request-1",
      status: 2,
    });
    vi.mocked(authClient.reviewAmbulanceRegistrationRequest).mockResolvedValue(
      create(ReviewAmbulanceRegistrationRequestResponseSchema, { request }),
    );

    await expect(
      reviewAmbulanceRegistrationRequest("request-1", true),
    ).resolves.toEqual(request);
    expect(authClient.reviewAmbulanceRegistrationRequest).toHaveBeenCalledWith({
      requestId: "request-1",
      approve: true,
    });
  });
});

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
