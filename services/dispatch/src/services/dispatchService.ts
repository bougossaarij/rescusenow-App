import { randomUUID } from "node:crypto";
import {
  type Assignment,
  type AssignmentEventNotification,
  type AssignmentStreamNotification,
} from "../domain/assignment";
import {
  AlreadyExistsError,
  CoordinationError,
  FailedPreconditionError,
  NotFoundError,
} from "../domain/error";
import type {
  AmbulanceGateway,
  EmergencyGateway,
  RemoteAmbulance,
  RemoteEmergency,
} from "../grpc/clients/types";
import {
  RemoteProtocolError,
  RemoteServiceError,
} from "../grpc/clients/errors";
import type { AssignmentRepository } from "../repositories/assignmentRepository";
import {
  optionalReason,
  parseInterventionStatus,
  requireUuid,
  validateAssignmentListFilters,
  validateNewAssignment,
} from "./validation";

type SagaStore = Pick<
  AssignmentRepository,
  | "beginSaga"
  | "completeSagaStep"
  | "create"
  | "failSaga"
  | "failSagaStep"
  | "findById"
  | "finishSaga"
  | "getSagaWithSteps"
  | "list"
  | "markSagaReconciliationRequired"
  | "startSagaStep"
  | "subscribeToAssignments"
>;

interface ErrorDetails {
  code: string;
  message: string;
}

function describeError(error: unknown): ErrorDetails {
  if (error instanceof RemoteServiceError) {
    return {
      code: `GRPC_${error.grpcCode}`,
      message: `${error.service}.${error.operation}: ${error.message}`,
    };
  }
  if (error instanceof RemoteProtocolError) {
    return {
      code: "REMOTE_PROTOCOL_ERROR",
      message: `${error.service}.${error.operation}: ${error.message}`,
    };
  }
  if (error instanceof Error) {
    return { code: error.name, message: error.message };
  }
  return { code: "UNKNOWN_ERROR", message: "Erreur non identifiable" };
}

function assignmentEvent(
  assignment: Assignment,
  eventType: AssignmentEventNotification["eventType"],
): AssignmentEventNotification {
  return {
    targetAmbulanceId: assignment.ambulanceId,
    eventType,
    assignment,
  };
}

function isActiveAssignment(assignment: Assignment): boolean {
  return assignment.status === "PENDING" || assignment.status === "ACCEPTED";
}

export class DispatchService {
  constructor(
    private readonly store: SagaStore,
    private readonly ambulance: AmbulanceGateway,
    private readonly emergency: EmergencyGateway,
  ) {}

  async assignAmbulance(
    emergencyId: string,
    ambulanceId: string,
  ): Promise<Assignment> {
    const input = validateNewAssignment({ emergencyId, ambulanceId });
    const [emergency, availableAmbulances] = await Promise.all([
      this.emergency.getEmergency(input.emergencyId),
      this.ambulance.getAvailableAmbulances(),
    ]);

    if (
      emergency.status !== "REPORTED" ||
      emergency.assignedAmbulance !== null
    ) {
      throw new FailedPreconditionError(
        "Seule une urgence REPORTED sans ambulance peut recevoir une affectation",
      );
    }

    let ambulance = availableAmbulances.find(
      (candidate) => candidate.id === input.ambulanceId,
    );
    if (!ambulance) {
      const current = await this.ambulance.getAmbulance(input.ambulanceId);
      if (current.status !== "AVAILABLE") {
        throw new FailedPreconditionError(
          `L'ambulance n'est pas disponible (statut ${current.status})`,
        );
      }
      throw new RemoteProtocolError(
        "AMBULANCE",
        "GetAvailableAmbulances",
        "Une ambulance AVAILABLE est absente de la liste des disponibles",
      );
    }

    const [ambulanceAssignments, emergencyAssignments] = await Promise.all([
      this.store.list({ ambulanceId: input.ambulanceId }),
      this.store.list({ emergencyId: input.emergencyId }),
    ]);
    if (ambulanceAssignments.some(isActiveAssignment)) {
      throw new AlreadyExistsError(
        "Cette ambulance possède déjà une affectation PENDING ou ACCEPTED",
      );
    }
    if (emergencyAssignments.some(isActiveAssignment)) {
      throw new AlreadyExistsError(
        "Cette urgence possède déjà une affectation PENDING ou ACCEPTED",
      );
    }

    return this.store.create({
      emergencyId: input.emergencyId,
      ambulanceId: ambulance.id,
    });
  }

  async getAssignmentById(assignmentId: string): Promise<Assignment> {
    const validId = requireUuid(assignmentId, "assignment_id");
    const assignment = await this.store.findById(validId);
    if (!assignment) {
      throw new NotFoundError(`Affectation ${validId} introuvable`);
    }
    return assignment;
  }

  async listAssignments(input: {
    ambulanceId: string;
    emergencyId: string;
    statusFilter: string;
  }): Promise<Assignment[]> {
    return this.store.list(validateAssignmentListFilters(input));
  }

  async subscribeToAssignments(
    ambulanceId: string,
    onEvent: (event: AssignmentStreamNotification) => void,
    onError: (error: Error) => void,
  ): Promise<() => Promise<void>> {
    return this.store.subscribeToAssignments(
      requireUuid(ambulanceId, "ambulance_id"),
      onEvent,
      onError,
    );
  }

