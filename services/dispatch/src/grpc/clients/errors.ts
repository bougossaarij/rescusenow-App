import * as grpc from "@grpc/grpc-js";

export type RemoteServiceName = "AMBULANCE" | "EMERGENCY";

export class RemoteServiceError extends Error {
  constructor(
    readonly service: RemoteServiceName,
    readonly operation: string,
    readonly grpcCode: number,
    message: string,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class RemoteProtocolError extends Error {
  constructor(
    readonly service: RemoteServiceName,
    readonly operation: string,
    message: string,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export type UnaryCallback<Response> = (
  error: grpc.ServiceError | null,
  response?: Response,
) => void;

export function unaryCall<Response>(
  service: RemoteServiceName,
  operation: string,
  start: (callback: UnaryCallback<Response>) => grpc.ClientUnaryCall,
): Promise<Response> {
  return new Promise((resolve, reject) => {
    try {
      start((error, response) => {
        if (error) {
          reject(
            new RemoteServiceError(
              service,
              operation,
              error.code,
              error.details || error.message,
            ),
          );
          return;
        }
        if (response === undefined) {
          reject(
            new RemoteProtocolError(
              service,
              operation,
              "Le service distant n'a retourné aucune réponse",
            ),
          );
          return;
        }
        resolve(response);
      });
    } catch (error) {
      reject(error);
    }
  });
}

export function parseRemoteEnum<Value extends string>(
  service: RemoteServiceName,
  operation: string,
  value: string,
  prefix: string,
  validValues: readonly Value[],
): Value {
  const parsed = value.startsWith(prefix) ? value.slice(prefix.length) : value;
  if (!(validValues as readonly string[]).includes(parsed)) {
    throw new RemoteProtocolError(
      service,
      operation,
      `Valeur enum distante invalide : ${value}`,
    );
  }
  return parsed as Value;
}
