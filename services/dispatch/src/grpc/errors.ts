import * as grpc from "@grpc/grpc-js";
import {
  AlreadyExistsError,
  CoordinationError,
  FailedPreconditionError,
  InvalidArgumentError,
  NotFoundError,
} from "../domain/error";
import {
  RemoteProtocolError,
  RemoteServiceError,
} from "./clients/errors";

function grpcError(
  code: grpc.status,
  message: string,
): grpc.ServerErrorResponse {
  return Object.assign(new Error(message), { code });
}

export function toGrpcError(error: unknown): grpc.ServerErrorResponse {
  if (error instanceof InvalidArgumentError) {
    return grpcError(grpc.status.INVALID_ARGUMENT, error.message);
  }
  if (error instanceof NotFoundError) {
    return grpcError(grpc.status.NOT_FOUND, error.message);
  }
  if (error instanceof AlreadyExistsError) {
    return grpcError(grpc.status.ALREADY_EXISTS, error.message);
  }
  if (error instanceof FailedPreconditionError) {
    return grpcError(grpc.status.FAILED_PRECONDITION, error.message);
  }
  if (error instanceof CoordinationError) {
    return grpcError(grpc.status.FAILED_PRECONDITION, error.message);
  }
  if (error instanceof RemoteServiceError) {
    const knownStatusCodes = Object.values(grpc.status).filter(
      (value): value is number => typeof value === "number",
    );
    const code =
      error.grpcCode !== grpc.status.OK &&
      knownStatusCodes.includes(error.grpcCode)
        ? (error.grpcCode as grpc.status)
        : grpc.status.UNAVAILABLE;
    return grpcError(
      code,
      `${error.service}.${error.operation} : service distant indisponible`,
    );
  }
  if (error instanceof RemoteProtocolError) {
    console.error("Réponse gRPC distante invalide :", error);
    return grpcError(grpc.status.INTERNAL, "Réponse distante invalide");
  }
  console.error("Erreur Dispatch inattendue :", error);
  return grpcError(grpc.status.INTERNAL, "Erreur interne");
}
