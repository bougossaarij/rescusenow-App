import { randomUUID } from "node:crypto";
import { pool } from "../src/db/pool";
import { AlreadyExistsError } from "../src/domain/error";
import { AssignmentRepository } from "../src/repositories/assignmentRepository";

const repository = new AssignmentRepository();
const emergencyId = randomUUID();
const secondEmergencyId = randomUUID();
const ambulanceId = randomUUID();
const secondAmbulanceId = randomUUID();
const raceAmbulanceId = randomUUID();
const createdIds: string[] = [];

async function main(): Promise<void> {
  try {
    const created = await repository.create({ emergencyId, ambulanceId });
    createdIds.push(created.id);
    assert(created.status === "PENDING", "une offre commence en PENDING");
    assert(created.respondedAt === null, "une offre sans réponse n'a pas de responded_at");
    assert(created.assignedAt instanceof Date, "assigned_at est défini à la création");

    await expectConflict(
      repository.create({ emergencyId: secondEmergencyId, ambulanceId }),
    );
    await expectConflict(
      repository.create({ emergencyId, ambulanceId: secondAmbulanceId }),
    );

    const concurrentCreates = await Promise.allSettled([
      repository.create({
        emergencyId: randomUUID(),
        ambulanceId: raceAmbulanceId,
      }),
      repository.create({
        emergencyId: randomUUID(),
        ambulanceId: raceAmbulanceId,
      }),
    ]);
    const successfulCreates = concurrentCreates.filter(
      (result) => result.status === "fulfilled",
    );
    createdIds.push(
      ...successfulCreates.map((result) => result.value.id),
    );
    const rejectedCreates = concurrentCreates.filter(
      (result) => result.status === "rejected",
    );
    assert(
      successfulCreates.length === 1 &&
        rejectedCreates.length === 1 &&
        rejectedCreates[0].reason instanceof AlreadyExistsError,
      "une seule création concurrente par ambulance doit réussir",
    );

    const rejected = await repository.withLocked(created.id, async (_, tx) => {
      const declined = await tx.update({
        status: "REJECTED",
        respondedAt: new Date(),
        rejectionReason: "test",
      });
      await tx.notify({
        targetAmbulanceId: declined.ambulanceId,
        eventType: "UPDATED",
        assignment: declined,
      });
      return declined;
    });
    assert(rejected.status === "REJECTED", "la mise à jour verrouillée est persistée");
    assert(rejected.respondedAt instanceof Date, "la réponse enregistre responded_at");

    const next = await repository.create({
      emergencyId: secondEmergencyId,
      ambulanceId,
    });
    createdIds.push(next.id);
    const accepted = await repository.withLocked(next.id, async (_, tx) => {
      const response = await tx.update({
        status: "ACCEPTED",
        respondedAt: new Date(),
      });
      await tx.notify({
        targetAmbulanceId: response.ambulanceId,
        eventType: "UPDATED",
        assignment: response,
      });
      return response;
    });
    assert(accepted.status === "ACCEPTED", "l'acceptation est persistée");
    assert(accepted.respondedAt instanceof Date, "l'acceptation enregistre responded_at");
    console.log("Repository check réussi");
  } finally {
    if (createdIds.length > 0) {
      await pool.query(
        "DELETE FROM dispatch.assignments WHERE id = ANY($1::uuid[])",
        [createdIds],
      );
    }
    await pool.end();
  }
}

function assert(condition: boolean, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

async function expectConflict(operation: Promise<unknown>): Promise<void> {
  try {
    await operation;
  } catch (error) {
    if (error instanceof AlreadyExistsError) {
      return;
    }
    throw error;
  }
  throw new Error("Une affectation active en double aurait dû être refusée");
}

main().catch((error: unknown) => {
  console.error("Échec du repository check :", error);
  process.exitCode = 1;
});
