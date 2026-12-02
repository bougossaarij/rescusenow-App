import * as grpc from "@grpc/grpc-js";

export class UnauthenticatedError extends Error {}

export class TokenVerificationError extends UnauthenticatedError {}

export class PermissionDeniedError extends Error {}

export interface GrpcSecurityError {
  code: grpc.status;
  details: string;
  metadata: grpc.Metadata;
}

export function mapSecurityErrorToGrpc(error: unknown): GrpcSecurityError {
  if (error instanceof TokenVerificationError) {
    return {
      code: grpc.status.UNAUTHENTICATED,
      details: "jeton invalide ou expire",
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
  return {
    code: grpc.status.INTERNAL,
    details: "Erreur interne du serveur",
    metadata: new grpc.Metadata(),
  };
}
