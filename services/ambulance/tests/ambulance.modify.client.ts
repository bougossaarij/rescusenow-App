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

const UNKNOWN_ID = "11111111-1111-4111-8111-111111111111";
const AVAILABLE = "AMBULANCE_STATUS_AVAILABLE";
const BUSY = "AMBULANCE_STATUS_BUSY";
const OFFLINE = "AMBULANCE_STATUS_OFFLINE";

const createdIds: string[] = [];
type AmbulanceResponse = { ambulance: Ambulance };

async function createAmbulance(plate: string): Promise<Ambulance> {
  const { ambulance } = await call<AmbulanceResponse>("CreateAmbulance", {
    name: "Ambulance Test",
    plateNumber: plate,
    crewName: "Équipe A",
  });
  createdIds.push(ambulance.id);
  return ambulance;
}

// Libère puis supprime les ambulances créées par ce test (erreurs ignorées).
async function cleanup(): Promise<void> {
  for (const id of createdIds) {
    try {
      await call("UpdateAmbulanceStatus", { id, newStatus: AVAILABLE });
    } catch {
      /* déjà supprimée */
    }
    try {
      await call("DeleteAmbulance", { id });
    } catch {
      /* déjà supprimée */
    }
  }
}

async function main(): Promise<void> {
  const stamp = Date.now();
  const a = await createAmbulance(`MOD-${stamp}-A`);
  const b = await createAmbulance(`MOD-${stamp}-B`);

  // ----- UpdateAmbulance -----
  const { ambulance: renamed } = await call<AmbulanceResponse>("UpdateAmbulance", {
    id: a.id,
    name: "  Ambulance   Renommée ",
    plateNumber: a.plateNumber,
    crewName: "Équipe B",
  });
  check("UpdateAmbulance : nom nettoyé et modifié", renamed.name === "Ambulance Renommée");
  check("UpdateAmbulance : équipe modifiée", renamed.crewName === "Équipe B");
  check("UpdateAmbulance : statut inchangé", renamed.status === OFFLINE);
  await expectError("UpdateAmbulance : immatriculation déjà utilisée", grpc.status.ALREADY_EXISTS, "UpdateAmbulance", { id: a.id, name: "X", plateNumber: b.plateNumber });
  await expectError("UpdateAmbulance : ambulance inconnue", grpc.status.NOT_FOUND, "UpdateAmbulance", { id: UNKNOWN_ID, name: "X", plateNumber: "ZZ-1" });
  await expectError("UpdateAmbulance : nom vide", grpc.status.INVALID_ARGUMENT, "UpdateAmbulance", { id: a.id, name: " ", plateNumber: a.plateNumber });

  // ----- UpdateAmbulanceStatus -----
  await expectError("Statut : OFFLINE vers BUSY refusé", grpc.status.FAILED_PRECONDITION, "UpdateAmbulanceStatus", { id: a.id, newStatus: BUSY });
  const { ambulance: nowAvailable } = await call<AmbulanceResponse>("UpdateAmbulanceStatus", { id: a.id, newStatus: AVAILABLE });
  check("Statut : OFFLINE vers AVAILABLE accepté", nowAvailable.status === AVAILABLE);
  const listBefore = await call<AmbulanceList>("GetAvailableAmbulances", {});
  check("GetAvailableAmbulances : contient l'ambulance", listBefore.ambulances.some((x) => x.id === a.id));
  const { ambulance: nowBusy } = await call<AmbulanceResponse>("UpdateAmbulanceStatus", { id: a.id, newStatus: BUSY });
  check("Statut : AVAILABLE vers BUSY accepté", nowBusy.status === BUSY);
  const listAfter = await call<AmbulanceList>("GetAvailableAmbulances", {});
  check("GetAvailableAmbulances : ne la contient plus", !listAfter.ambulances.some((x) => x.id === a.id));
  await expectError("Statut : BUSY vers BUSY refusé", grpc.status.FAILED_PRECONDITION, "UpdateAmbulanceStatus", { id: a.id, newStatus: BUSY });
  await expectError("Statut : BUSY vers OFFLINE refusé", grpc.status.FAILED_PRECONDITION, "UpdateAmbulanceStatus", { id: a.id, newStatus: OFFLINE });
  await expectError("Statut non renseigné", grpc.status.INVALID_ARGUMENT, "UpdateAmbulanceStatus", { id: a.id });
  await expectError("Statut : ambulance inconnue", grpc.status.NOT_FOUND, "UpdateAmbulanceStatus", { id: UNKNOWN_ID, newStatus: AVAILABLE });

  // ----- DeleteAmbulance (refus) -----
  await expectError("DeleteAmbulance : refusée si BUSY", grpc.status.FAILED_PRECONDITION, "DeleteAmbulance", { id: a.id });

  // ----- UpdateAmbulanceLocation -----
  const { ambulance: located } = await call<AmbulanceResponse>("UpdateAmbulanceLocation", {
    id: a.id,
    location: { latitude: 36.8065, longitude: 10.1815 },
  });
  check("Position : coordonnées enregistrées", located.location?.latitude === 36.8065 && located.location?.longitude === 10.1815);
  check("Position : date de mise à jour renseignée", located.locationUpdatedAt !== null);
  const { ambulance: reread } = await call<AmbulanceResponse>("GetAmbulanceById", { id: a.id });
  check("Position : conservée en base", reread.location?.latitude === 36.8065);
  await expectError("Position : latitude invalide", grpc.status.INVALID_ARGUMENT, "UpdateAmbulanceLocation", { id: a.id, location: { latitude: 95, longitude: 10 } });
  await expectError("Position : position absente", grpc.status.INVALID_ARGUMENT, "UpdateAmbulanceLocation", { id: a.id });
  await expectError("Position : ambulance inconnue", grpc.status.NOT_FOUND, "UpdateAmbulanceLocation", { id: UNKNOWN_ID, location: { latitude: 36, longitude: 10 } });

  // ----- Deux affectations simultanées de la même ambulance -----
  const c = await createAmbulance(`MOD-${stamp}-C`);
  await call("UpdateAmbulanceStatus", { id: c.id, newStatus: AVAILABLE });
  const results = await Promise.allSettled([
    call("UpdateAmbulanceStatus", { id: c.id, newStatus: BUSY }),
    call("UpdateAmbulanceStatus", { id: c.id, newStatus: BUSY }),
  ]);
  const succeeded = results.filter((r) => r.status === "fulfilled").length;
  const refused = results.filter(
    (r) => r.status === "rejected" && (r.reason as grpc.ServiceError).code === grpc.status.FAILED_PRECONDITION,
  ).length;
  check("Deux affectations simultanées : une seule réussit", succeeded === 1 && refused === 1);

  // ----- DeleteAmbulance (succès) -----
  await call("UpdateAmbulanceStatus", { id: a.id, newStatus: AVAILABLE });
  await call("DeleteAmbulance", { id: a.id });
  await expectError("DeleteAmbulance : l'ambulance n'existe plus", grpc.status.NOT_FOUND, "GetAmbulanceById", { id: a.id });
  await expectError("DeleteAmbulance : déjà supprimée", grpc.status.NOT_FOUND, "DeleteAmbulance", { id: a.id });
}

main()
  .catch((error: Error) => {
    console.error("Erreur :", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await cleanup();
    summary();
    client.close();
  });
