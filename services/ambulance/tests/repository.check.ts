import { pool } from "../src/db/pool";
import { AlreadyExistsError } from "../src/domain/error";
import { ambulanceRepository as repo } from "../src/repositories/ambulanceRepository";

function check(label: string, condition: boolean): void {
  console.log(`${condition ? "OK   " : "ÉCHEC"} ${label}`);
  if (!condition) process.exitCode = 1;
}

async function main(): Promise<void> {
  const plate = `TEST-${Date.now()}`;

  const created = await repo.create({
    name: "Test",
    plateNumber: plate,
    crewName: "Équipe A",
    location: null,
  });
  check("create : statut initial OFFLINE", created.status === "OFFLINE");
  check("create : position absente", created.location === null);

  let duplicateRefused = false;
  try {
    await repo.create({ name: "Autre", plateNumber: plate, crewName: "", location: null });
  } catch (error) {
    duplicateRefused = error instanceof AlreadyExistsError;
  }
  check("create : immatriculation en double refusée", duplicateRefused);

  const found = await repo.findById(created.id);
  check("findById : ambulance trouvée", found?.plateNumber === plate);
  const unknown = await repo.findById("00000000-0000-0000-0000-000000000000");
  check("findById : inconnue renvoie null", unknown === null);

  const updated = await repo.update(created.id, {
    name: "Test 2",
    plateNumber: plate,
    crewName: "Équipe B",
  });
  check("update : champs modifiés", updated?.name === "Test 2" && updated?.crewName === "Équipe B");

  const refused = await repo.updateStatus(created.id, "BUSY", ["AVAILABLE"]);
  check("updateStatus : OFFLINE vers BUSY refusé", refused === null);

  const available = await repo.updateStatus(created.id, "AVAILABLE", ["OFFLINE", "BUSY"]);
  check("updateStatus : OFFLINE vers AVAILABLE accepté", available?.status === "AVAILABLE");

  const availableList = await repo.list("AVAILABLE");
  check("list : filtre AVAILABLE", availableList.some((a) => a.id === created.id));

  const located = await repo.updateLocation(created.id, { latitude: 36.8, longitude: 10.18 });
  check(
    "updateLocation : position enregistrée",
    located?.location?.latitude === 36.8 && located?.locationUpdatedAt !== null,
  );

  check("delete : ambulance supprimée", (await repo.delete(created.id)) === true);
  check("delete : déjà supprimée renvoie false", (await repo.delete(created.id)) === false);
}

main()
  .catch((error: Error) => {
    console.error("Erreur :", error.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
