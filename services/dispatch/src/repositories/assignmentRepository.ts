import type { Pool, PoolClient, QueryResultRow } from "pg";
import { pool } from "../db/pool";
import {
  ASSIGNMENT_EVENT_CHANNEL,
  ASSIGNMENT_EVENT_TYPES,
  ASSIGNMENT_STATUSES,
  type Assignment,
  type AssignmentEventNotification,
  type AssignmentStreamNotification,
  type AssignmentListFilters,
  type AssignmentSaga,
  type AssignmentSagaOperation,
  type AssignmentSagaState,
  type AssignmentSagaStep,
  type AssignmentSagaStepState,
  type AssignmentSagaStepType,
  type AssignmentSagaWithSteps,
  type AssignmentStatus,
  type NewAssignmentSagaStep,
  type NewAssignment,
  type SagaService,
  assertAssignmentTransition,
} from "../domain/assignment";
import {
  AlreadyExistsError,
  FailedPreconditionError,
  NotFoundError,
} from "../domain/error";

interface AssignmentRow extends QueryResultRow {
  id: string;
  emergency_id: string;
  ambulance_id: string;
  status: AssignmentStatus;
  assigned_at: Date | string;
  responded_at: Date | string | null;
  rejection_reason: string | null;
  cancellation_reason: string | null;
  coordination_state: Assignment["coordinationState"];
  coordination_error: string | null;
  created_at: Date | string;
  updated_at: Date | string;
}

const COLUMNS = `
  id, emergency_id, ambulance_id, status, assigned_at, responded_at,
  rejection_reason, cancellation_reason, coordination_state,
  coordination_error, created_at, updated_at
`;

const REQUIRED_ACCEPTANCE_STEPS = [
  {
    stepName: "verify-ambulance-available",
    stepType: "VERIFY",
    service: "AMBULANCE",
  },
  {
    stepName: "verify-emergency-reported",
    stepType: "VERIFY",
    service: "EMERGENCY",
  },
  {
    stepName: "set-ambulance-busy",
    stepType: "FORWARD",
    service: "AMBULANCE",
  },
  {
    stepName: "set-emergency-assigned",
    stepType: "FORWARD",
    service: "EMERGENCY",
  },
] as const;

interface AssignmentSagaRow extends QueryResultRow {
  id: string;
  assignment_id: string;
  operation: AssignmentSagaOperation;
  state: AssignmentSagaState;
  request_data: Record<string, unknown>;
  last_error: string | null;
  started_at: Date | string;
  completed_at: Date | string | null;
  updated_at: Date | string;
}

interface AssignmentSagaStepRow extends QueryResultRow {
  id: string;
  saga_id: string;
  sequence_no: number;
  step_name: string;
  step_type: AssignmentSagaStepType;
  service: SagaService;
  attempt_number: number;
  state: AssignmentSagaStepState;
  request_data: Record<string, unknown>;
  result_data: Record<string, unknown> | null;
  error_code: string | null;
  error_message: string | null;
  started_at: Date | string;
  completed_at: Date | string | null;
  updated_at: Date | string;
}

export type AssignmentChanges = Partial<
  Pick<
    Assignment,
    | "ambulanceId"
    | "status"
    | "assignedAt"
    | "respondedAt"
    | "rejectionReason"
    | "cancellationReason"
  >
>;

export interface AssignmentUnitOfWork {
  readonly assignment: Assignment;
  update(changes: AssignmentChanges): Promise<Assignment>;
  notify(event: AssignmentEventNotification): Promise<void>;
}

export interface BegunAssignmentSaga {
  assignment: Assignment;
  saga: AssignmentSaga;
}

function toDate(value: Date | string): Date {
  return value instanceof Date ? value : new Date(value);
}

function toAssignment(row: AssignmentRow): Assignment {
  return {
    id: row.id,
    emergencyId: row.emergency_id,
    ambulanceId: row.ambulance_id,
    status: row.status,
    assignedAt: toDate(row.assigned_at),
    respondedAt: row.responded_at ? toDate(row.responded_at) : null,
    rejectionReason: row.rejection_reason,
    cancellationReason: row.cancellation_reason,
    coordinationState: row.coordination_state,
    coordinationError: row.coordination_error,
    createdAt: toDate(row.created_at),
    updatedAt: toDate(row.updated_at),
  };
}

