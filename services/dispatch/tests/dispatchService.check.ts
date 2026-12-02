import { randomUUID } from "node:crypto";
import { pool } from "../src/db/pool";
import {
  AlreadyExistsError,
  CoordinationError,
  FailedPreconditionError,
} from "../src/domain/error";
import {
  RemoteServiceError,
} from "../src/grpc/clients/errors";
import type {
  AmbulanceGateway,
  EmergencyGateway,
  RemoteAmbulance,
  RemoteAmbulanceStatus,
  RemoteAmbulanceSummary,
  RemoteEmergency,
  RemoteEmergencyStatus,
} from "../src/grpc/clients/types";
import { AssignmentRepository } from "../src/repositories/assignmentRepository";
import { DispatchService } from "../src/services/dispatchService";

const repository = new AssignmentRepository();
const assignmentIds: string[] = [];

class FakeAmbulance implements AmbulanceGateway {
  status: RemoteAmbulanceStatus = "AVAILABLE";
  readonly updates: RemoteAmbulanceStatus[] = [];
  throwAfterBusy = false;
  throwOnAvailable = false;

  constructor(
    readonly id: string,
    readonly calls: string[],
  ) {}

  async getAmbulance(id: string): Promise<RemoteAmbulance> {
    this.calls.push("get-ambulance");
    if (id !== this.id) {
      throw new Error("unexpected ambulance id");
    }
    return {
      id: this.id,
      status: this.status,
      plateNumber: "TEST-001",
      crewName: "Test crew",
    };
  }

  async getAvailableAmbulances(): Promise<RemoteAmbulance[]> {
    const ambulance = await this.getAmbulance(this.id);
    return ambulance.status === "AVAILABLE" ? [ambulance] : [];
  }

  async updateStatus(
    id: string,
    status: RemoteAmbulanceStatus,
  ): Promise<RemoteAmbulance> {
    this.calls.push(`update-ambulance-${status}`);
    this.updates.push(status);
    if (id !== this.id) {
      throw new Error("unexpected ambulance id");
    }
    if (status === "BUSY" && this.status !== "AVAILABLE") {
      throw new RemoteServiceError(
        "AMBULANCE",
        "UpdateAmbulanceStatus",
        9,
        "ambulance is not available",
      );
    }
    if (status === "AVAILABLE" && this.throwOnAvailable) {
      throw new RemoteServiceError(
        "AMBULANCE",
        "UpdateAmbulanceStatus",
        14,
        "ambulance service unavailable",
      );
    }
    this.status = status;
    if (status === "BUSY" && this.throwAfterBusy) {
      throw new RemoteServiceError(
        "AMBULANCE",
        "UpdateAmbulanceStatus",
        14,
        "response lost after status update",
      );
    }
    return {
      id: this.id,
      status: this.status,
      plateNumber: "TEST-001",
      crewName: "Test crew",
    };
  }

  close(): void {}
}

class FakeEmergency implements EmergencyGateway {
  status: RemoteEmergencyStatus = "REPORTED";
  assignedAmbulance: RemoteAmbulanceSummary | null = null;
  throwBeforeStatusUpdate = false;
  throwAfterStatusUpdate = false;

  constructor(
    readonly id: string,
    readonly calls: string[],
  ) {}

  async getEmergency(id: string): Promise<RemoteEmergency> {
    this.calls.push("get-emergency");
    if (id !== this.id) {
      throw new Error("unexpected emergency id");
    }
    return {
      id: this.id,
      status: this.status,
      assignedAmbulance: this.assignedAmbulance,
    };
  }

  async updateStatus(
    id: string,
    status: RemoteEmergencyStatus,
    ambulance?: RemoteAmbulanceSummary,
  ): Promise<RemoteEmergency> {
    this.calls.push(`update-emergency-${status}`);
    if (id !== this.id) {
      throw new Error("unexpected emergency id");
    }
    if (this.throwBeforeStatusUpdate) {
      throw new RemoteServiceError(
        "EMERGENCY",
        "UpdateEmergencyStatus",
        14,
        "emergency service unavailable",
      );
    }
    this.status = status;
    if (status === "ASSIGNED") {
      this.assignedAmbulance = ambulance ?? null;
    }
    if (this.throwAfterStatusUpdate) {
      throw new RemoteServiceError(
        "EMERGENCY",
        "UpdateEmergencyStatus",
        14,
        "response lost after status update",
      );
    }
    return {
      id: this.id,
      status: this.status,
      assignedAmbulance: this.assignedAmbulance,
    };
  }

