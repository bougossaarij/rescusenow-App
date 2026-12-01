import * as grpc from "@grpc/grpc-js";
import {
  AlreadyExistsError,
  FailedPreconditionError,
  InvalidArgumentError,
  NotFoundError,
} from "../domain/error";

function grpcError(code: grpc.status, message: string): grpc.ServerErrorResponse {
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
  // Erreur inattendue : détail dans la console, message générique pour le client.
  console.error("Erreur inattendue :", error);
  return grpcError(grpc.status.INTERNAL, "Erreur interne");
}
