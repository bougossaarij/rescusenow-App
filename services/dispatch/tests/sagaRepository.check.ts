import { randomUUID } from "node:crypto";
import { pool } from "../src/db/pool";
import { FailedPreconditionError } from "../src/domain/error";
import { AssignmentRepository } from "../src/repositories/assignmentRepository";

const repository = new AssignmentRepository();
const assignmentIds: string[] = [];

async function main(): Promise<void> {
  try {
    await verifyReconciliationFlow();
    await verifySuccessfulFinalization();
    console.log("Saga repository check réussi");
  } finally {
    if (assignmentIds.length > 0) {
      await pool.query(
        "DELETE FROM dispatch.assignments WHERE id = ANY($1::uuid[])",
        [assignmentIds],
      );
    }
    await pool.end();
  }
}

async function verifyReconciliationFlow(): Promise<void> {
  const assignment = await repository.create({
    emergencyId: randomUUID(),
    ambulanceId: randomUUID(),
  });
  assignmentIds.push(assignment.id);

  const { saga } = await repository.beginSaga(
    assignment.id,
    "RESPOND_ACCEPT",
    { accepted: true },
  );
  await expectFailedPrecondition(
    repository.finishSaga(saga.id, {
      status: "ACCEPTED",
      respondedAt: new Date(),
    }),
  );
  const notPrematurelyAccepted = await repository.findById(assignment.id);
  assert(
    notPrematurelyAccepted?.status === "PENDING",
    "un saga incomplet ne peut pas déclarer l'affectation acceptée",
  );

  const verification = await repository.startSagaStep(saga.id, {
    sequenceNo: 1,
    stepName: "verify-ambulance-available",
    stepType: "VERIFY",
    service: "AMBULANCE",
    requestData: { expectedStatus: "AVAILABLE" },
  });
  await repository.completeSagaStep(verification.id, {
    observedStatus: "AVAILABLE",
  });

  const ambulanceUpdate = await repository.startSagaStep(saga.id, {
    sequenceNo: 2,
    stepName: "set-ambulance-busy",
    stepType: "FORWARD",
    service: "AMBULANCE",
    requestData: { expectedStatus: "AVAILABLE", targetStatus: "BUSY" },
  });
  await repository.completeSagaStep(ambulanceUpdate.id, {
    observedStatus: "BUSY",
  });

  const emergencyUpdate = await repository.startSagaStep(saga.id, {
    sequenceNo: 3,
    stepName: "set-emergency-assigned",
    stepType: "FORWARD",
    service: "EMERGENCY",
    requestData: { expectedStatus: "REPORTED", targetStatus: "ASSIGNED" },
  });
  await repository.failSagaStep(
    emergencyUpdate.id,
    "UNAVAILABLE",
    "appel Emergency indisponible",
  );

  const compensation = await repository.startSagaStep(saga.id, {
    sequenceNo: 4,
    stepName: "restore-ambulance-available",
    stepType: "COMPENSATION",
    service: "AMBULANCE",
    requestData: { expectedStatus: "BUSY", targetStatus: "AVAILABLE" },
  });
  await repository.failSagaStep(
    compensation.id,
    "UNAVAILABLE",
    "compensation Ambulance indisponible",
  );
  await repository.markSagaReconciliationRequired(
    saga.id,
    "la compensation Ambulance a échoué",
  );
  await repository.markSagaReconciliationRequired(
    saga.id,
    "la compensation Ambulance a échoué",
  );

  const blockedAssignment = await repository.findById(assignment.id);
  assert(
    blockedAssignment?.coordinationState === "RECONCILIATION_REQUIRED" &&
      blockedAssignment.status === "PENDING",
    "une acceptation incomplète reste PENDING et requiert une réconciliation",
  );
  await expectFailedPrecondition(
    repository.beginSaga(assignment.id, "RESPOND_ACCEPT"),
  );

  const recorded = await repository.getSagaWithSteps(saga.id);
  assert(
    recorded.steps.length === 4 &&
      recorded.steps[3].state === "FAILED" &&
      recorded.saga.state === "RECONCILIATION_REQUIRED",
    "les étapes échouées sont conservées dans le journal",
  );
  assert(
    (await repository.listUnresolvedSagas()).some(
      (unresolved) => unresolved.id === saga.id,
    ),
    "les opérations non résolues sont détectables après redémarrage",
  );

  const resumed = await repository.resumeSaga(saga.id);
  assert(
    resumed.saga.state === "IN_PROGRESS",
    "un saga peut reprendre après réconciliation",
  );
  const retriedCompensation = await repository.startSagaStep(saga.id, {
    sequenceNo: 4,
    stepName: "restore-ambulance-available",
    stepType: "COMPENSATION",
    service: "AMBULANCE",
    attemptNumber: 2,
    requestData: { expectedStatus: "BUSY", targetStatus: "AVAILABLE" },
  });
  await repository.completeSagaStep(retriedCompensation.id, {
    observedStatus: "AVAILABLE",
  });
  await repository.failSaga(saga.id, "acceptation abandonnée après compensation");

  const restored = await repository.findById(assignment.id);
  assert(
    restored?.coordinationState === "CONSISTENT" &&
      restored.status === "PENDING",
    "une compensation terminée restaure l'état local sans accepter l'affectation",
  );
}

async function verifySuccessfulFinalization(): Promise<void> {
  const assignment = await repository.create({
    emergencyId: randomUUID(),
    ambulanceId: randomUUID(),
  });
  assignmentIds.push(assignment.id);
  const { saga } = await repository.beginSaga(
    assignment.id,
    "RESPOND_ACCEPT",
    { accepted: true },
  );

  for (const [sequenceNo, stepName, stepType, service] of [
    [1, "verify-ambulance-available", "VERIFY", "AMBULANCE"],
    [2, "verify-emergency-reported", "VERIFY", "EMERGENCY"],
    [3, "set-ambulance-busy", "FORWARD", "AMBULANCE"],
    [4, "set-emergency-assigned", "FORWARD", "EMERGENCY"],
  ] as const) {
    const step = await repository.startSagaStep(saga.id, {
      sequenceNo,
      stepName,
      stepType,
      service,
      requestData: { stepName },
    });
    await repository.completeSagaStep(step.id, { confirmed: true });
  }

  const accepted = await repository.finishSaga(
    saga.id,
    { status: "ACCEPTED", respondedAt: new Date() },
  );
  assert(
    accepted.status === "ACCEPTED" &&
      accepted.coordinationState === "CONSISTENT" &&
      accepted.respondedAt instanceof Date,
    "l'affectation n'est acceptée qu'à la finalisation réussie du saga",
  );
  const persistedSaga = await repository.getSagaWithSteps(saga.id);
  assert(
    persistedSaga.saga.state === "COMPLETED" &&
      persistedSaga.steps.every((step) => step.state === "SUCCEEDED"),
    "la finalisation conserve les étapes réussies",
  );
}

function assert(condition: boolean, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

async function expectFailedPrecondition(
  operation: Promise<unknown>,
): Promise<void> {
  try {
    await operation;
  } catch (error) {
    if (error instanceof FailedPreconditionError) {
      return;
    }
    throw error;
  }
  throw new Error("Une opération en réconciliation aurait dû être bloquée");
}

main().catch((error: unknown) => {
  console.error("Échec du saga repository check :", error);
  process.exitCode = 1;
});