  close(): void {}
}

class FakeAmbulanceDirectory implements AmbulanceGateway {
  readonly updates: Array<{ id: string; status: RemoteAmbulanceStatus }> = [];

  constructor(
    private readonly ambulances: Map<string, RemoteAmbulance>,
    private readonly calls: string[],
  ) {}

  async getAmbulance(id: string): Promise<RemoteAmbulance> {
    this.calls.push(`get-ambulance-${id}`);
    const ambulance = this.ambulances.get(id);
    if (!ambulance) {
      throw new RemoteServiceError(
        "AMBULANCE",
        "GetAmbulanceById",
        5,
        "ambulance not found",
      );
    }
    return { ...ambulance };
  }

  async getAvailableAmbulances(): Promise<RemoteAmbulance[]> {
    this.calls.push("get-available-ambulances");
    return [...this.ambulances.values()]
      .filter((ambulance) => ambulance.status === "AVAILABLE")
      .map((ambulance) => ({ ...ambulance }));
  }

  async updateStatus(
    id: string,
    status: RemoteAmbulanceStatus,
  ): Promise<RemoteAmbulance> {
    const ambulance = this.ambulances.get(id);
    if (!ambulance) {
      throw new RemoteServiceError(
        "AMBULANCE",
        "UpdateAmbulanceStatus",
        5,
        "ambulance not found",
      );
    }
    this.calls.push(`update-ambulance-${status}`);
    this.updates.push({ id, status });
    ambulance.status = status;
    return { ...ambulance };
  }

  close(): void {}
}

