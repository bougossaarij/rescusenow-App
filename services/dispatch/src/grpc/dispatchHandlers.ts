import * as grpc from "@grpc/grpc-js";
import type { Assignment } from "../domain/assignment";
import { DispatchService } from "../services/dispatchService";
import { toGrpcError } from "./errors";
import {
  toProtoAssignment,
  toProtoAssignmentEvent,
} from "./mappers";
import { withRequestAuthorization } from "./requestAuthorization";

function unary<Request, Response>(
  handler: (request: Request) => Promise<Response>,
): grpc.handleUnaryCall<Request, Response> {
  return (call, callback) => {
    withRequestAuthorization(call.metadata, () => {
      Promise.resolve()
        .then(() => handler(call.request))
        .then(
          (response) => callback(null, response),
          (error: unknown) => callback(toGrpcError(error)),
        );
    });
  };
}

type AssignAmbulanceRequest = {
  emergencyId: string;
  ambulanceId: string;
};
type ChangeAssignmentAmbulanceRequest = {
  assignmentId: string;
  newAmbulanceId: string;
};
type CancelAssignmentRequest = { assignmentId: string; reason: string };
type RespondToAssignmentRequest = {
  assignmentId: string;
  accepted: boolean;
  rejectionReason: string;
};
type UpdateInterventionStatusRequest = {
  assignmentId: string;
  newStatus: string;
};
type GetAssignmentByIdRequest = { assignmentId: string };
type ListAssignmentsRequest = {
  ambulanceId: string;
  emergencyId: string;
  statusFilter: string;
};
type SubscribeToAssignmentsRequest = { ambulanceId: string };
type SubscribeToAssignmentsResponse = {
  eventType: string;
  assignment: ReturnType<typeof toProtoAssignment>;
};

function assignmentResponse(assignment: Assignment) {
  return { assignment: toProtoAssignment(assignment) };
}

export function createDispatchHandlers(
  service: DispatchService,
): grpc.UntypedServiceImplementation {
  return {
    AssignAmbulance: unary(async (request: AssignAmbulanceRequest) =>
      assignmentResponse(
        await service.assignAmbulance(
          request.emergencyId,
          request.ambulanceId,
        ),
      ),
    ),

    ChangeAssignmentAmbulance: unary(
      async (request: ChangeAssignmentAmbulanceRequest) =>
        assignmentResponse(
          await service.changeAssignmentAmbulance(
            request.assignmentId,
            request.newAmbulanceId,
          ),
        ),
    ),

    CancelAssignment: unary(async (request: CancelAssignmentRequest) =>
      assignmentResponse(
        await service.cancelAssignment(request.assignmentId, request.reason),
      ),
    ),

    RespondToAssignment: unary(async (request: RespondToAssignmentRequest) =>
      assignmentResponse(
        await service.respondToAssignment(
          request.assignmentId,
          request.accepted,
          request.rejectionReason,
        ),
      ),
    ),

    UpdateInterventionStatus: unary(
      async (request: UpdateInterventionStatusRequest) =>
        assignmentResponse(
          await service.updateInterventionStatus(
            request.assignmentId,
            request.newStatus,
          ),
        ),
    ),

    GetAssignmentById: unary(async (request: GetAssignmentByIdRequest) =>
      assignmentResponse(
        await service.getAssignmentById(request.assignmentId),
      ),
    ),

    ListAssignments: unary(async (request: ListAssignmentsRequest) => ({
      assignments: (
        await service.listAssignments({
          ambulanceId: request.ambulanceId,
          emergencyId: request.emergencyId,
          statusFilter: request.statusFilter,
        })
      ).map(toProtoAssignment),
    })),

    SubscribeToAssignments: (
      call: grpc.ServerWritableStream<
        SubscribeToAssignmentsRequest,
        SubscribeToAssignmentsResponse
      >,
    ) => {
      let closed = false;
      let unsubscribe: (() => Promise<void>) | undefined;

      const cleanup = async () => {
        closed = true;
        const closeSubscription = unsubscribe;
        unsubscribe = undefined;
        await closeSubscription?.();
      };
      const cleanupSafely = () => {
        void cleanup().catch((error: unknown) => {
          console.error("Erreur lors de l'arrêt du flux Dispatch :", error);
        });
      };
      const fail = (error: unknown) => {
        if (!closed && !call.destroyed) {
          call.destroy(toGrpcError(error));
        }
        cleanupSafely();
      };

      call.once("close", cleanupSafely);
      call.once("cancelled", cleanupSafely);
      call.once("error", cleanupSafely);

      void service
        .subscribeToAssignments(
          call.request.ambulanceId,
          (event) => {
            if (closed || call.destroyed) {
              return;
            }
            call.write({
              eventType: toProtoAssignmentEvent(event.eventType),
              assignment: toProtoAssignment(event.assignment),
            });
          },
          fail,
        )
        .then(async (closeSubscription) => {
          unsubscribe = closeSubscription;
          if (closed) {
            await cleanup();
          }
        })
        .catch(fail);
    },
  };
}
