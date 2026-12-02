import type {
  Assignment,
  AssignmentEventType,
  AssignmentStreamSnapshot,
  AssignmentStatus,
} from "../domain/assignment";

const ASSIGNMENT_STATUS_TO_PROTO: Record<AssignmentStatus, string> = {
  PENDING: "ASSIGNMENT_STATUS_PENDING",
  ACCEPTED: "ASSIGNMENT_STATUS_ACCEPTED",
  REJECTED: "ASSIGNMENT_STATUS_REJECTED",
  CANCELLED: "ASSIGNMENT_STATUS_CANCELLED",
  COMPLETED: "ASSIGNMENT_STATUS_COMPLETED",
};

const ASSIGNMENT_EVENT_TO_PROTO: Record<AssignmentEventType, string> = {
  CREATED: "ASSIGNMENT_EVENT_TYPE_CREATED",
  UPDATED: "ASSIGNMENT_EVENT_TYPE_UPDATED",
  CANCELLED: "ASSIGNMENT_EVENT_TYPE_CANCELLED",
};

function toTimestamp(date: Date): { seconds: number; nanos: number } {
  const milliseconds = date.getTime();
  return {
    seconds: Math.floor(milliseconds / 1000),
    nanos: (milliseconds % 1000) * 1_000_000,
  };
}

export function toProtoAssignment(
  assignment: Assignment | AssignmentStreamSnapshot,
) {
  return {
    id: assignment.id,
    emergencyId: assignment.emergencyId,
    ambulanceId: assignment.ambulanceId,
    status: ASSIGNMENT_STATUS_TO_PROTO[assignment.status],
    assignedAt: toTimestamp(assignment.assignedAt),
    respondedAt: assignment.respondedAt
      ? toTimestamp(assignment.respondedAt)
      : undefined,
  };
}

export function toProtoAssignmentEvent(eventType: AssignmentEventType): string {
  return ASSIGNMENT_EVENT_TO_PROTO[eventType];
}