  async changeAssignmentAmbulance(
    assignmentId: string,
    newAmbulanceId: string,
  ): Promise<Assignment> {
    const validAssignmentId = requireUuid(assignmentId, "assignment_id");
    const validAmbulanceId = requireUuid(
      newAmbulanceId,
      "new_ambulance_id",
    );
    const { assignment, saga } = await this.store.beginSaga(
      validAssignmentId,
      "CHANGE_AMBULANCE",
      { newAmbulanceId: validAmbulanceId },
    );
    if (assignment.status !== "PENDING") {
      const error = new FailedPreconditionError(
        "Seule une affectation PENDING peut changer d'ambulance",
      );
      await this.failConsistentSaga(saga.id, error);
      throw error;
    }

    if (assignment.ambulanceId === validAmbulanceId) {
      return this.store.finishSaga(saga.id, {});
    }

    try {
      const candidate = await this.recordAmbulanceRead(
        saga.id,
        { ...assignment, ambulanceId: validAmbulanceId },
        1,
        "verify-new-ambulance-available",
        "AVAILABLE",
      );
      await this.recordAmbulanceRead(
        saga.id,
        assignment,
        2,
        "verify-current-ambulance-available",
        "AVAILABLE",
      );
      await this.recordEmergencyRead(
        saga.id,
        assignment,
        3,
        "verify-emergency-reported",
        "REPORTED",
      );

      const existing = await this.store.list({
        ambulanceId: validAmbulanceId,
      });
      if (existing.some(isActiveAssignment)) {
        throw new AlreadyExistsError(
          "La nouvelle ambulance possède déjà une affectation PENDING ou ACCEPTED",
        );
      }

      const assignedAt = new Date();
      const updated = {
        ...assignment,
        ambulanceId: candidate.id,
        assignedAt,
        respondedAt: null,
      };
      return await this.store.finishSaga(
        saga.id,
        {
          ambulanceId: candidate.id,
          assignedAt,
          respondedAt: null,
        },
        [
          assignmentEvent(assignment, "CANCELLED"),
          assignmentEvent(updated, "CREATED"),
        ],
      );
    } catch (error) {
      const committed = await this.findChangedAssignment(
        assignment.id,
        saga.id,
        validAmbulanceId,
      );
      if (committed) {
        return committed;
      }
      await this.failConsistentSaga(saga.id, error);
      throw error;
    }
  }

  async cancelAssignment(
    assignmentId: string,
    reason: string,
  ): Promise<Assignment> {
    const validId = requireUuid(assignmentId, "assignment_id");
    const cancellationReason = optionalReason(reason, "reason");
    const { assignment, saga } = await this.store.beginSaga(
      validId,
      "CANCEL",
      { reason: cancellationReason },
    );
    if (assignment.status !== "PENDING") {
      const error = new FailedPreconditionError(
        "Seule une affectation PENDING peut être annulée",
      );
      await this.failConsistentSaga(saga.id, error);
      throw error;
    }

    try {
      await this.recordAmbulanceRead(
        saga.id,
        assignment,
        1,
        "verify-ambulance-available",
        "AVAILABLE",
      );
      await this.recordEmergencyRead(
        saga.id,
        assignment,
        2,
        "verify-emergency-reported",
        "REPORTED",
      );
      const updated = {
        ...assignment,
        status: "CANCELLED" as const,
        cancellationReason,
      };
      return await this.store.finishSaga(
        saga.id,
        {
          status: "CANCELLED",
          cancellationReason,
        },
        [assignmentEvent(updated, "CANCELLED")],
      );
    } catch (error) {
      const committed = await this.findFinalizedAssignment(
        assignment.id,
        saga.id,
        "CANCELLED",
      );
      if (committed) {
        return committed;
      }
      await this.failConsistentSaga(saga.id, error);
      throw error;
    }
  }

  async updateInterventionStatus(
    assignmentId: string,
    newStatus: string,
  ): Promise<Assignment> {
    const validId = requireUuid(assignmentId, "assignment_id");
    const status = parseInterventionStatus(newStatus);
    const { assignment, saga } = await this.store.beginSaga(
      validId,
      "UPDATE_INTERVENTION",
      { newStatus: status },
    );
    if (assignment.status !== "ACCEPTED") {
      const error = new FailedPreconditionError(
        "Seule une affectation ACCEPTED peut mettre à jour l'intervention",
      );
      await this.failConsistentSaga(saga.id, error);
      throw error;
    }

    return status === "ON_THE_WAY"
      ? this.startIntervention(assignment, saga.id)
      : this.resolveIntervention(assignment, saga.id);
  }

  private async startIntervention(
    assignment: Assignment,
    sagaId: string,
  ): Promise<Assignment> {
    try {
      await this.recordAmbulanceRead(
        sagaId,
        assignment,
        1,
        "verify-ambulance-busy",
        "BUSY",
      );
      await this.recordEmergencyRead(
        sagaId,
        assignment,
        2,
        "verify-emergency-assigned",
        "ASSIGNED",
        assignment.ambulanceId,
      );
    } catch (error) {
      await this.failConsistentSaga(sagaId, error);
      throw error;
    }

    return this.updateEmergencyStatus(
      assignment,
      sagaId,
      "ON_THE_WAY",
      "set-emergency-on-the-way",
      "ASSIGNED",
    );
  }

