import {
  createAuthInterceptor,
  JwtVerifier,
  type MethodPolicies,
  type Role,
} from "@rescusenow/security";

const AUTHENTICATED_ROLES: readonly Role[] = [
  "CITIZEN",
  "DISPATCH",
  "AMBULANCE",
  "ADMIN",
];
const SERVICE_PATH = "/rescuenow.emergency.v1.EmergencyService";

export const EMERGENCY_METHOD_POLICIES = {
  [`${SERVICE_PATH}/CreateEmergency`]: {
    access: "authenticated",
    roles: ["CITIZEN"],
  },
  [`${SERVICE_PATH}/GetEmergency`]: {
    access: "authenticated",
    roles: AUTHENTICATED_ROLES,
  },
  [`${SERVICE_PATH}/ListEmergencies`]: {
    access: "authenticated",
    roles: AUTHENTICATED_ROLES,
  },
  [`${SERVICE_PATH}/UpdateEmergencyStatus`]: {
    access: "authenticated",
    roles: ["DISPATCH", "AMBULANCE"],
  },
  [`${SERVICE_PATH}/WatchEmergencies`]: {
    access: "authenticated",
    roles: AUTHENTICATED_ROLES,
  },
} satisfies MethodPolicies;

export function createEmergencyJwtVerifier(options: {
  issuer: string;
  hs256Secret: string;
  rs256PublicKeys?: Readonly<Record<string, string>>;
}): JwtVerifier {
  const rs256PublicKeys = options.rs256PublicKeys ?? {};
  const algorithms =
    Object.keys(rs256PublicKeys).length > 0
      ? (["HS256", "RS256"] as const)
      : (["HS256"] as const);

  return new JwtVerifier({
    issuer: options.issuer,
    algorithms,
    hs256Secret: options.hs256Secret,
    rs256PublicKeys,
    maxTokenLifetimeSeconds: 15 * 60,
  });
}

export function createEmergencyAuthInterceptor(verifier: JwtVerifier) {
  return createAuthInterceptor({
    verifier,
    methods: EMERGENCY_METHOD_POLICIES,
  });
}
