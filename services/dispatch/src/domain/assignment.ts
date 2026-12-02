import { FailedPreconditionError } from "./error";

export const ASSIGNMENT_STATUSES = [
  "PENDING",
  "ACCEPTED",
  "REJECTED",
  "CANCELLED",
  "COMPLETED",
] as const;
export type AssignmentStatus = (typeof ASSIGNMENT_STATUSES)[number];

export const EMERGENCY_STATUSES = [
  "REPORTED",
  "ASSIGNED",
  "ON_THE_WAY",
  "RESOLVED",
] as const;
export type EmergencyStatus = (typeof EMERGENCY_STATUSES)[number];

export const ASSIGNMENT_EVENT_TYPES = [
  "CREATED",
  "UPDATED",
  "CANCELLED",
] as const;
export type AssignmentEventType = (typeof ASSIGNMENT_EVENT_TYPES)[number];

export const ASSIGNMENT_EVENT_CHANNEL = "dispatch_assignment_changes";

export const COORDINATION_STATES = [
  "CONSISTENT",
  "IN_PROGRESS",
  "RECONCILIATION_REQUIRED",
] as const;
export type CoordinationState = (typeof COORDINATION_STATES)[number];

export const ASSIGNMENT_SAGA_OPERATIONS = [
  "RESPOND_ACCEPT",
  "RESPOND_REJECT",
  "CANCEL",
  "UPDATE_INTERVENTION",
  "CHANGE_AMBULANCE",
] as const;
export type AssignmentSagaOperation =
  (typeof ASSIGNMENT_SAGA_OPERATIONS)[number];

export const ASSIGNMENT_SAGA_STATES = [
  "IN_PROGRESS",
  "COMPLETED",
  "FAILED",
  "RECONCILIATION_REQUIRED",
] as const;
export type AssignmentSagaState = (typeof ASSIGNMENT_SAGA_STATES)[number];

export const ASSIGNMENT_SAGA_STEP_TYPES = [
  "VERIFY",
  "FORWARD",
  "COMPENSATION",
] as const;
export type AssignmentSagaStepType =
  (typeof ASSIGNMENT_SAGA_STEP_TYPES)[number];

export const ASSIGNMENT_SAGA_STEP_STATES = [
  "IN_PROGRESS",
  "SUCCEEDED",
  "FAILED",
  "SKIPPED",
] as const;
export type AssignmentSagaStepState =
  (typeof ASSIGNMENT_SAGA_STEP_STATES)[number];

export type SagaService = "DISPATCH" | "EMERGENCY" | "AMBULANCE";

export interface Assignment {
  id: string;
  emergencyId: string;
  ambulanceId: string;
  status: AssignmentStatus;
  assignedAt: Date;
  respondedAt: Date | null;
  rejectionReason: string | null;
  cancellationReason: string | null;
  coordinationState: CoordinationState;
  coordinationError: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface NewAssignment {
  emergencyId: string;
  ambulanceId: string;
}

export interface AssignmentListFilters {
  ambulanceId?: string;
  emergencyId?: string;
  status?: AssignmentStatus;
}

export interface AssignmentEventNotification {
  targetAmbulanceId: string;
  eventType: AssignmentEventType;
  assignment: Assignment;
}

export type AssignmentStreamSnapshot = Pick<
  Assignment,
  | "id"
  | "emergencyId"
  | "ambulanceId"
  | "status"
  | "assignedAt"
  | "respondedAt"
>;

export interface AssignmentStreamNotification {
  targetAmbulanceId: string;
  eventType: AssignmentEventType;
  assignment: AssignmentStreamSnapshot;
}

export interface AssignmentSaga {
  id: string;
  assignmentId: string;
  operation: AssignmentSagaOperation;
  state: AssignmentSagaState;
  requestData: Record<string, unknown>;
  lastError: string | null;
  startedAt: Date;
  completedAt: Date | null;
  updatedAt: Date;
}

export interface AssignmentSagaStep {
  id: string;
  sagaId: string;
  sequenceNo: number;
  stepName: string;
  stepType: AssignmentSagaStepType;
  service: SagaService;
  attemptNumber: number;
  state: AssignmentSagaStepState;
  requestData: Record<string, unknown>;
  resultData: Record<string, unknown> | null;
  errorCode: string | null;
  errorMessage: string | null;
  startedAt: Date;
  completedAt: Date | null;
  updatedAt: Date;
}

export interface AssignmentSagaWithSteps {
  saga: AssignmentSaga;
  steps: AssignmentSagaStep[];
}

export interface NewAssignmentSagaStep {
  sequenceNo: number;
  stepName: string;
  stepType: AssignmentSagaStepType;
  service: SagaService;
  attemptNumber?: number;
  requestData?: Record<string, unknown>;
}

const ALLOWED_NEXT_STATUS: Record<
  AssignmentStatus,
  readonly AssignmentStatus[]
> = {
  PENDING: ["ACCEPTED", "REJECTED", "CANCELLED"],
  ACCEPTED: ["COMPLETED"],
  REJECTED: [],
  CANCELLED: [],
  COMPLETED: [],
};

export function assertAssignmentTransition(
  current: AssignmentStatus,
  next: AssignmentStatus,
): void {
  if (!ALLOWED_NEXT_STATUS[current].includes(next)) {
    throw new FailedPreconditionError(
      `Transition d'affectation interdite : ${current} vers ${next}`,
    );
  }
}