  private async resolveIntervention(
    assignment: Assignment,
    sagaId: string,
  ): Promise<Assignment> {
    try {
      await this.recordAmbulanceRead(
        sagaId,
        assignment,
        1,
        "verify-ambulance-busy",
        "BUSY",
      );
      await this.recordEmergencyRead(
        sagaId,
        assignment,
        2,
        "verify-emergency-on-the-way",
        "ON_THE_WAY",
        assignment.ambulanceId,
      );
    } catch (error) {
      await this.failConsistentSaga(sagaId, error);
      throw error;
    }

    const step = await this.startForwardStep(
      sagaId,
      3,
      "set-ambulance-available",
      "AMBULANCE",
      {
        ambulanceId: assignment.ambulanceId,
        expectedStatus: "BUSY",
        targetStatus: "AVAILABLE",
      },
    );
    let updateError: unknown;
    try {
      const updated = await this.ambulance.updateStatus(
        assignment.ambulanceId,
        "AVAILABLE",
      );
      if (
        updated.id === assignment.ambulanceId &&
        updated.status === "AVAILABLE"
      ) {
        await this.store.completeSagaStep(step.id, {
          ambulanceId: updated.id,
          status: updated.status,
        });
      } else {
        updateError = new RemoteProtocolError(
          "AMBULANCE",
          "UpdateAmbulanceStatus",
          "Le service n'a pas confirmé le statut AVAILABLE attendu",
        );
      }
    } catch (error) {
      updateError = error;
    }

    if (updateError) {
      let current: RemoteAmbulance;
      try {
        current = await this.recordAmbulanceRead(
          sagaId,
          assignment,
          4,
          "verify-ambulance-after-available-error",
        );
      } catch (inspectionError) {
        await this.recordFailedStep(sagaId, step.id, updateError);
        return this.requireReconciliation(
          sagaId,
          new AggregateError(
            [updateError, inspectionError],
            "État de l'ambulance indéterminé après la libération",
          ),
        );
      }
      if (current.status === "AVAILABLE") {
        try {
          await this.store.completeSagaStep(step.id, {
            ambulanceId: current.id,
            status: current.status,
            confirmedByRead: true,
          });
        } catch (error) {
          return this.requireReconciliation(sagaId, error);
        }
      } else if (current.status === "BUSY") {
        await this.recordFailedStep(sagaId, step.id, updateError);
        await this.failConsistentSaga(sagaId, updateError);
        throw updateError;
      } else {
        await this.recordFailedStep(sagaId, step.id, updateError);
        return this.requireReconciliation(
          sagaId,
          new Error(
            `La libération de l'ambulance est incertaine; statut observé : ${current.status}`,
          ),
        );
      }
    }

    return this.updateEmergencyStatus(
      assignment,
      sagaId,
      "RESOLVED",
      "set-emergency-resolved",
      "ON_THE_WAY",
    );
  }

  private async updateEmergencyStatus(
    assignment: Assignment,
    sagaId: string,
    targetStatus: "ON_THE_WAY" | "RESOLVED",
    stepName: string,
    expectedCurrentStatus: "ASSIGNED" | "ON_THE_WAY",
  ): Promise<Assignment> {
    const sequenceNo = targetStatus === "ON_THE_WAY" ? 3 : 4;
    let step;
    try {
      step = await this.startForwardStep(
        sagaId,
        sequenceNo,
        stepName,
        "EMERGENCY",
        {
          emergencyId: assignment.emergencyId,
          expectedStatus: expectedCurrentStatus,
          targetStatus,
          ambulanceId: assignment.ambulanceId,
        },
      );
    } catch (error) {
      if (targetStatus === "RESOLVED") {
        return this.requireReconciliation(
          sagaId,
          new Error(
            `L'ambulance est AVAILABLE, mais l'étape Emergency n'a pas pu être journalisée : ${describeError(error).message}`,
          ),
        );
      }
      await this.failConsistentSaga(sagaId, error);
      throw error;
    }

    let updateError: unknown;
    try {
      const updated = await this.emergency.updateStatus(
        assignment.emergencyId,
        targetStatus,
      );
      if (
        updated.id === assignment.emergencyId &&
        updated.status === targetStatus &&
        updated.assignedAmbulance?.ambulanceId === assignment.ambulanceId
      ) {
        await this.store.completeSagaStep(step.id, {
          emergencyId: updated.id,
          status: updated.status,
          ambulanceId: updated.assignedAmbulance.ambulanceId,
        });
        return this.finalizeIntervention(assignment, sagaId, targetStatus);
      }
      updateError = new RemoteProtocolError(
        "EMERGENCY",
        "UpdateEmergencyStatus",
        `Le service n'a pas confirmé l'urgence ${targetStatus} à cette ambulance`,
      );
    } catch (error) {
      updateError = error;
    }

    let current: RemoteEmergency;
    try {
      current = await this.recordEmergencyRead(
        sagaId,
        assignment,
        sequenceNo + 1,
        `verify-emergency-after-${targetStatus.toLowerCase()}-error`,
      );
    } catch (inspectionError) {
      await this.recordFailedStep(sagaId, step.id, updateError);
      return this.requireReconciliation(
        sagaId,
        new AggregateError(
          [updateError, inspectionError],
          "État de l'urgence indéterminé après la mise à jour",
        ),
      );
    }

    if (
      current.status === targetStatus &&
      current.assignedAmbulance?.ambulanceId === assignment.ambulanceId
    ) {
      try {
        await this.store.completeSagaStep(step.id, {
          emergencyId: current.id,
          status: current.status,
          ambulanceId: assignment.ambulanceId,
          confirmedByRead: true,
        });
      } catch (error) {
        return this.requireReconciliation(sagaId, error);
      }
      return this.finalizeIntervention(assignment, sagaId, targetStatus);
    }

    await this.recordFailedStep(sagaId, step.id, updateError);
    const remainsAtExpectedState =
      current.status === expectedCurrentStatus &&
      current.assignedAmbulance?.ambulanceId === assignment.ambulanceId;
    if (targetStatus === "ON_THE_WAY" && remainsAtExpectedState) {
      await this.failConsistentSaga(sagaId, updateError);
      throw updateError;
    }
    if (targetStatus === "RESOLVED" && remainsAtExpectedState) {
      const compensated = await this.compensateAmbulanceToBusy(
        assignment,
        sagaId,
      );
      if (compensated) {
        await this.failConsistentSaga(sagaId, updateError);
        throw updateError;
      }
    }
    return this.requireReconciliation(
      sagaId,
      new Error(
        `L'urgence est ${current.status} après l'échec de sa mise à jour; aucune transition supplémentaire ne sera effectuée`,
      ),
    );
  }

