import * as grpc from "@grpc/grpc-js";
import {
  getPrincipal,
  UnauthenticatedError,
} from "@rescusenow/security";
import {
  AmbulanceRegistrationAlreadyReviewedError,
  AmbulanceRegistrationNotFoundError,
  AuthService,
  EmailAlreadyExistsError,
  InvalidCredentialsError,
  NotFoundError,
  ValidationError,
} from "../authService";
import { USER_ROLES, type User, type UserRole } from "../domain/user";
import {
  PermissionDeniedError,
  requirePermission,
} from "../security/permissions";

function toGrpcError(
  error: unknown
): { code: grpc.status; details: string; metadata: grpc.Metadata } {
  if (error instanceof ValidationError) {
    return {
      code: grpc.status.INVALID_ARGUMENT,
      details: error.message,
      metadata: new grpc.Metadata(),
    };
  }
  if (error instanceof EmailAlreadyExistsError) {
    return {
      code: grpc.status.ALREADY_EXISTS,
      details: error.message,
      metadata: new grpc.Metadata(),
    };
  }
  if (error instanceof InvalidCredentialsError) {
    return {
      code: grpc.status.UNAUTHENTICATED,
      details: error.message,
      metadata: new grpc.Metadata(),
    };
  }
  if (error instanceof UnauthenticatedError) {
    return {
      code: grpc.status.UNAUTHENTICATED,
      details: error.message,
      metadata: new grpc.Metadata(),
    };
  }
  if (error instanceof PermissionDeniedError) {
    return {
      code: grpc.status.PERMISSION_DENIED,
      details: error.message,
      metadata: new grpc.Metadata(),
    };
  }
  if (error instanceof NotFoundError) {
    return {
      code: grpc.status.NOT_FOUND,
      details: error.message,
      metadata: new grpc.Metadata(),
    };
  }
  if (error instanceof AmbulanceRegistrationNotFoundError) {
    return {
      code: grpc.status.NOT_FOUND,
      details: error.message,
      metadata: new grpc.Metadata(),
    };
  }
  if (error instanceof AmbulanceRegistrationAlreadyReviewedError) {
    return {
      code: grpc.status.FAILED_PRECONDITION,
      details: error.message,
      metadata: new grpc.Metadata(),
    };
  }
  console.error("Erreur interne AuthService :", error);
  return {
    code: grpc.status.INTERNAL,
    details: "Erreur interne du serveur",
    metadata: new grpc.Metadata(),
  };
}

function toProtoUser(user: User) {
  const milliseconds = user.createdAt.getTime();
  return {
    id: user.id,
    fullName: user.name,
    email: user.email,
    role: `USER_ROLE_${user.role}`,
    createdAt: {
      seconds: Math.floor(milliseconds / 1000),
      nanos: (milliseconds % 1000) * 1_000_000,
    },
  };
}

function toProtoAmbulanceRegistration(request: {
  id: string;
  fullName: string;
  email: string;
  status: string;
  createdAt: Date;
  reviewedAt: Date | null;
}) {
  const toTimestamp = (date: Date) => {
    const milliseconds = date.getTime();
    return {
      seconds: Math.floor(milliseconds / 1000),
      nanos: (milliseconds % 1000) * 1_000_000,
    };
  };
  return {
    id: request.id,
    fullName: request.fullName,
    email: request.email,
    status: `AMBULANCE_REGISTRATION_STATUS_${request.status}`,
    createdAt: toTimestamp(request.createdAt),
    reviewedAt: request.reviewedAt
      ? toTimestamp(request.reviewedAt)
      : undefined,
  };
}

function userRoleFromProto(value: unknown): UserRole {
  if (typeof value !== "string" || !value.startsWith("USER_ROLE_")) {
    throw new ValidationError("role invalide");
  }
  const role = value.slice("USER_ROLE_".length);
  if (!(USER_ROLES as readonly string[]).includes(role)) {
    throw new ValidationError("role invalide");
  }
  return role as UserRole;
}

