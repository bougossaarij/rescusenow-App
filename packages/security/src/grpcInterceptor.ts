import * as grpc from "@grpc/grpc-js";
import {
  ServerInterceptingCall,
  ServerListenerBuilder,
  type ServerInterceptor,
} from "@grpc/grpc-js";
import {
  mapSecurityErrorToGrpc,
  PermissionDeniedError,
  UnauthenticatedError,
} from "./errors";
import {
  hasPermission,
  hasRole,
  type RolePermissionMap,
  type Permission,
} from "./permissions";
import { JwtVerifier } from "./jwtVerifier";
import { isPrincipal, type Principal, type Role } from "./types";

const PRINCIPAL_OPAQUE_KEY = "rescuenow.security.principal";

export type MethodPolicy =
  | { access: "public" }
  | {
      access: "authenticated";
      roles?: readonly Role[];
      permission?: Permission;
    };

export type MethodPolicies = Readonly<Record<string, MethodPolicy>>;

export interface AuthInterceptorOptions {
  verifier: JwtVerifier;
  methods: MethodPolicies;
  permissions?: RolePermissionMap;
}

export function getPrincipal(metadata: grpc.Metadata): Principal {
  const principal = metadata.getOpaque(PRINCIPAL_OPAQUE_KEY);
  if (!isPrincipal(principal)) {
    throw new UnauthenticatedError("authentification requise");
  }
  return principal;
}

function extractBearerToken(metadata: grpc.Metadata): string {
  const values = metadata.get("authorization");
  if (values.length !== 1 || typeof values[0] !== "string") {
    throw new UnauthenticatedError("jeton Bearer requis");
  }
  const match = /^Bearer ([^\s]+)$/i.exec(values[0]);
  if (!match) {
    throw new UnauthenticatedError("format Authorization invalide");
  }
  return match[1];
}

export function createAuthInterceptor(
  options: AuthInterceptorOptions
): ServerInterceptor {
  for (const methodPath of Object.keys(options.methods)) {
    if (!/^\/[^/]+\/[^/]+$/.test(methodPath)) {
      throw new Error(
        `Method policies must use a full gRPC method path: ${methodPath}`
      );
    }
  }

  return (method, call) =>
    new ServerInterceptingCall(call, {
      start(next) {
        next(
          new ServerListenerBuilder()
            .withOnReceiveMetadata((metadata, continueCall) => {
              const policy = options.methods[method.path];
              if (!policy) {
                call.sendStatus({
                  code: grpc.status.PERMISSION_DENIED,
                  details: "methode non autorisee",
                });
                return;
              }
              if (policy.access === "public") {
                continueCall(metadata);
                return;
              }

              try {
                const principal = options.verifier.verify(
                  extractBearerToken(metadata)
                );
                if (
                  (policy.roles && !hasRole(principal, policy.roles)) ||
                  (policy.permission &&
                    !hasPermission(
                      principal,
                      policy.permission,
                      options.permissions ?? {}
                    ))
                ) {
                  throw new PermissionDeniedError("permission refusee");
                }

                const trustedMetadata = metadata.clone();
                trustedMetadata.setOpaque(PRINCIPAL_OPAQUE_KEY, principal);
                continueCall(trustedMetadata);
              } catch (error) {
                const grpcError = mapSecurityErrorToGrpc(error);
                call.sendStatus({
                  code: grpcError.code,
                  details: grpcError.details,
                  metadata: grpcError.metadata,
                });
              }
            })
            .build()
        );
      },
    });
}