  private async compensateAmbulanceToBusy(
    assignment: Assignment,
    sagaId: string,
  ): Promise<boolean> {
    let current: RemoteAmbulance;
    try {
      current = await this.recordAmbulanceRead(
        sagaId,
        assignment,
        6,
        "verify-ambulance-before-busy-compensation",
      );
    } catch (error) {
      return this.requireReconciliation(sagaId, error);
    }

    if (current.status !== "AVAILABLE" && current.status !== "BUSY") {
      return this.requireReconciliation(
        sagaId,
        new Error(
          `Compensation annulée : l'ambulance est ${current.status}`,
        ),
      );
    }

    let step;
    try {
      step = await this.startSagaStepWithAttempt(sagaId, {
        sequenceNo: 7,
        stepName: "restore-ambulance-busy",
        stepType: "COMPENSATION",
        service: "AMBULANCE",
        requestData: {
          ambulanceId: assignment.ambulanceId,
          expectedStatus: "AVAILABLE",
          targetStatus: "BUSY",
        },
      });
    } catch (error) {
      return this.requireReconciliation(sagaId, error);
    }

    if (current.status === "BUSY") {
      try {
        await this.store.completeSagaStep(step.id, {
          ambulanceId: current.id,
          status: current.status,
          alreadyCompensated: true,
        });
        return true;
      } catch (error) {
        return this.requireReconciliation(sagaId, error);
      }
    }

    let compensationError: unknown;
    try {
      const updated = await this.ambulance.updateStatus(
        assignment.ambulanceId,
        "BUSY",
      );
      if (updated.id === assignment.ambulanceId && updated.status === "BUSY") {
        await this.store.completeSagaStep(step.id, {
          ambulanceId: updated.id,
          status: updated.status,
        });
        return true;
      }
      compensationError = new RemoteProtocolError(
        "AMBULANCE",
        "UpdateAmbulanceStatus",
        "Le service n'a pas confirmé le statut BUSY attendu",
      );
    } catch (error) {
      compensationError = error;
    }

    let afterCompensation: RemoteAmbulance;
    try {
      afterCompensation = await this.recordAmbulanceRead(
        sagaId,
        assignment,
        8,
        "verify-ambulance-after-busy-compensation",
      );
    } catch (inspectionError) {
      await this.recordFailedStep(sagaId, step.id, compensationError);
      return this.requireReconciliation(
        sagaId,
        new AggregateError(
          [compensationError, inspectionError],
          "État de l'ambulance indéterminé après la compensation",
        ),
      );
    }

    if (afterCompensation.status === "BUSY") {
      try {
        await this.store.completeSagaStep(step.id, {
          ambulanceId: afterCompensation.id,
          status: afterCompensation.status,
          confirmedByRead: true,
        });
        return true;
      } catch (error) {
        return this.requireReconciliation(sagaId, error);
      }
    }

    await this.recordFailedStep(sagaId, step.id, compensationError);
    return this.requireReconciliation(
      sagaId,
      new Error(
        `La compensation n'a pas rétabli BUSY; état observé : ${afterCompensation.status}`,
      ),
    );
  }

  private async finalizeIntervention(
    assignment: Assignment,
    sagaId: string,
    emergencyStatus: "ON_THE_WAY" | "RESOLVED",
  ): Promise<Assignment> {
    const status = emergencyStatus === "RESOLVED" ? "COMPLETED" : "ACCEPTED";
    try {
      return await this.store.finishSaga(
        sagaId,
        emergencyStatus === "RESOLVED" ? { status } : {},
        [
          assignmentEvent({ ...assignment, status }, "UPDATED"),
        ],
      );
    } catch (error) {
      const committed = await this.findFinalizedAssignment(
        assignment.id,
        sagaId,
        status,
      );
      if (committed) {
        return committed;
      }
      return this.requireReconciliation(
        sagaId,
        new Error(
          `Les services distants ont confirmé ${emergencyStatus}, mais la finalisation locale a échoué : ${describeError(error).message}`,
        ),
      );
    }
  }