async function main(): Promise<void> {
  try {
    await verifyAssignmentCreationAndFilters();
    await verifyAssignmentStreaming();
    await verifyPendingAmbulanceChange();
    await verifyPendingCancellation();
    await verifyAcceptance();
    await verifyInterventionTransitions();
    await verifyResolutionCompensation();
    await verifyCompensationAfterEmergencyFailure();
    await verifyFailedCompensationBlocksAssignment();
    await verifyAmbiguousAmbulanceUpdateIsNotCompensated();
    await verifyEmergencyResponseLossCanBeConfirmed();
    await verifyRejectionLeavesRemoteStatusesUnchanged();
    console.log("Dispatch service check réussi");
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

async function verifyAssignmentCreationAndFilters(): Promise<void> {
  const calls: string[] = [];
  const ambulance = new FakeAmbulance(randomUUID(), calls);
  const emergency = new FakeEmergency(randomUUID(), calls);
  const service = new DispatchService(repository, ambulance, emergency);
  const created = await service.assignAmbulance(emergency.id, ambulance.id);
  assignmentIds.push(created.id);
  const byId = await service.getAssignmentById(created.id);
  const filtered = await service.listAssignments({
    ambulanceId: ambulance.id,
    emergencyId: "",
    statusFilter: "ASSIGNMENT_STATUS_PENDING",
  });

  assert(
    created.status === "PENDING" &&
      created.respondedAt === null &&
      byId.id === created.id &&
      filtered.some((assignment) => assignment.id === created.id),
    "une offre est créée en PENDING et peut être lue/filtrée",
  );

  const duplicateEmergency = new FakeEmergency(randomUUID(), calls);
  const duplicateService = new DispatchService(
    repository,
    ambulance,
    duplicateEmergency,
  );
  const conflict = await captureFailure(
    duplicateService.assignAmbulance(duplicateEmergency.id, ambulance.id),
  );
  assert(
    conflict instanceof AlreadyExistsError,
    "une ambulance déjà réservée par Dispatch est exclue malgré AVAILABLE distant",
  );
}

async function verifyAssignmentStreaming(): Promise<void> {
  const ambulanceId = randomUUID();
  let resolveEvent!: (event: {
    targetAmbulanceId: string;
    eventType: string;
    assignment: { id: string; ambulanceId: string; status: string };
  }) => void;
  let rejectEvent!: (error: Error) => void;
  const eventPromise = new Promise<{
    targetAmbulanceId: string;
    eventType: string;
    assignment: { id: string; ambulanceId: string; status: string };
  }>((resolve, reject) => {
    resolveEvent = resolve;
    rejectEvent = reject;
  });
  const unsubscribe = await repository.subscribeToAssignments(
    ambulanceId,
    resolveEvent,
    rejectEvent,
  );
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    const unrelated = await repository.create({
      emergencyId: randomUUID(),
      ambulanceId: randomUUID(),
    });
    assignmentIds.push(unrelated.id);
    const assignment = await repository.create({
      emergencyId: randomUUID(),
      ambulanceId,
    });
    assignmentIds.push(assignment.id);
    const event = await Promise.race([
      eventPromise,
      new Promise<never>((_, reject) => {
        timeout = setTimeout(
          () => reject(new Error("Délai dépassé pour le flux d'affectation")),
          3000,
        );
      }),
    ]);
    assert(
      event.targetAmbulanceId === ambulanceId &&
        event.eventType === "CREATED" &&
        event.assignment.id === assignment.id &&
        event.assignment.ambulanceId === ambulanceId &&
        event.assignment.status === "PENDING",
      "le flux PostgreSQL transmet l'offre à l'ambulance destinataire",
    );
  } finally {
    if (timeout) {
      clearTimeout(timeout);
    }
    await unsubscribe();
  }
}

async function verifyPendingAmbulanceChange(): Promise<void> {
  const calls: string[] = [];
  const oldAmbulanceId = randomUUID();
  const newAmbulanceId = randomUUID();
  const emergency = new FakeEmergency(randomUUID(), calls);
  const oldAmbulance: RemoteAmbulance = {
    id: oldAmbulanceId,
    status: "AVAILABLE",
    plateNumber: "OLD-001",
    crewName: "Old crew",
  };
  const newAmbulance: RemoteAmbulance = {
    id: newAmbulanceId,
    status: "AVAILABLE",
    plateNumber: "NEW-001",
    crewName: "New crew",
  };
  const directory = new FakeAmbulanceDirectory(
    new Map([
      [oldAmbulanceId, oldAmbulance],
      [newAmbulanceId, newAmbulance],
    ]),
    calls,
  );
  const assignment = await repository.create({
    emergencyId: emergency.id,
    ambulanceId: oldAmbulanceId,
  });
  assignmentIds.push(assignment.id);
  await new Promise((resolve) => setTimeout(resolve, 10));

  const service = new DispatchService(repository, directory, emergency);
  const changed = await service.changeAssignmentAmbulance(
    assignment.id,
    newAmbulanceId,
  );
  assert(
    changed.ambulanceId === newAmbulanceId &&
      changed.status === "PENDING" &&
      changed.assignedAt.getTime() > assignment.assignedAt.getTime() &&
      changed.respondedAt === null &&
      directory.updates.length === 0,
    "le changement renvoie une nouvelle offre sans modifier les statuts distants",
  );
}

async function verifyPendingCancellation(): Promise<void> {
  const scenario = await createScenario();
  const cancelled = await scenario.service.cancelAssignment(
    scenario.assignmentId,
    "Offre annulée",
  );
  assert(
    cancelled.status === "CANCELLED" &&
      cancelled.cancellationReason === "Offre annulée" &&
      scenario.ambulance.updates.length === 0 &&
      scenario.ambulance.status === "AVAILABLE" &&
      scenario.emergency.status === "REPORTED",
    "l'annulation PENDING est persistée sans réécrire les services distants",
  );
}

async function createScenario(): Promise<{
  assignmentId: string;
  ambulance: FakeAmbulance;
  emergency: FakeEmergency;
  calls: string[];
  service: DispatchService;
}> {
  const emergencyId = randomUUID();
  const ambulanceId = randomUUID();
  const assignment = await repository.create({ emergencyId, ambulanceId });
  assignmentIds.push(assignment.id);
  const calls: string[] = [];
  const ambulance = new FakeAmbulance(ambulanceId, calls);
  const emergency = new FakeEmergency(emergencyId, calls);
  return {
    assignmentId: assignment.id,
    ambulance,
    emergency,
    calls,
    service: new DispatchService(repository, ambulance, emergency),
  };
}

async function verifyAcceptance(): Promise<void> {
  const scenario = await createScenario();
  const result = await scenario.service.respondToAssignment(
    scenario.assignmentId,
    true,
  );
  const saga = await getLatestSaga(scenario.assignmentId);
  assert(
    result.status === "ACCEPTED" &&
      result.respondedAt instanceof Date &&
      result.coordinationState === "CONSISTENT",
    "l'acceptation est renvoyée après les confirmations distantes",
  );
  assert(
    scenario.ambulance.status === "BUSY" &&
      scenario.emergency.status === "ASSIGNED" &&
      scenario.emergency.assignedAmbulance?.ambulanceId ===
        scenario.ambulance.id,
    "les deux services distants ont les états et le lien attendus",
  );
  assert(
    saga.saga.state === "COMPLETED" &&
      saga.steps.every((step) => step.state === "SUCCEEDED"),
    "le saga d'acceptation est entièrement journalisé",
  );
  const cancellation = await captureFailure(
    scenario.service.cancelAssignment(scenario.assignmentId, "trop tard"),
  );
  assert(
    cancellation instanceof FailedPreconditionError,
    "une affectation acceptée ne peut pas être annulée",
  );
}

async function verifyInterventionTransitions(): Promise<void> {
  const scenario = await createScenario();
  await scenario.service.respondToAssignment(scenario.assignmentId, true);

  const onTheWay = await scenario.service.updateInterventionStatus(
    scenario.assignmentId,
    "EMERGENCY_STATUS_ON_THE_WAY",
  );
  assert(
    onTheWay.status === "ACCEPTED" &&
      scenario.emergency.status === "ON_THE_WAY" &&
      scenario.ambulance.status === "BUSY",
    "le départ met l'urgence EN_ROUTE sans terminer l'affectation",
  );

  const completed = await scenario.service.updateInterventionStatus(
    scenario.assignmentId,
    "RESOLVED",
  );
  const saga = await getLatestSaga(scenario.assignmentId);
  assert(
    completed.status === "COMPLETED" &&
      scenario.emergency.status === "RESOLVED" &&
      scenario.ambulance.status === "AVAILABLE",
    "la résolution termine l'affectation et libère l'ambulance",
  );
  assert(
    saga.saga.state === "COMPLETED" &&
      saga.steps.every((step) => step.state === "SUCCEEDED"),
    "les étapes de résolution sont journalisées",
  );
}

async function verifyResolutionCompensation(): Promise<void> {
  const scenario = await createScenario();
  await scenario.service.respondToAssignment(scenario.assignmentId, true);
  await scenario.service.updateInterventionStatus(
    scenario.assignmentId,
    "ON_THE_WAY",
  );
  scenario.emergency.throwBeforeStatusUpdate = true;

  const failure = await captureFailure(
    scenario.service.updateInterventionStatus(
      scenario.assignmentId,
      "RESOLVED",
    ),
  );
  const assignment = await repository.findById(scenario.assignmentId);
  const saga = await getLatestSaga(scenario.assignmentId);
  assert(
    failure instanceof RemoteServiceError &&
      assignment?.status === "ACCEPTED" &&
      assignment.coordinationState === "CONSISTENT" &&
      scenario.emergency.status === "ON_THE_WAY" &&
      scenario.ambulance.status === "BUSY",
    "l'échec Emergency restaure BUSY avant de conserver l'affectation active",
  );
  assert(
    saga.saga.state === "FAILED" &&
      saga.steps.some(
        (step) =>
          step.stepName === "restore-ambulance-busy" &&
          step.state === "SUCCEEDED",
      ),
    "la compensation BUSY est idempotente et enregistrée",
  );
}

async function verifyCompensationAfterEmergencyFailure(): Promise<void> {
  const scenario = await createScenario();
  scenario.emergency.throwBeforeStatusUpdate = true;
  const failure = await captureFailure(
    scenario.service.respondToAssignment(scenario.assignmentId, true),
  );
  const assignment = await repository.findById(scenario.assignmentId);
  const saga = await getLatestSaga(scenario.assignmentId);

  assert(
    failure instanceof RemoteServiceError,
    "l'erreur distante d'origine est retournée après compensation réussie",
  );
  assert(
    assignment?.status === "PENDING" &&
      assignment.coordinationState === "CONSISTENT" &&
      scenario.ambulance.status === "AVAILABLE" &&
      scenario.emergency.status === "REPORTED",
    "l'état PENDING est conservé après une compensation réussie",
  );
  assert(
    scenario.calls.indexOf("update-ambulance-AVAILABLE") >
      scenario.calls.indexOf("update-emergency-ASSIGNED") &&
      saga.saga.state === "FAILED",
    "la compensation s'exécute après l'échec Emergency et le saga est tracé",
  );
}

async function verifyFailedCompensationBlocksAssignment(): Promise<void> {
  const scenario = await createScenario();
  scenario.emergency.throwBeforeStatusUpdate = true;
  scenario.ambulance.throwOnAvailable = true;
  const failure = await captureFailure(
    scenario.service.respondToAssignment(scenario.assignmentId, true),
  );
  const assignment = await repository.findById(scenario.assignmentId);
  const saga = await getLatestSaga(scenario.assignmentId);

  assert(
    failure instanceof CoordinationError,
    "une compensation échouée est signalée explicitement",
  );
  assert(
    assignment?.status === "PENDING" &&
      assignment.coordinationState === "RECONCILIATION_REQUIRED" &&
      scenario.ambulance.status === "BUSY" &&
      scenario.emergency.status === "REPORTED",
    "l'affectation n'est pas déclarée acceptée quand la compensation échoue",
  );
  assert(
    saga.saga.state === "RECONCILIATION_REQUIRED" &&
      saga.saga.lastError !== null,
    "l'incohérence et son erreur sont persistées",
  );
}

async function verifyAmbiguousAmbulanceUpdateIsNotCompensated(): Promise<void> {
  const scenario = await createScenario();
  scenario.ambulance.throwAfterBusy = true;
  const failure = await captureFailure(
    scenario.service.respondToAssignment(scenario.assignmentId, true),
  );
  const assignment = await repository.findById(scenario.assignmentId);

  assert(
    failure instanceof CoordinationError &&
      assignment?.coordinationState === "RECONCILIATION_REQUIRED" &&
      scenario.ambulance.status === "BUSY",
    "un résultat distant ambigu bloque l'affectation sans compensation spéculative",
  );
  assert(
    !scenario.ambulance.updates.includes("AVAILABLE") &&
      !scenario.calls.includes("update-emergency-ASSIGNED"),
    "aucune opération non confirmée n'est compensée",
  );
}

async function verifyEmergencyResponseLossCanBeConfirmed(): Promise<void> {
  const scenario = await createScenario();
  scenario.emergency.throwAfterStatusUpdate = true;
  const result = await scenario.service.respondToAssignment(
    scenario.assignmentId,
    true,
  );
  const saga = await getLatestSaga(scenario.assignmentId);

  assert(
    result.status === "ACCEPTED" &&
      result.coordinationState === "CONSISTENT" &&
      scenario.ambulance.status === "BUSY" &&
      scenario.emergency.assignedAmbulance?.ambulanceId ===
        scenario.ambulance.id,
    "une lecture distante confirme l'effet malgré la perte de réponse",
  );
  assert(
    saga.steps.some(
      (step) =>
        step.stepName === "set-emergency-assigned" &&
        step.state === "SUCCEEDED" &&
        step.resultData?.confirmedByRead === true,
    ),
    "la confirmation après perte de réponse est enregistrée",
  );
}

async function verifyRejectionLeavesRemoteStatusesUnchanged(): Promise<void> {
  const scenario = await createScenario();
  const result = await scenario.service.respondToAssignment(
    scenario.assignmentId,
    false,
    "Refus de l'équipage",
  );
  const saga = await getLatestSaga(scenario.assignmentId);

  assert(
    result.status === "REJECTED" &&
      result.respondedAt instanceof Date &&
      result.rejectionReason === "Refus de l'équipage",
    "le refus enregistre le statut, l'heure et la raison",
  );
  assert(
    scenario.ambulance.updates.length === 0 &&
      scenario.emergency.status === "REPORTED" &&
      scenario.ambulance.status === "AVAILABLE" &&
      saga.saga.state === "COMPLETED",
    "le refus d'une offre PENDING ne réécrit pas les statuts distants",
  );
}

async function getLatestSaga(assignmentId: string) {
  const sagas = await repository.listUnresolvedSagas();
  const unresolved = sagas.find((saga) => saga.assignmentId === assignmentId);
  if (unresolved) {
    return repository.getSagaWithSteps(unresolved.id);
  }
  const assignment = await repository.findById(assignmentId);
  assert(assignment !== null, "affectation attendue");
  const history = await pool.query<{ id: string }>(
    `SELECT id FROM dispatch.assignment_sagas
     WHERE assignment_id = $1
     ORDER BY started_at DESC
     LIMIT 1`,
    [assignmentId],
  );
  assert(history.rows[0] !== undefined, "saga attendu");
  return repository.getSagaWithSteps(history.rows[0].id);
}

async function captureFailure(operation: Promise<unknown>): Promise<unknown> {
  try {
    await operation;
  } catch (error) {
    return error;
  }
  throw new Error("L'opération aurait dû échouer");
}

function assert(condition: boolean, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

main().catch((error: unknown) => {
  console.error("Échec du Dispatch service check :", error);
  process.exitCode = 1;
});
