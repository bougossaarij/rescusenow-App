import * as grpc from "@grpc/grpc-js";
import {
  type Ambulance,
  type AmbulanceList,
  call,
  check,
  client,
  expectError,
  summary,
} from "./helpers";

let createdId: string | undefined;

async function main(): Promise<void> {
  const plate = `crt-${Date.now()}`;

  const created = await call<Ambulance>("CreateAmbulance", {
    name: "  Ambulance   Test ",
    plateNumber: plate,
    crewName: "Équipe A",
  });
  createdId = created.id;
  check("Create : statut initial OFFLINE", created.status === "AMBULANCE_STATUS_OFFLINE");
  check("Create : immatriculation en majuscules", created.plateNumber === plate.toUpperCase());
  check("Create : nom nettoyé", created.name === "Ambulance Test");
  check("Create : nom de l'équipe conservé", created.crewName === "Équipe A");
  check("Create : position absente", created.location === null);
  check("Create : date de création présente", created.createdAt !== null);

  const found = await call<Ambulance>("GetAmbulanceById", { id: created.id });
  check("GetAmbulanceById : trouvée", found.id === created.id);

  const all = await call<AmbulanceList>("ListAmbulances", {});
  check("ListAmbulances : contient l'ambulance", all.ambulances.some((a) => a.id === created.id));

  const offline = await call<AmbulanceList>("ListAmbulances", { status: "AMBULANCE_STATUS_OFFLINE" });
  check("ListAmbulances (OFFLINE) : la contient", offline.ambulances.some((a) => a.id === created.id));

  const availableFilter = await call<AmbulanceList>("ListAmbulances", { status: "AMBULANCE_STATUS_AVAILABLE" });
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
  .finally(async () => {
    if (createdId) {
      await call("DeleteAmbulance", { id: createdId }).catch(() => undefined);
    }
    summary();
    client.close();
  });