  private async startForwardStep(
    sagaId: string,
    sequenceNo: number,
    stepName: string,
    service: "AMBULANCE" | "EMERGENCY",
    requestData: Record<string, unknown>,
  ) {
    return this.startSagaStepWithAttempt(sagaId, {
      sequenceNo,
      stepName,
      stepType: "FORWARD",
      service,
      requestData,
    });
  }

  private async startSagaStepWithAttempt(
    sagaId: string,
    input: {
      sequenceNo: number;
      stepName: string;
      stepType: "FORWARD" | "COMPENSATION";
      service: "AMBULANCE" | "EMERGENCY";
      requestData: Record<string, unknown>;
    },
  ) {
    const attemptNumber = await this.nextAttemptNumber(
      sagaId,
      input.stepName,
      input.stepType,
    );
    return this.store.startSagaStep(sagaId, {
      ...input,
      attemptNumber,
    });
  }

  async respondToAssignment(
    assignmentId: string,
    accepted: boolean,
    rejectionReason = "",
  ): Promise<Assignment> {
    const validId = requireUuid(assignmentId, "assignment_id");
    const reason = accepted
      ? null
      : optionalReason(rejectionReason, "rejection_reason");
    const { assignment, saga } = await this.store.beginSaga(
      validId,
      accepted ? "RESPOND_ACCEPT" : "RESPOND_REJECT",
      { accepted, rejectionReason: reason },
    );

    if (assignment.status !== "PENDING") {
      const error = new FailedPreconditionError(
        "Seule une affectation PENDING peut recevoir une réponse",
      );
      await this.failConsistentSaga(saga.id, error);
      throw error;
    }

    return accepted
      ? this.acceptAssignment(assignment, saga.id)
      : this.rejectAssignment(assignment, saga.id, reason);
  }

  private async acceptAssignment(
    assignment: Assignment,
    sagaId: string,
  ): Promise<Assignment> {
    let ambulance: RemoteAmbulance;
    try {
      ambulance = await this.recordAmbulanceRead(
        sagaId,
        assignment,
        1,
        "verify-ambulance-available",
        "AVAILABLE",
      );
      await this.recordEmergencyRead(
        sagaId,
        assignment,
        2,
        "verify-emergency-reported",
        "REPORTED",
      );
    } catch (error) {
      await this.failConsistentSaga(sagaId, error);
      throw error;
    }

    const ambulanceStep = await this.store.startSagaStep(sagaId, {
      sequenceNo: 3,
      stepName: "set-ambulance-busy",
      stepType: "FORWARD",
      service: "AMBULANCE",
      requestData: {
        ambulanceId: assignment.ambulanceId,
        expectedStatus: "AVAILABLE",
        targetStatus: "BUSY",
      },
    });

    let busyResponse: RemoteAmbulance;
    try {
      busyResponse = await this.ambulance.updateStatus(
        assignment.ambulanceId,
        "BUSY",
      );
    } catch (error) {
      await this.recordFailedStep(sagaId, ambulanceStep.id, error);
      return this.resolveAmbulanceUpdateFailure(
        assignment,
        sagaId,
        error,
      );
    }

    if (
      busyResponse.id !== assignment.ambulanceId ||
      busyResponse.status !== "BUSY"
    ) {
      const error = new RemoteProtocolError(
        "AMBULANCE",
        "UpdateAmbulanceStatus",
        "Le service n'a pas confirmé le statut BUSY attendu",
      );
      await this.recordFailedStep(sagaId, ambulanceStep.id, error);
      return this.resolveAmbulanceUpdateFailure(
        assignment,
        sagaId,
        error,
      );
    }

    try {
      await this.store.completeSagaStep(ambulanceStep.id, {
        ambulanceId: busyResponse.id,
        status: busyResponse.status,
      });
    } catch (error) {
      return this.requireReconciliation(
        sagaId,
        new Error(
          `L'ambulance est BUSY, mais l'étape n'a pas pu être enregistrée : ${describeError(error).message}`,
        ),
      );
    }

    let emergencyStep;
    try {
      emergencyStep = await this.store.startSagaStep(sagaId, {
        sequenceNo: 4,
        stepName: "set-emergency-assigned",
        stepType: "FORWARD",
        service: "EMERGENCY",
        requestData: {
          emergencyId: assignment.emergencyId,
          expectedStatus: "REPORTED",
          targetStatus: "ASSIGNED",
          ambulanceId: ambulance.id,
        },
      });
    } catch (error) {
      return this.requireReconciliation(
        sagaId,
        new Error(
          `L'ambulance est BUSY, mais l'étape Emergency n'a pas pu être journalisée : ${describeError(error).message}`,
        ),
      );
    }

    let assignmentError: unknown;
    try {
      const updated = await this.emergency.updateStatus(
        assignment.emergencyId,
        "ASSIGNED",
        {
          ambulanceId: ambulance.id,
          plateNumber: ambulance.plateNumber,
          crewName: ambulance.crewName,
        },
      );
      if (
        updated.id === assignment.emergencyId &&
        updated.status === "ASSIGNED" &&
        updated.assignedAmbulance?.ambulanceId === assignment.ambulanceId
      ) {
        await this.store.completeSagaStep(emergencyStep.id, {
          emergencyId: updated.id,
          status: updated.status,
          ambulanceId: updated.assignedAmbulance.ambulanceId,
        });
        return this.finalizeAccepted(assignment, sagaId);
      }
      assignmentError = new RemoteProtocolError(
        "EMERGENCY",
        "UpdateEmergencyStatus",
        "Le service n'a pas confirmé l'urgence ASSIGNED à cette ambulance",
      );
    } catch (error) {
      assignmentError = error;
    }

    return this.resolveEmergencyUpdateFailure(
      assignment,
      ambulance,
      sagaId,
      emergencyStep.id,
      assignmentError,
    );
  }