export function createAuthHandlers(auth: AuthService) {
  return {
    Register(
      call: grpc.ServerUnaryCall<
        { fullName?: string; email?: string; password?: string },
        unknown
      >,
      callback: grpc.sendUnaryData<unknown>
    ): void {
      void auth
        .register(call.request)
        .then(({ user, accessToken }) => {
          callback(null, {
            user: toProtoUser(user),
            accessToken,
          });
        })
        .catch((error: unknown) => callback(toGrpcError(error)));
    },
    Login(
      call: grpc.ServerUnaryCall<
        { email?: string; password?: string },
        unknown
      >,
      callback: grpc.sendUnaryData<unknown>
    ): void {
      void auth
        .login(call.request)
        .then(({ user, accessToken }) => {
          callback(null, {
            user: toProtoUser(user),
            accessToken,
          });
        })
        .catch((error: unknown) => callback(toGrpcError(error)));
    },
    GetProfile(
      call: grpc.ServerUnaryCall<{ userId?: string }, unknown>,
      callback: grpc.sendUnaryData<unknown>
    ): void {
      try {
        const principal = getPrincipal(call.metadata);
        requirePermission(principal, "profile:read:self");
        if (call.request.userId !== principal.userId) {
          throw new PermissionDeniedError(
            "consultation limitee au profil authentifie"
          );
        }
        void auth
          .getProfile(principal.userId)
          .then((user) => callback(null, { user: toProtoUser(user) }))
          .catch((error: unknown) => callback(toGrpcError(error)));
      } catch (error) {
        callback(toGrpcError(error));
      }
    },
    CreateUser(
      call: grpc.ServerUnaryCall<
        { fullName?: string; email?: string; password?: string; role?: string },
        unknown
      >,
      callback: grpc.sendUnaryData<unknown>
    ): void {
      try {
        const principal = getPrincipal(call.metadata);
        requirePermission(principal, "users:create");
        const role = userRoleFromProto(call.request.role);
        void auth
          .createUser(call.request, role)
          .then((user) => callback(null, { user: toProtoUser(user) }))
          .catch((error: unknown) => callback(toGrpcError(error)));
      } catch (error) {
        callback(toGrpcError(error));
      }
    },
    RequestAmbulanceRegistration(
      call: grpc.ServerUnaryCall<
        { fullName?: string; email?: string; password?: string },
        unknown
      >,
      callback: grpc.sendUnaryData<unknown>
    ): void {
      void auth
        .requestAmbulanceRegistration(call.request)
        .then((request) =>
          callback(null, {
            request: toProtoAmbulanceRegistration(request),
          })
        )
        .catch((error: unknown) => callback(toGrpcError(error)));
    },
    ListAmbulanceRegistrationRequests(
      call: grpc.ServerUnaryCall<object, unknown>,
      callback: grpc.sendUnaryData<unknown>
    ): void {
      try {
        const principal = getPrincipal(call.metadata);
        requirePermission(principal, "users:create");
        void auth
          .listAmbulanceRegistrationRequests()
          .then((requests) =>
            callback(null, {
              requests: requests.map(toProtoAmbulanceRegistration),
            })
          )
          .catch((error: unknown) => callback(toGrpcError(error)));
      } catch (error) {
        callback(toGrpcError(error));
      }
    },
    ReviewAmbulanceRegistrationRequest(
      call: grpc.ServerUnaryCall<
        { requestId?: string; approve?: boolean },
        unknown
      >,
      callback: grpc.sendUnaryData<unknown>
    ): void {
      try {
        const principal = getPrincipal(call.metadata);
        requirePermission(principal, "users:create");
        void auth
          .reviewAmbulanceRegistrationRequest(
            call.request.requestId,
            principal.userId,
            call.request.approve === true
          )
          .then((request) =>
            callback(null, {
              request: toProtoAmbulanceRegistration(request),
            })
          )
          .catch((error: unknown) => callback(toGrpcError(error)));
      } catch (error) {
        callback(toGrpcError(error));
      }
    },
  };
}