function toSaga(row: AssignmentSagaRow): AssignmentSaga {
  return {
    id: row.id,
    assignmentId: row.assignment_id,
    operation: row.operation,
    state: row.state,
    requestData: row.request_data,
    lastError: row.last_error,
    startedAt: toDate(row.started_at),
    completedAt: row.completed_at ? toDate(row.completed_at) : null,
    updatedAt: toDate(row.updated_at),
  };
}

function toSagaStep(row: AssignmentSagaStepRow): AssignmentSagaStep {
  return {
    id: row.id,
    sagaId: row.saga_id,
    sequenceNo: row.sequence_no,
    stepName: row.step_name,
    stepType: row.step_type,
    service: row.service,
    attemptNumber: row.attempt_number,
    state: row.state,
    requestData: row.request_data,
    resultData: row.result_data,
    errorCode: row.error_code,
    errorMessage: row.error_message,
    startedAt: toDate(row.started_at),
    completedAt: row.completed_at ? toDate(row.completed_at) : null,
    updatedAt: toDate(row.updated_at),
  };
}

function isUniqueViolation(
  error: unknown,
): error is { code: string } {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23505"
  );
}

function mapRepositoryError(error: unknown): never {
  if (isUniqueViolation(error)) {
    throw new AlreadyExistsError(
      "Une affectation active existe déjà pour cette urgence ou cette ambulance",
    );
  }
  throw error;
}

async function notify(
  client: PoolClient,
  event: AssignmentEventNotification,
): Promise<void> {
  await client.query("SELECT pg_notify($1, $2)", [
    ASSIGNMENT_EVENT_CHANNEL,
    JSON.stringify({
      targetAmbulanceId: event.targetAmbulanceId,
      eventType: event.eventType,
      assignment: {
        id: event.assignment.id,
        emergencyId: event.assignment.emergencyId,
        ambulanceId: event.assignment.ambulanceId,
        status: event.assignment.status,
        assignedAt: event.assignment.assignedAt.toISOString(),
        respondedAt: event.assignment.respondedAt?.toISOString() ?? null,
      },
    }),
  ]);
}

