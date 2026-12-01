import * as grpc from "@grpc/grpc-js";
import { config } from "../src/config/env";
import { ambulanceProto } from "../src/grpc/loadProto";

const client = new ambulanceProto.AmbulanceService(
  `localhost:${config.grpcPort}`,
  grpc.credentials.createInsecure(),
);

type Ambulance = {
  id: string;
  name: string;
  plateNumber: string;
  crewName: string;
  status: string;
  location?: { latitude: number; longitude: number };
  createdAt: { seconds: string; nanos: number } | null;
};
type AmbulanceResponse = { ambulance: Ambulance };
type AmbulanceList = { ambulances: Ambulance[] };

function call<T>(method: string, request: object): Promise<T> {
  return new Promise((resolve, reject) => {
    client[method](request, (error: grpc.ServiceError | null, response: T) =>
      error ? reject(error) : resolve(response),
    );
  });
}

function check(label: string, ok: boolean): void {
  console.log(`${ok ? "OK   " : "ÉCHEC"} ${label}`);
  if (!ok) process.exitCode = 1;
}

async function expectError(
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

async function main(): Promise<void> {
  const plate = `test-${Date.now()}`;

  const { ambulance: created } = await call<AmbulanceResponse>("CreateAmbulance", {
    name: "  Ambulance   Test ",
    plateNumber: plate,
    crewName: "Équipe A",
  });
  check("Create : statut initial OFFLINE", created.status === "AMBULANCE_STATUS_OFFLINE");
  check("Create : immatriculation en majuscules", created.plateNumber === plate.toUpperCase());
  check("Create : nom nettoyé", created.name === "Ambulance Test");
  check("Create : nom de l'équipe conservé", created.crewName === "Équipe A");
  check("Create : position absente", created.location == null);
  check("Create : date de création présente", created.createdAt !== null);

  const { ambulance: found } = await call<AmbulanceResponse>("GetAmbulanceById", {
    id: created.id,
  });
  check("GetAmbulanceById : trouvée", found.id === created.id);

  const all = await call<AmbulanceList>("ListAmbulances", {});
  check("ListAmbulances : contient l'ambulance", all.ambulances.some((a) => a.id === created.id));

  const offline = await call<AmbulanceList>("ListAmbulances", {
    statusFilter: "AMBULANCE_STATUS_OFFLINE",
  });
  check("ListAmbulances (OFFLINE) : contient l'ambulance", offline.ambulances.some((a) => a.id === created.id));

  const availableFilter = await call<AmbulanceList>("ListAmbulances", {
    statusFilter: "AMBULANCE_STATUS_AVAILABLE",
  });
  check("ListAmbulances (AVAILABLE) : ne la contient pas", !availableFilter.ambulances.some((a) => a.id === created.id));

  const available = await call<AmbulanceList>("GetAvailableAmbulances", {});
  check("GetAvailableAmbulances : ne la contient pas", !available.ambulances.some((a) => a.id === created.id));

  await expectError("GetAmbulanceById : identifiant invalide", grpc.status.INVALID_ARGUMENT, "GetAmbulanceById", { id: "abc" });
  await expectError("GetAmbulanceById : ambulance inconnue", grpc.status.NOT_FOUND, "GetAmbulanceById", { id: "11111111-1111-4111-8111-111111111111" });
  await expectError("Create : immatriculation en double", grpc.status.ALREADY_EXISTS, "CreateAmbulance", { name: "Autre", plateNumber: plate });
  await expectError("Create : nom vide", grpc.status.INVALID_ARGUMENT, "CreateAmbulance", { name: "  ", plateNumber: `${plate}-2` });
  await expectError("Create : latitude invalide", grpc.status.INVALID_ARGUMENT, "CreateAmbulance", { name: "A", plateNumber: `${plate}-3`, location: { latitude: 120, longitude: 10 } });
}

main()
  .catch((error: Error) => {
    console.error("Erreur :", error.message);
    process.exitCode = 1;
  })
  .finally(() => client.close());
