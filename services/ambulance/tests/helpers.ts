import * as grpc from "@grpc/grpc-js";
import { config } from "../src/config/env";
import { ambulanceProto } from "../src/grpc/loadProto";

export const client = new ambulanceProto.AmbulanceService(
  `localhost:${config.grpcPort}`,
  grpc.credentials.createInsecure(),
);

export type Ambulance = {
  id: string;
  name: string;
  plateNumber: string;
  crewName: string;
  status: string;
  location: { latitude: number; longitude: number } | null;
  locationUpdatedAt: { seconds: string; nanos: number } | null;
  createdAt: { seconds: string; nanos: number } | null;
};
export type AmbulanceList = { ambulances: Ambulance[] };

export function call<T>(method: string, request: object): Promise<T> {
  return new Promise((resolve, reject) => {
    client[method](request, (error: grpc.ServiceError | null, response: T) =>
      error ? reject(error) : resolve(response),
    );
  });
}

const stats = { passed: 0, failed: 0 };

export function check(label: string, ok: boolean): void {
  console.log(`${ok ? "OK   " : "ÉCHEC"} ${label}`);
  if (ok) {
    stats.passed += 1;
  } else {
    stats.failed += 1;
    process.exitCode = 1;
  }
}

export async function expectError(
  label: string,
  expectedCode: grpc.status,
  method: string,
  request: object,
): Promise<void> {
  try {
    await call(method, request);
    check(`${label} (aucune erreur reçue)`, false);
  } catch (error) {
    const code = (error as grpc.ServiceError).code;
    check(`${label} (code ${code})`, code === expectedCode);
  }
}

export function summary(): void {
  console.log(`\nBilan : ${stats.passed} réussis, ${stats.failed} échec(s)`);
}
