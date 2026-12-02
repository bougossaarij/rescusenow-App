import * as path from "node:path";
import { readFileSync } from "node:fs";
import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";

const definition = protoLoader.loadSync(
  path.resolve(
    __dirname,
    "../../../proto/rescuenow/emergency/v1/emergency.proto"
  ),
  { longs: String, enums: String, defaults: true, oneofs: true }
);
const proto = grpc.loadPackageDefinition(definition) as any;
const EmergencyService = proto.rescuenow.emergency.v1.EmergencyService;

function loadTrustedServerCa(): Buffer {
  const caPath = process.env.EMERGENCY_TLS_CA_PATH;
  if (!caPath) {
    throw new Error("EMERGENCY_TLS_CA_PATH est requis pour les clients de test");
  }
  if (!path.isAbsolute(caPath)) {
    throw new Error("EMERGENCY_TLS_CA_PATH doit etre un chemin absolu");
  }
  return readFileSync(caPath);
}

export function createEmergencyClient(address: string): any {
  return new EmergencyService(
    address,
    grpc.credentials.createSsl(loadTrustedServerCa())
  );
}

export type TestRole = "CITIZEN" | "DISPATCH" | "AMBULANCE" | "ADMIN";

function metadataForRole(role: TestRole): grpc.Metadata {
  const token = process.env[`EMERGENCY_TEST_${role}_TOKEN`];
  if (!token) {
    throw new Error(`EMERGENCY_TEST_${role}_TOKEN est requis`);
  }
  const metadata = new grpc.Metadata();
  metadata.set("authorization", `Bearer ${token}`);
  return metadata;
}

const client = createEmergencyClient(
  process.env.EMERGENCY_SERVICE_ADDR ?? "localhost:50051"
);

export function callWithClient(
  serviceClient: any,
  method: string,
  request: object,
  role: TestRole = "CITIZEN"
): Promise<any> {
  return new Promise((resolve, reject) => {
    serviceClient[method](
      request,
      metadataForRole(role),
      (err: grpc.ServiceError | null, res: any) =>
        err ? reject(err) : resolve(res)
    );
  });
}

export function call(
  method: string,
  request: object,
  role: TestRole = "CITIZEN"
): Promise<any> {
  return callWithClient(client, method, request, role);
}

export function watchWithClient(
  serviceClient: any,
  emergencyId: string,
  role: TestRole = "CITIZEN"
): grpc.ClientReadableStream<any> {
  return serviceClient.watchEmergencies(
    { emergencyId },
    metadataForRole(role)
  );
}

export function check(name: string, condition: boolean) {
  console.log(`${name} : ${condition ? "OK" : "ECHEC"}`);
  if (!condition) {
    process.exitCode = 1;
  }
}

export async function expectCode(
  name: string,
  code: number,
  request: Promise<any>
) {
  try {
    await request;
    console.log(`${name} : ECHEC (aurait du etre refuse)`);
    process.exitCode = 1;
  } catch (err: any) {
    check(`${name} (code ${err.code})`, err.code === code);
  }
}

export const base = {
  citizenId: "citizen-test",
  type: "EMERGENCY_TYPE_FIRE",
  description: "Test statut",
  latitude: 36.8,
  longitude: 10.18,
};