  private async rejectAssignment(
    assignment: Assignment,
    sagaId: string,
    reason: string | null,
  ): Promise<Assignment> {
    try {
      await this.recordAmbulanceRead(
        sagaId,
        assignment,
        1,
        "verify-ambulance-available",
        "AVAILABLE",
      );
      await this.recordEmergencyRead(
        sagaId,
        assignment,
        2,
        "verify-emergency-reported",
        "REPORTED",
      );
      const respondedAt = new Date();
      return await this.store.finishSaga(
        sagaId,
        {
          status: "REJECTED",
          respondedAt,
          rejectionReason: reason,
        },
        [
          assignmentEvent(
            { ...assignment, status: "REJECTED", respondedAt },
            "UPDATED",
          ),
        ],
      );
    } catch (error) {
      const committed = await this.findFinalizedAssignment(
        assignment.id,
        sagaId,
        "REJECTED",
      );
      if (committed) {
        return committed;
      }
      await this.failConsistentSaga(sagaId, error);
      throw error;
    }
  }

  private async resolveAmbulanceUpdateFailure(
    assignment: Assignment,
    sagaId: string,
    originalError: unknown,
  ): Promise<never> {
    let current: RemoteAmbulance;
    try {
      current = await this.recordAmbulanceRead(
        sagaId,
        assignment,
        4,
        "verify-ambulance-after-busy-failure",
      );
    } catch (inspectionError) {
      return this.requireReconciliation(
        sagaId,
        new AggregateError(
          [originalError, inspectionError],
          "État de l'ambulance indéterminé après l'appel de mise à jour",
        ),
      );
    }

    if (current.status === "AVAILABLE") {
      await this.failConsistentSaga(sagaId, originalError);
      throw originalError;
    }
    return this.requireReconciliation(
      sagaId,
      new Error(
        `La mise à jour BUSY n'a pas été confirmée et l'ambulance est maintenant ${current.status}`,
      ),
    );
  }

  private async resolveEmergencyUpdateFailure(
    assignment: Assignment,
    ambulance: RemoteAmbulance,
    sagaId: string,
    emergencyStepId: string,
    originalError: unknown,
  ): Promise<Assignment> {
    let current: RemoteEmergency;
    try {
      current = await this.recordEmergencyRead(
        sagaId,
        assignment,
        5,
        "verify-emergency-after-assignment-error",
      );
    } catch (inspectionError) {
      await this.recordFailedStep(sagaId, emergencyStepId, originalError);
      return this.requireReconciliation(
        sagaId,
        new AggregateError(
          [originalError, inspectionError],
          "État de l'urgence indéterminé après la mise à jour",
        ),
      );
    }

    if (
      current.status === "ASSIGNED" &&
      current.assignedAmbulance?.ambulanceId === assignment.ambulanceId
    ) {
      try {
        await this.store.completeSagaStep(emergencyStepId, {
          emergencyId: current.id,
          status: current.status,
          ambulanceId: current.assignedAmbulance.ambulanceId,
          confirmedByRead: true,
        });
      } catch (error) {
        return this.requireReconciliation(
          sagaId,
          new Error(
            `L'urgence est ASSIGNED à cette ambulance, mais la confirmation du saga n'a pas été enregistrée : ${describeError(error).message}`,
          ),
        );
      }
      return this.finalizeAccepted(assignment, sagaId);
    }

    await this.recordFailedStep(sagaId, emergencyStepId, originalError);
    if (current.status !== "REPORTED" || current.assignedAmbulance !== null) {
      return this.requireReconciliation(
        sagaId,
        new Error(
          `L'urgence est ${current.status} et n'est pas dans l'état initial attendu; aucune compensation ne sera exécutée`,
        ),
      );
    }

    const compensated = await this.compensateAmbulance(
      assignment,
      ambulance,
      sagaId,
    );
    if (!compensated) {
      return this.requireReconciliation(
        sagaId,
        new Error(
          "La mise à jour Emergency a échoué et la compensation Ambulance a échoué",
        ),
      );
    }

    await this.failConsistentSaga(sagaId, originalError);
    throw originalError;
  }

