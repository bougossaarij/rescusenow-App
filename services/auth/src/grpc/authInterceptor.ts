import type { ServerInterceptor } from "@grpc/grpc-js";
import {
  createAuthInterceptor as createSharedAuthInterceptor,
  type MethodPolicies,
} from "@rescusenow/security";
import { JwtService } from "../jwtService";
import { AUTH_ROLE_PERMISSIONS } from "../security/permissions";

const AUTH_SERVICE_PATH = "/rescuenow.auth.v1.AuthService";

const AUTH_METHOD_POLICIES = {
  [`${AUTH_SERVICE_PATH}/Register`]: { access: "public" },
  [`${AUTH_SERVICE_PATH}/Login`]: { access: "public" },
  [`${AUTH_SERVICE_PATH}/Logout`]: {
    access: "authenticated",
    permission: "rpc:authenticated",
  },
  [`${AUTH_SERVICE_PATH}/GetProfile`]: {
    access: "authenticated",
    permission: "profile:read:self",
  },
  [`${AUTH_SERVICE_PATH}/UpdateProfile`]: {
    access: "authenticated",
    permission: "rpc:authenticated",
  },
  [`${AUTH_SERVICE_PATH}/CreateUser`]: {
    access: "authenticated",
    permission: "users:create",
  },
  [`${AUTH_SERVICE_PATH}/RequestAmbulanceRegistration`]: { access: "public" },
  [`${AUTH_SERVICE_PATH}/ListAmbulanceRegistrationRequests`]: {
    access: "authenticated",
    permission: "users:create",
  },
  [`${AUTH_SERVICE_PATH}/ReviewAmbulanceRegistrationRequest`]: {
    access: "authenticated",
    permission: "users:create",
  },
} satisfies MethodPolicies;

export function createAuthInterceptor(
  jwtService: JwtService
): ServerInterceptor {
  return createSharedAuthInterceptor({
    verifier: jwtService.verifier,
    methods: AUTH_METHOD_POLICIES,
    permissions: AUTH_ROLE_PERMISSIONS,
  });
}