function parseAssignmentNotification(
  payload: string | undefined,
): AssignmentStreamNotification {
  if (!payload) {
    throw new Error("Notification d'affectation vide");
  }
  const value: unknown = JSON.parse(payload);
  if (!isRecord(value)) {
    throw new Error("Notification d'affectation invalide");
  }
  const notification = value;
  const assignment = notification.assignment;
  if (
    typeof notification.targetAmbulanceId !== "string" ||
    !isOneOf(notification.eventType, ASSIGNMENT_EVENT_TYPES) ||
    !isRecord(assignment)
  ) {
    throw new Error("Notification d'affectation invalide");
  }
  const snapshot = assignment;
  const assignedAt =
    typeof snapshot.assignedAt === "string"
      ? new Date(snapshot.assignedAt)
      : new Date(Number.NaN);
  const respondedAt =
    snapshot.respondedAt === null
      ? null
      : typeof snapshot.respondedAt === "string"
        ? new Date(snapshot.respondedAt)
        : new Date(Number.NaN);
  if (
    typeof snapshot.id !== "string" ||
    typeof snapshot.emergencyId !== "string" ||
    typeof snapshot.ambulanceId !== "string" ||
    snapshot.ambulanceId !== notification.targetAmbulanceId ||
    !isOneOf(snapshot.status, ASSIGNMENT_STATUSES) ||
    !Number.isFinite(assignedAt.getTime()) ||
    (respondedAt !== null && !Number.isFinite(respondedAt.getTime()))
  ) {
    throw new Error("Notification d'affectation invalide");
  }
  return {
    targetAmbulanceId: notification.targetAmbulanceId,
    eventType: notification.eventType,
    assignment: {
      id: snapshot.id,
      emergencyId: snapshot.emergencyId,
      ambulanceId: snapshot.ambulanceId,
      status: snapshot.status,
      assignedAt,
      respondedAt,
    },
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isOneOf<const Values extends readonly string[]>(
  value: unknown,
  values: Values,
): value is Values[number] {
  return typeof value === "string" && values.some((candidate) => candidate === value);
}

export class AssignmentRepository {
  constructor(private readonly database: Pool = pool) {}

  async subscribeToAssignments(
    ambulanceId: string,
    onEvent: (event: AssignmentStreamNotification) => void,
    onError: (error: Error) => void,
  ): Promise<() => Promise<void>> {
    const client = await this.database.connect();
    let clientError: Error | null = null;
    let released = false;
    const onNotification = (message: {
      channel?: string;
      payload?: string;
    }) => {
      if (message.channel !== ASSIGNMENT_EVENT_CHANNEL) {
        return;
      }
      try {
        const event = parseAssignmentNotification(message.payload);
        if (event.targetAmbulanceId === ambulanceId) {
          onEvent(event);
        }
      } catch (error) {
        onError(
          error instanceof Error
            ? error
            : new Error("Impossible de lire la notification d'affectation"),
        );
      }
    };
    const onClientError = (error: Error) => {
      clientError = error;
      onError(error);
    };

    client.on("notification", onNotification);
    client.on("error", onClientError);
    try {
      await client.query(`LISTEN ${ASSIGNMENT_EVENT_CHANNEL}`);
    } catch (error) {
      client.removeListener("notification", onNotification);
      client.removeListener("error", onClientError);
      client.release(error instanceof Error ? error : true);
      throw error;
    }

    return async () => {
      if (released) {
        return;
      }
      released = true;
      client.removeListener("notification", onNotification);
      client.removeListener("error", onClientError);
      let releaseError: Error | null = clientError;
      try {
        if (!releaseError) {
          await client.query(`UNLISTEN ${ASSIGNMENT_EVENT_CHANNEL}`);
        }
      } catch (error) {
        releaseError =
          error instanceof Error
            ? error
            : new Error("Impossible d'arrêter l'écoute PostgreSQL");
        throw error;
      } finally {
        client.release(releaseError ?? undefined);
      }
    };
  }

  async create(input: NewAssignment): Promise<Assignment> {
    try {
      return await this.inTransaction(async (client) => {
        const result = await client.query<AssignmentRow>(
          `INSERT INTO dispatch.assignments (emergency_id, ambulance_id)
           VALUES ($1, $2)
           RETURNING ${COLUMNS}`,
          [input.emergencyId, input.ambulanceId],
        );
        const assignment = toAssignment(result.rows[0]);
        await notify(client, {
          targetAmbulanceId: assignment.ambulanceId,
          eventType: "CREATED",
          assignment,
        });
        return assignment;
      });
    } catch (error) {
      mapRepositoryError(error);
    }
  }

  async findById(id: string): Promise<Assignment | null> {
    const result = await this.database.query<AssignmentRow>(
      `SELECT ${COLUMNS} FROM dispatch.assignments WHERE id = $1`,
      [id],
    );
    return result.rows[0] ? toAssignment(result.rows[0]) : null;
  }

  async list(filters: AssignmentListFilters = {}): Promise<Assignment[]> {
    const clauses: string[] = [];
    const values: string[] = [];

    if (filters.ambulanceId) {
      values.push(filters.ambulanceId);
      clauses.push(`ambulance_id = $${values.length}`);
    }
    if (filters.emergencyId) {
      values.push(filters.emergencyId);
      clauses.push(`emergency_id = $${values.length}`);
    }
    if (filters.status) {
      values.push(filters.status);
      clauses.push(`status = $${values.length}`);
    }

    const where = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
    const result = await this.database.query<AssignmentRow>(
      `SELECT ${COLUMNS} FROM dispatch.assignments
       ${where}
       ORDER BY assigned_at DESC, id`,
      values,
    );
    return result.rows.map(toAssignment);
  }

  async beginSaga(
    assignmentId: string,
    operation: AssignmentSagaOperation,
    requestData: Record<string, unknown> = {},
  ): Promise<BegunAssignmentSaga> {
    try {
      return await this.inTransaction(async (client) => {
        const found = await client.query<AssignmentRow>(
          `SELECT ${COLUMNS} FROM dispatch.assignments
           WHERE id = $1
           FOR UPDATE`,
          [assignmentId],
        );
        if (!found.rows[0]) {
          throw new NotFoundError(`Affectation ${assignmentId} introuvable`);
        }
        const current = toAssignment(found.rows[0]);
        if (current.coordinationState !== "CONSISTENT") {
          throw new FailedPreconditionError(
            "Une réconciliation de cette affectation est nécessaire avant toute nouvelle opération",
          );
        }

        const updated = await client.query<AssignmentRow>(
          `UPDATE dispatch.assignments
           SET coordination_state = 'IN_PROGRESS',
               coordination_error = NULL,
               updated_at = now()
           WHERE id = $1 AND coordination_state = 'CONSISTENT'
           RETURNING ${COLUMNS}`,
          [assignmentId],
        );
        if (!updated.rows[0]) {
          throw new FailedPreconditionError(
            "L'affectation est déjà en cours de coordination",
          );
        }

        const createdSaga = await client.query<AssignmentSagaRow>(
          `INSERT INTO dispatch.assignment_sagas
             (assignment_id, operation, request_data)
           VALUES ($1, $2, $3::jsonb)
           RETURNING id, assignment_id, operation, state, request_data,
                     last_error, started_at, completed_at, updated_at`,
          [assignmentId, operation, JSON.stringify(requestData)],
        );
        return {
          assignment: toAssignment(updated.rows[0]),
          saga: toSaga(createdSaga.rows[0]),
        };
      });
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new FailedPreconditionError(
          "Une opération de coordination est déjà active pour cette affectation",
        );
      }
      throw error;
    }
  }

  async startSagaStep(
    sagaId: string,
    step: NewAssignmentSagaStep,
  ): Promise<AssignmentSagaStep> {
    return this.inTransaction(async (client) => {
      const saga = await client.query<{ state: AssignmentSagaState }>(
        `SELECT state FROM dispatch.assignment_sagas
         WHERE id = $1
         FOR UPDATE`,
        [sagaId],
      );
      if (!saga.rows[0]) {
        throw new NotFoundError(`Saga ${sagaId} introuvable`);
      }
      if (saga.rows[0].state !== "IN_PROGRESS") {
        throw new FailedPreconditionError(
          "Impossible d'ajouter une étape à un saga terminé",
        );
      }

      const result = await client.query<AssignmentSagaStepRow>(
        `INSERT INTO dispatch.assignment_saga_steps
           (saga_id, sequence_no, step_name, step_type, service,
            attempt_number, request_data)
         VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb)
         RETURNING id, saga_id, sequence_no, step_name, step_type, service,
                   attempt_number, state, request_data, result_data,
                   error_code, error_message, started_at, completed_at, updated_at`,
        [
          sagaId,
          step.sequenceNo,
          step.stepName,
          step.stepType,
          step.service,
          step.attemptNumber ?? 1,
          JSON.stringify(step.requestData ?? {}),
        ],
      );
      return toSagaStep(result.rows[0]);
    });
  }

  async completeSagaStep(
    stepId: string,
    resultData: Record<string, unknown> = {},
  ): Promise<AssignmentSagaStep> {
    const result = await this.database.query<AssignmentSagaStepRow>(
      `UPDATE dispatch.assignment_saga_steps
       SET state = 'SUCCEEDED',
           result_data = $2::jsonb,
           completed_at = now(),
           updated_at = now()
       WHERE id = $1
         AND state = 'IN_PROGRESS'
         AND EXISTS (
           SELECT 1
           FROM dispatch.assignment_sagas
           WHERE id = assignment_saga_steps.saga_id
             AND state = 'IN_PROGRESS'
         )
       RETURNING id, saga_id, sequence_no, step_name, step_type, service,
                 attempt_number, state, request_data, result_data,
                 error_code, error_message, started_at, completed_at, updated_at`,
      [stepId, JSON.stringify(resultData)],
    );
    if (result.rows[0]) {
      return toSagaStep(result.rows[0]);
    }

    const current = await this.findSagaStep(stepId);
    if (current?.state === "SUCCEEDED") {
      return current;
    }
    if (!current) {
      throw new FailedPreconditionError(
        `Étape de saga ${stepId} introuvable`,
      );
    }
    throw new FailedPreconditionError(
      `Étape de saga ${stepId} introuvable ou déjà terminée`,
    );
  }

  async failSagaStep(
    stepId: string,
    errorCode: string,
    errorMessage: string,
  ): Promise<AssignmentSagaStep> {
    const result = await this.database.query<AssignmentSagaStepRow>(
      `UPDATE dispatch.assignment_saga_steps
       SET state = 'FAILED',
           error_code = $2,
           error_message = $3,
           completed_at = now(),
           updated_at = now()
       WHERE id = $1
         AND state = 'IN_PROGRESS'
         AND EXISTS (
           SELECT 1
           FROM dispatch.assignment_sagas
           WHERE id = assignment_saga_steps.saga_id
             AND state = 'IN_PROGRESS'
         )
       RETURNING id, saga_id, sequence_no, step_name, step_type, service,
                 attempt_number, state, request_data, result_data,
                 error_code, error_message, started_at, completed_at, updated_at`,
      [stepId, errorCode.slice(0, 100), errorMessage.slice(0, 2000)],
    );
    if (result.rows[0]) {
      return toSagaStep(result.rows[0]);
    }

    const current = await this.findSagaStep(stepId);
    if (current?.state === "FAILED") {
      return current;
    }
    if (!current) {
      throw new FailedPreconditionError(
        `Étape de saga ${stepId} introuvable`,
      );
    }
    throw new FailedPreconditionError(
      `Étape de saga ${stepId} introuvable ou déjà terminée`,
    );
  }

  async getSagaWithSteps(sagaId: string): Promise<AssignmentSagaWithSteps> {
    const sagaResult = await this.database.query<AssignmentSagaRow>(
      `SELECT id, assignment_id, operation, state, request_data, last_error,
              started_at, completed_at, updated_at
       FROM dispatch.assignment_sagas
       WHERE id = $1`,
      [sagaId],
    );
    if (!sagaResult.rows[0]) {
      throw new NotFoundError(`Saga ${sagaId} introuvable`);
    }
    const stepsResult = await this.database.query<AssignmentSagaStepRow>(
      `SELECT id, saga_id, sequence_no, step_name, step_type, service,
              attempt_number, state, request_data, result_data,
              error_code, error_message, started_at, completed_at, updated_at
       FROM dispatch.assignment_saga_steps
       WHERE saga_id = $1
       ORDER BY sequence_no, attempt_number, started_at`,
      [sagaId],
    );
    return {
      saga: toSaga(sagaResult.rows[0]),
      steps: stepsResult.rows.map(toSagaStep),
    };
  }

  async listUnresolvedSagas(): Promise<AssignmentSaga[]> {
    const result = await this.database.query<AssignmentSagaRow>(
      `SELECT id, assignment_id, operation, state, request_data, last_error,
              started_at, completed_at, updated_at
       FROM dispatch.assignment_sagas
       WHERE state IN ('IN_PROGRESS', 'RECONCILIATION_REQUIRED')
       ORDER BY started_at`,
    );
    return result.rows.map(toSaga);
  }

  async resumeSaga(sagaId: string): Promise<AssignmentSagaWithSteps> {
    await this.inTransaction(async (client) => {
      const sagaResult = await client.query<AssignmentSagaRow>(
        `SELECT id, assignment_id, operation, state, request_data, last_error,
                started_at, completed_at, updated_at
         FROM dispatch.assignment_sagas
         WHERE id = $1
         FOR UPDATE`,
        [sagaId],
      );
      const saga = sagaResult.rows[0];
      if (!saga) {
        throw new NotFoundError(`Saga ${sagaId} introuvable`);
      }
      if (saga.state !== "RECONCILIATION_REQUIRED") {
        throw new FailedPreconditionError(
          "Seul un saga en attente de réconciliation peut être repris",
        );
      }

      const assignmentResult = await client.query<AssignmentRow>(
        `SELECT ${COLUMNS} FROM dispatch.assignments
         WHERE id = $1
         FOR UPDATE`,
        [saga.assignment_id],
      );
      if (
        !assignmentResult.rows[0] ||
        assignmentResult.rows[0].coordination_state !==
          "RECONCILIATION_REQUIRED"
      ) {
        throw new FailedPreconditionError(
          "L'affectation ne correspond plus à l'état de réconciliation du saga",
        );
      }

      await client.query(
        `UPDATE dispatch.assignments
         SET coordination_state = 'IN_PROGRESS', updated_at = now()
         WHERE id = $1`,
        [saga.assignment_id],
      );
      await client.query(
        `UPDATE dispatch.assignment_sagas
         SET state = 'IN_PROGRESS', completed_at = NULL, updated_at = now()
         WHERE id = $1`,
        [sagaId],
      );
    });
    return this.getSagaWithSteps(sagaId);
  }

  async finishSaga(
    sagaId: string,
    changes: AssignmentChanges,
    events: AssignmentEventNotification[] = [],
  ): Promise<Assignment> {
    try {
      return await this.inTransaction(async (client) => {
      const sagaResult = await client.query<AssignmentSagaRow>(
        `SELECT id, assignment_id, operation, state, request_data, last_error,
                started_at, completed_at, updated_at
         FROM dispatch.assignment_sagas
         WHERE id = $1
         FOR UPDATE`,
        [sagaId],
      );
      const sagaRow = sagaResult.rows[0];
      if (!sagaRow) {
        throw new NotFoundError(`Saga ${sagaId} introuvable`);
      }
      if (sagaRow.state !== "IN_PROGRESS") {
        throw new FailedPreconditionError(
          "Impossible de finaliser un saga qui n'est plus en cours",
        );
      }
      await this.assertSagaReadyToComplete(
        client,
        sagaId,
        sagaRow.operation,
        sagaRow.request_data,
      );

      const assignmentResult = await client.query<AssignmentRow>(
        `SELECT ${COLUMNS} FROM dispatch.assignments
         WHERE id = $1
         FOR UPDATE`,
        [sagaRow.assignment_id],
      );
      if (!assignmentResult.rows[0]) {
        throw new NotFoundError(
          `Affectation ${sagaRow.assignment_id} introuvable`,
        );
      }
      if (
        assignmentResult.rows[0].coordination_state !== "IN_PROGRESS"
      ) {
        throw new FailedPreconditionError(
          "L'état de coordination de l'affectation a changé",
        );
      }

      const currentAssignment = toAssignment(assignmentResult.rows[0]);
      if (changes.status && changes.status !== currentAssignment.status) {
        assertAssignmentTransition(currentAssignment.status, changes.status);
      }
      if (
        (changes.status === "ACCEPTED" &&
          sagaRow.operation !== "RESPOND_ACCEPT") ||
        (changes.status === "REJECTED" &&
          sagaRow.operation !== "RESPOND_REJECT")
      ) {
        throw new FailedPreconditionError(
          "Le statut final n'est pas compatible avec l'opération du saga",
        );
      }
      if (
        changes.status === "COMPLETED" &&
        (sagaRow.operation !== "UPDATE_INTERVENTION" ||
          sagaRow.request_data.newStatus !== "RESOLVED")
      ) {
        throw new FailedPreconditionError(
          "Une affectation ne peut être terminée qu'après la résolution de l'urgence",
        );
      }

      await this.updateLocked(client, sagaRow.assignment_id, changes);
      const consistent = await client.query<AssignmentRow>(
        `UPDATE dispatch.assignments
         SET coordination_state = 'CONSISTENT',
             coordination_error = NULL,
             updated_at = now()
         WHERE id = $1 AND coordination_state = 'IN_PROGRESS'
         RETURNING ${COLUMNS}`,
        [sagaRow.assignment_id],
      );
      if (!consistent.rows[0]) {
        throw new FailedPreconditionError(
          "Impossible de finaliser l'état de coordination",
        );
      }

      const completedSaga = await client.query<{ id: string }>(
        `UPDATE dispatch.assignment_sagas
         SET state = 'COMPLETED', completed_at = now(), updated_at = now()
         WHERE id = $1 AND state = 'IN_PROGRESS'`,
        [sagaId],
      );
      if ((completedSaga.rowCount ?? 0) !== 1) {
        throw new FailedPreconditionError(
          "Impossible de marquer le saga comme terminé",
        );
      }
      for (const event of events) {
        await notify(client, event);
      }
        return toAssignment(consistent.rows[0]);
      });
    } catch (error) {
      mapRepositoryError(error);
    }
  }

  async failSaga(sagaId: string, errorMessage: string): Promise<void> {
    await this.finishSagaState(
      sagaId,
      "FAILED",
      errorMessage,
      "CONSISTENT",
      null,
    );
  }

  async markSagaReconciliationRequired(
    sagaId: string,
    errorMessage: string,
  ): Promise<void> {
    await this.finishSagaState(
      sagaId,
      "RECONCILIATION_REQUIRED",
      errorMessage,
      "RECONCILIATION_REQUIRED",
      errorMessage,
    );
  }

  private async finishSagaState(
    sagaId: string,
    sagaState: "FAILED" | "RECONCILIATION_REQUIRED",
    errorMessage: string,
    coordinationState: "CONSISTENT" | "RECONCILIATION_REQUIRED",
    coordinationError: string | null,
  ): Promise<void> {
    const storedError = errorMessage.slice(0, 2000);
    await this.inTransaction(async (client) => {
      const sagaResult = await client.query<{
        assignment_id: string;
        state: AssignmentSagaState;
      }>(
        `SELECT assignment_id, state
         FROM dispatch.assignment_sagas
         WHERE id = $1
         FOR UPDATE`,
        [sagaId],
      );
      const saga = sagaResult.rows[0];
      if (!saga) {
        throw new NotFoundError(`Saga ${sagaId} introuvable`);
      }
      if (saga.state !== "IN_PROGRESS" && saga.state !== sagaState) {
        throw new FailedPreconditionError(
          "Le saga a déjà été finalisé avec un autre résultat",
        );
      }

      if (saga.state === sagaState) {
        const current = await client.query<{
          coordination_state: Assignment["coordinationState"];
        }>(
          `SELECT coordination_state
           FROM dispatch.assignments
           WHERE id = $1
           FOR UPDATE`,
          [saga.assignment_id],
        );
        if (current.rows[0]?.coordination_state === coordinationState) {
          return;
        }
      }

      const assignmentResult = await client.query<AssignmentRow>(
        `UPDATE dispatch.assignments
         SET coordination_state = $2,
             coordination_error = $3,
             updated_at = now()
         WHERE id = $1
           AND coordination_state IN (
             'IN_PROGRESS',
             'RECONCILIATION_REQUIRED'
           )
         RETURNING ${COLUMNS}`,
        [saga.assignment_id, coordinationState, coordinationError],
      );
      if (!assignmentResult.rows[0]) {
        throw new FailedPreconditionError(
          "L'état de coordination de l'affectation ne correspond plus au saga",
        );
      }

      await client.query(
        `UPDATE dispatch.assignment_sagas
         SET state = $2,
             last_error = $3,
             completed_at = now(),
             updated_at = now()
         WHERE id = $1`,
        [sagaId, sagaState, storedError],
      );
    });
  }

  private async assertSagaReadyToComplete(
    client: PoolClient,
    sagaId: string,
    operation: AssignmentSagaOperation,
    requestData: Record<string, unknown>,
  ): Promise<void> {
    const result = await client.query<{
      step_name: string;
      step_type: AssignmentSagaStepType;
      service: SagaService;
      state: AssignmentSagaStepState;
    }>(
      `SELECT step_name, step_type, service, state
       FROM (
         SELECT step_name, step_type, service, state,
                row_number() OVER (
                  PARTITION BY step_name, step_type
                  ORDER BY attempt_number DESC
                ) AS attempt_rank
         FROM dispatch.assignment_saga_steps
         WHERE saga_id = $1
       ) latest
       WHERE attempt_rank = 1`,
      [sagaId],
    );
    const latestSteps = new Map(
      result.rows.map((step) => [
        `${step.step_type}:${step.service}:${step.step_name}`,
        step.state,
      ]),
    );
    if (result.rows.some((step) => step.state !== "SUCCEEDED")) {
      throw new FailedPreconditionError(
        "Le saga contient des étapes non terminées ou échouées",
      );
    }

    let requiredSteps: ReadonlyArray<{
      stepName: string;
      stepType: AssignmentSagaStepType;
      service: SagaService;
    }> = [];
    if (operation === "RESPOND_ACCEPT") {
      requiredSteps = REQUIRED_ACCEPTANCE_STEPS;
    } else if (operation === "UPDATE_INTERVENTION") {
      if (requestData.newStatus === "ON_THE_WAY") {
        requiredSteps = [
          {
            stepName: "verify-ambulance-busy",
            stepType: "VERIFY",
            service: "AMBULANCE",
          },
          {
            stepName: "verify-emergency-assigned",
            stepType: "VERIFY",
            service: "EMERGENCY",
          },
          {
            stepName: "set-emergency-on-the-way",
            stepType: "FORWARD",
            service: "EMERGENCY",
          },
        ];
      } else if (requestData.newStatus === "RESOLVED") {
        requiredSteps = [
          {
            stepName: "verify-ambulance-busy",
            stepType: "VERIFY",
            service: "AMBULANCE",
          },
          {
            stepName: "verify-emergency-on-the-way",
            stepType: "VERIFY",
            service: "EMERGENCY",
          },
          {
            stepName: "set-ambulance-available",
            stepType: "FORWARD",
            service: "AMBULANCE",
          },
          {
            stepName: "set-emergency-resolved",
            stepType: "FORWARD",
            service: "EMERGENCY",
          },
        ];
      }
    }

    const missing = requiredSteps.some(
      (step) =>
        latestSteps.get(`${step.stepType}:${step.service}:${step.stepName}`) !==
        "SUCCEEDED",
    );
    if (missing && operation === "RESPOND_ACCEPT") {
      throw new FailedPreconditionError(
        "L'affectation ne peut être acceptée avant la réussite des vérifications et mises à jour Emergency/Ambulance",
      );
    }
    if (missing && operation === "UPDATE_INTERVENTION") {
      throw new FailedPreconditionError(
        "L'intervention ne peut pas être mise à jour avant la réussite de ses étapes distantes",
      );
    }
  }

  private async findSagaStep(
    stepId: string,
  ): Promise<AssignmentSagaStep | null> {
    const result = await this.database.query<AssignmentSagaStepRow>(
      `SELECT id, saga_id, sequence_no, step_name, step_type, service,
              attempt_number, state, request_data, result_data,
              error_code, error_message, started_at, completed_at, updated_at
       FROM dispatch.assignment_saga_steps
       WHERE id = $1`,
      [stepId],
    );
    return result.rows[0] ? toSagaStep(result.rows[0]) : null;
  }

  async withLocked<T>(
    id: string,
    action: (
      assignment: Assignment,
      transaction: AssignmentUnitOfWork,
    ) => Promise<T>,
  ): Promise<T> {
    try {
      return await this.inTransaction(async (client) => {
        const result = await client.query<AssignmentRow>(
          `SELECT ${COLUMNS} FROM dispatch.assignments
           WHERE id = $1
           FOR UPDATE`,
          [id],
        );
        if (!result.rows[0]) {
          throw new NotFoundError(`Affectation ${id} introuvable`);
        }

        let current = toAssignment(result.rows[0]);
        const transaction: AssignmentUnitOfWork = {
          get assignment() {
            return current;
          },
          update: async (changes) => {
            current = await this.updateLocked(client, current.id, changes);
            return current;
          },
          notify: (event) => notify(client, event),
        };
        return await action(current, transaction);
      });
    } catch (error) {
      mapRepositoryError(error);
    }
  }

  private async updateLocked(
    client: PoolClient,
    id: string,
    changes: AssignmentChanges,
  ): Promise<Assignment> {
    const values: unknown[] = [id];
    const setters: string[] = [];
    const add = (column: string, value: unknown) => {
      values.push(value);
      setters.push(`${column} = $${values.length}`);
    };

    if (changes.ambulanceId !== undefined) {
      add("ambulance_id", changes.ambulanceId);
    }
    if (changes.assignedAt !== undefined) {
      add("assigned_at", changes.assignedAt);
    }
    if (changes.status !== undefined) {
      add("status", changes.status);
    }
    if (changes.respondedAt !== undefined) {
      add("responded_at", changes.respondedAt);
    }
    if (changes.rejectionReason !== undefined) {
      add("rejection_reason", changes.rejectionReason);
    }
    if (changes.cancellationReason !== undefined) {
      add("cancellation_reason", changes.cancellationReason);
    }
    setters.push("updated_at = now()");

    const result = await client.query<AssignmentRow>(
      `UPDATE dispatch.assignments
       SET ${setters.join(", ")}
       WHERE id = $1
       RETURNING ${COLUMNS}`,
      values,
    );
    if (!result.rows[0]) {
      throw new NotFoundError(`Affectation ${id} introuvable`);
    }
    return toAssignment(result.rows[0]);
  }

  private async inTransaction<T>(
    action: (client: PoolClient) => Promise<T>,
  ): Promise<T> {
    const client = await this.database.connect();
    let transactionStarted = false;
    try {
      await client.query("BEGIN");
      transactionStarted = true;
      const result = await action(client);
      await client.query("COMMIT");
      transactionStarted = false;
      return result;
    } catch (error) {
      if (transactionStarted) {
        try {
          await client.query("ROLLBACK");
        } catch (rollbackError) {
          throw new AggregateError(
            [error, rollbackError],
            "La transaction et son rollback ont échoué",
          );
        }
      }
      throw error;
    } finally {
      client.release();
    }
  }
}

export const assignmentRepository = new AssignmentRepository();