  private async compensateAmbulance(
    assignment: Assignment,
    ambulance: RemoteAmbulance,
    sagaId: string,
  ): Promise<boolean> {
    let current: RemoteAmbulance;
    try {
      current = await this.recordAmbulanceRead(
        sagaId,
        assignment,
        6,
        "verify-ambulance-before-compensation",
      );
    } catch (error) {
      return this.requireReconciliation(sagaId, error);
    }

    if (current.status !== "BUSY" && current.status !== "AVAILABLE") {
      return this.requireReconciliation(
        sagaId,
        new Error(
          `Compensation annulée : l'ambulance est ${current.status}, pas BUSY`,
        ),
      );
    }

    let step;
    try {
      const attemptNumber = await this.nextAttemptNumber(
        sagaId,
        "restore-ambulance-available",
        "COMPENSATION",
      );
      step = await this.store.startSagaStep(sagaId, {
        sequenceNo: 7,
        stepName: "restore-ambulance-available",
        stepType: "COMPENSATION",
        service: "AMBULANCE",
        attemptNumber,
        requestData: {
          ambulanceId: ambulance.id,
          expectedStatus: "BUSY",
          targetStatus: "AVAILABLE",
        },
      });
    } catch (error) {
      return this.requireReconciliation(
        sagaId,
        new Error(
          `La compensation n'a pas pu être journalisée : ${describeError(error).message}`,
        ),
      );
    }

    if (current.status === "AVAILABLE") {
      try {
        await this.store.completeSagaStep(step.id, {
          ambulanceId: current.id,
          status: current.status,
          alreadyCompensated: true,
        });
      } catch (error) {
        return this.requireReconciliation(sagaId, error);
      }
      return true;
    }

    let compensationError: unknown;
    try {
      const updated = await this.ambulance.updateStatus(
        assignment.ambulanceId,
        "AVAILABLE",
      );
      if (
        updated.id === assignment.ambulanceId &&
        updated.status === "AVAILABLE"
      ) {
        await this.store.completeSagaStep(step.id, {
          ambulanceId: updated.id,
          status: updated.status,
        });
        return true;
      }
      compensationError = new RemoteProtocolError(
        "AMBULANCE",
        "UpdateAmbulanceStatus",
        "Le service n'a pas confirmé le statut AVAILABLE attendu",
      );
    } catch (error) {
      compensationError = error;
    }

    let afterCompensation: RemoteAmbulance;
    try {
      afterCompensation = await this.recordAmbulanceRead(
        sagaId,
        assignment,
        8,
        "verify-ambulance-after-compensation",
      );
    } catch (inspectionError) {
      await this.recordFailedStep(sagaId, step.id, compensationError);
      return this.requireReconciliation(
        sagaId,
        new AggregateError(
          [compensationError, inspectionError],
          "État de l'ambulance indéterminé après la compensation",
        ),
      );
    }

    if (afterCompensation.status === "AVAILABLE") {
      try {
        await this.store.completeSagaStep(step.id, {
          ambulanceId: afterCompensation.id,
          status: afterCompensation.status,
          confirmedByRead: true,
        });
      } catch (error) {
        return this.requireReconciliation(sagaId, error);
      }
      return true;
    }

    await this.recordFailedStep(sagaId, step.id, compensationError);
    return this.requireReconciliation(
      sagaId,
      new Error(
        `La compensation n'a pas rétabli AVAILABLE; état observé : ${afterCompensation.status}`,
      ),
    );
  }

  private async finalizeAccepted(
    assignment: Assignment,
    sagaId: string,
  ): Promise<Assignment> {
    const respondedAt = new Date();
    try {
      return await this.store.finishSaga(
        sagaId,
        { status: "ACCEPTED", respondedAt },
        [
          assignmentEvent(
            { ...assignment, status: "ACCEPTED", respondedAt },
            "UPDATED",
          ),
        ],
      );
    } catch (error) {
      const committed = await this.findFinalizedAssignment(
        assignment.id,
        sagaId,
        "ACCEPTED",
      );
      if (committed) {
        return committed;
      }
      return this.requireReconciliation(
        sagaId,
        new Error(
          `Les services distants ont confirmé l'affectation, mais sa finalisation locale a échoué : ${describeError(error).message}`,
        ),
      );
    }
  }

  private async recordAmbulanceRead(
    sagaId: string,
    assignment: Assignment,
    sequenceNo: number,
    stepName: string,
    expectedStatus?: RemoteAmbulance["status"],
  ): Promise<RemoteAmbulance> {
    return this.recordRead(
      sagaId,
      sequenceNo,
      stepName,
      "AMBULANCE",
      { ambulanceId: assignment.ambulanceId, expectedStatus },
      () => this.ambulance.getAmbulance(assignment.ambulanceId),
      (ambulance) => {
        if (ambulance.id !== assignment.ambulanceId) {
          throw new RemoteProtocolError(
            "AMBULANCE",
            "GetAmbulanceById",
            "Le service a retourné une autre ambulance",
          );
        }
        if (expectedStatus && ambulance.status !== expectedStatus) {
          throw new FailedPreconditionError(
            `L'ambulance est ${ambulance.status}, statut attendu : ${expectedStatus}`,
          );
        }
        return {
          ambulanceId: ambulance.id,
          status: ambulance.status,
        };
      },
    );
  }

  private async recordEmergencyRead(
    sagaId: string,
    assignment: Assignment,
    sequenceNo: number,
    stepName: string,
    expectedStatus?: RemoteEmergency["status"],
    expectedAmbulanceId?: string,
  ): Promise<RemoteEmergency> {
    return this.recordRead(
      sagaId,
      sequenceNo,
      stepName,
      "EMERGENCY",
      {
        emergencyId: assignment.emergencyId,
        expectedStatus,
        expectedAmbulanceId,
      },
      () => this.emergency.getEmergency(assignment.emergencyId),
      (emergency) => {
        if (emergency.id !== assignment.emergencyId) {
          throw new RemoteProtocolError(
            "EMERGENCY",
            "GetEmergency",
            "Le service a retourné une autre urgence",
          );
        }
        if (expectedStatus && emergency.status !== expectedStatus) {
          throw new FailedPreconditionError(
            `L'urgence est ${emergency.status}, statut attendu : ${expectedStatus}`,
          );
        }
        if (expectedStatus === "REPORTED" && emergency.assignedAmbulance) {
          throw new FailedPreconditionError(
            "L'urgence REPORTED possède déjà une ambulance affectée",
          );
        }
        if (
          expectedAmbulanceId &&
          emergency.assignedAmbulance?.ambulanceId !== expectedAmbulanceId
        ) {
          throw new FailedPreconditionError(
            "L'urgence n'est pas affectée à l'ambulance de cette opération",
          );
        }
        return {
          emergencyId: emergency.id,
          status: emergency.status,
          ambulanceId: emergency.assignedAmbulance?.ambulanceId ?? null,
        };
      },
    );
  }

  private async recordRead<T>(
    sagaId: string,
    sequenceNo: number,
    stepName: string,
    service: "AMBULANCE" | "EMERGENCY",
    requestData: Record<string, unknown>,
    read: () => Promise<T>,
    resultData: (value: T) => Record<string, unknown>,
  ): Promise<T> {
    const step = await this.store.startSagaStep(sagaId, {
      sequenceNo,
      stepName,
      stepType: "VERIFY",
      service,
      attemptNumber: await this.nextAttemptNumber(
        sagaId,
        stepName,
        "VERIFY",
      ),
      requestData,
    });
    try {
      const result = await read();
      const details = resultData(result);
      await this.store.completeSagaStep(step.id, details);
      return result;
    } catch (error) {
      await this.recordFailedStep(sagaId, step.id, error);
      throw error;
    }
  }

  private async recordFailedStep(
    sagaId: string,
    stepId: string,
    error: unknown,
  ): Promise<void> {
    const details = describeError(error);
    try {
      await this.store.failSagaStep(stepId, details.code, details.message);
    } catch (recordError) {
      return this.requireReconciliation(
        sagaId,
        new AggregateError(
          [error, recordError],
          "Impossible d'enregistrer l'échec d'une étape du saga",
        ),
      );
    }
  }

  private async failConsistentSaga(
    sagaId: string,
    error: unknown,
  ): Promise<void> {
    const details = describeError(error);
    try {
      await this.store.failSaga(sagaId, details.message);
    } catch (recordError) {
      console.error("Impossible de clôturer le saga après échec :", {
        sagaId,
        error: details.message,
        recordError,
      });
      throw new CoordinationError(
        "L'opération a échoué et son état local doit être réconcilié",
      );
    }
  }

  private async requireReconciliation(
    sagaId: string,
    error: unknown,
  ): Promise<never> {
    const details = describeError(error);
    const message = `${details.code}: ${details.message}`;
    try {
      await this.store.markSagaReconciliationRequired(sagaId, message);
    } catch (recordError) {
      console.error("Impossible de persister l'état de réconciliation :", {
        sagaId,
        error: message,
        recordError,
      });
      throw new CoordinationError(
        "L'état distant est incertain et son marquage durable a échoué; intervention requise",
      );
    }
    throw new CoordinationError(
      "L'état des services est incohérent ou incertain; l'affectation est bloquée pour réconciliation",
    );
  }

  private async nextAttemptNumber(
    sagaId: string,
    stepName: string,
    stepType: "VERIFY" | "FORWARD" | "COMPENSATION",
  ): Promise<number> {
    const { steps } = await this.store.getSagaWithSteps(sagaId);
    return (
      steps
        .filter(
          (step) =>
            step.stepName === stepName && step.stepType === stepType,
        )
        .reduce((latest, step) => Math.max(latest, step.attemptNumber), 0) + 1
    );
  }

  private async findFinalizedAssignment(
    assignmentId: string,
    sagaId: string,
    expectedStatus: Assignment["status"],
  ): Promise<Assignment | null> {
    try {
      const [assignment, saga] = await Promise.all([
        this.store.findById(assignmentId),
        this.store.getSagaWithSteps(sagaId),
      ]);
      if (
        saga.saga.state === "COMPLETED" &&
        assignment?.status === expectedStatus &&
        assignment.coordinationState === "CONSISTENT"
      ) {
        return assignment;
      }
    } catch (error) {
      console.error("Impossible de vérifier l'issue de la finalisation :", {
        sagaId,
        error,
      });
    }
    return null;
  }

  private async findChangedAssignment(
    assignmentId: string,
    sagaId: string,
    expectedAmbulanceId: string,
  ): Promise<Assignment | null> {
    try {
      const [assignment, saga] = await Promise.all([
        this.store.findById(assignmentId),
        this.store.getSagaWithSteps(sagaId),
      ]);
      if (
        saga.saga.state === "COMPLETED" &&
        assignment?.ambulanceId === expectedAmbulanceId &&
        assignment.coordinationState === "CONSISTENT"
      ) {
        return assignment;
      }
    } catch (error) {
      console.error("Impossible de vérifier le changement d'ambulance :", {
        sagaId,
        error,
      });
    }
    return null;
  }
}
