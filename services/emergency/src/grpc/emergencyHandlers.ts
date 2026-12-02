import * as grpc from "@grpc/grpc-js";
import {
  getPrincipal,
  PermissionDeniedError,
  requireRole,
  UnauthenticatedError,
  type Principal,
} from "@rescusenow/security";
import {
  EMERGENCY_STATUSES,
  Emergency,
  EmergencyStatus,
  InvalidTransitionError,
  NewEmergency,
  NotFoundError,
  ValidationError,
  assertTransition,
  parseStatusFilter,
  validateEmergencyId,
  validateNewEmergency,
  validateStatusUpdate,
} from "../domain/emergency";
import {
  AmbulanceSummary,
} from "../domain/emergency";
import {
  ambulanceFromProto,
  statusFromProto,
  toProtoEmergency,
  typeFromProto,
} from "./mappers";

type EmergencyListener = (emergency: Emergency) => void;

export interface EmergencyHandlerDependencies {
  findEmergencies(
    status: EmergencyStatus | null,
    citizenId?: string
  ): Promise<Emergency[]>;
  findEmergencyById(id: string): Promise<Emergency | null>;
  insertEmergency(data: NewEmergency): Promise<Emergency>;
  updateStatus(
    id: string,
    expectedStatus: EmergencyStatus,
    newStatus: EmergencyStatus,
    ambulance: AmbulanceSummary | null
  ): Promise<Emergency | null>;
  subscribeToEmergency(
    emergencyId: string,
    listener: EmergencyListener
  ): () => void;
}

function toGrpcError(
  err: unknown
): { code: grpc.status; details: string; metadata: grpc.Metadata } {
  if (err instanceof UnauthenticatedError) {
    return {
      code: grpc.status.UNAUTHENTICATED,
      details: err.message,
      metadata: new grpc.Metadata(),
    };
  }
  if (err instanceof PermissionDeniedError) {
    return {
      code: grpc.status.PERMISSION_DENIED,
      details: err.message,
      metadata: new grpc.Metadata(),
    };
  }
  if (err instanceof ValidationError) {
    return {
      code: grpc.status.INVALID_ARGUMENT,
      details: err.message,
      metadata: new grpc.Metadata(),
    };
  }
  if (err instanceof NotFoundError) {
    return {
      code: grpc.status.NOT_FOUND,
      details: err.message,
      metadata: new grpc.Metadata(),
    };
  }
  if (err instanceof InvalidTransitionError) {
    return {
      code: grpc.status.FAILED_PRECONDITION,
      details: err.message,
      metadata: new grpc.Metadata(),
    };
  }
  console.error("Erreur interne :", err);
  return {
    code: grpc.status.INTERNAL,
    details: "Erreur interne du serveur",
    metadata: new grpc.Metadata(),
  };
}

function emitStreamError(
  call: grpc.ServerWritableStream<unknown, unknown>,
  err: unknown
): void {
  const status = toGrpcError(err);
  call.emit(
    "error",
    Object.assign(new Error(status.details), {
      code: status.code,
      details: status.details,
      metadata: status.metadata,
    })
  );
}

function requireReadAccess(principal: Principal, emergency: Emergency): void {
  switch (principal.role) {
    case "CITIZEN":
      if (emergency.citizenId !== principal.userId) {
        throw new PermissionDeniedError(
          "consultation limitee aux urgences du citoyen authentifie"
        );
      }
      return;
    case "DISPATCH":
    case "ADMIN":
      return;
    case "AMBULANCE":
      throw new PermissionDeniedError(
        "affectation ambulance non verifiable avec les donnees disponibles"
      );
  }
}

function citizenFilter(principal: Principal): string | undefined {
  if (principal.role === "CITIZEN") {
    return principal.userId;
  }
  if (principal.role === "DISPATCH" || principal.role === "ADMIN") {
    return undefined;
  }
  throw new PermissionDeniedError(
    "affectation ambulance non verifiable avec les donnees disponibles"
  );
}

export function createEmergencyHandlers(
  dependencies: EmergencyHandlerDependencies
) {
  async function createEmergency(
    call: grpc.ServerUnaryCall<any, any>,
    callback: grpc.sendUnaryData<any>
  ): Promise<void> {
    try {
      const principal = getPrincipal(call.metadata);
      requireRole(principal, "CITIZEN");
      const req = call.request;
      const data = validateNewEmergency({
        citizenId: principal.userId,
        type: typeFromProto(req.type),
        description: req.description,
        latitude: req.latitude,
        longitude: req.longitude,
      });
      const created = await dependencies.insertEmergency(data);
      callback(null, { emergency: toProtoEmergency(created) });
    } catch (err) {
      callback(toGrpcError(err));
    }
  }

  async function getEmergency(
    call: grpc.ServerUnaryCall<any, any>,
    callback: grpc.sendUnaryData<any>
  ): Promise<void> {
    try {
      const principal = getPrincipal(call.metadata);
      const id = validateEmergencyId(call.request.id);
      const found = await dependencies.findEmergencyById(id);
      if (found === null) {
        throw new NotFoundError("urgence introuvable");
      }
      requireReadAccess(principal, found);
      callback(null, { emergency: toProtoEmergency(found) });
    } catch (err) {
      callback(toGrpcError(err));
    }
  }

  async function listEmergencies(
    call: grpc.ServerUnaryCall<any, any>,
    callback: grpc.sendUnaryData<any>
  ): Promise<void> {
    try {
      const principal = getPrincipal(call.metadata);
      const ownerId = citizenFilter(principal);
      const status = parseStatusFilter(statusFromProto(call.request.statusFilter));
      const items = await dependencies.findEmergencies(status, ownerId);
      const visibleItems =
        principal.role === "CITIZEN"
          ? items.filter((emergency) => emergency.citizenId === principal.userId)
          : items;
      callback(null, { emergencies: visibleItems.map(toProtoEmergency) });
    } catch (err) {
      callback(toGrpcError(err));
    }
  }

  async function updateEmergencyStatus(
    call: grpc.ServerUnaryCall<any, any>,
    callback: grpc.sendUnaryData<any>
  ): Promise<void> {
    try {
      const principal = getPrincipal(call.metadata);
      if (principal.role === "AMBULANCE") {
        throw new PermissionDeniedError(
          "affectation ambulance non verifiable avec les donnees disponibles"
        );
      }
      requireRole(principal, "DISPATCH");

      const req = call.request;
      const id = validateEmergencyId(req.id);
      const update = validateStatusUpdate({
        newStatus: statusFromProto(req.newStatus),
        ambulance: ambulanceFromProto(req.ambulance),
      });

      const current = await dependencies.findEmergencyById(id);
      if (current === null) {
        throw new NotFoundError("urgence introuvable");
      }
      assertTransition(current.status, update.newStatus);
      if (current.status !== "REPORTED" || update.newStatus !== "ASSIGNED") {
        throw new PermissionDeniedError(
          "DISPATCH ne peut effectuer que la transition REPORTED -> ASSIGNED"
        );
      }

      const updated = await dependencies.updateStatus(
        id,
        current.status,
        update.newStatus,
        update.ambulance
      );
      if (updated === null) {
        throw new InvalidTransitionError(
          "l'urgence a ete modifiee entre-temps, reessayez"
        );
      }
      callback(null, { emergency: toProtoEmergency(updated) });
    } catch (err) {
      callback(toGrpcError(err));
    }
  }

  function watchEmergencies(
    call: grpc.ServerWritableStream<any, any>
  ): void {
    let emergencyId: string;
    let principal: Principal;
    try {
      principal = getPrincipal(call.metadata);
      emergencyId = validateEmergencyId(call.request?.emergencyId ?? "");
    } catch (error) {
      emitStreamError(call, error);
      return;
    }

    let closed = false;
    let ready = false;
    let lastStatusRank = -1;
    const pending: Emergency[] = [];
    let unsubscribe = () => {};
    const cleanup = () => {
      if (closed) {
        return;
      }
      closed = true;
      unsubscribe();
    };

    const send = (emergency: Emergency) => {
      if (closed || call.cancelled || call.destroyed || call.writableEnded) {
        cleanup();
        return;
      }
      try {
        requireReadAccess(principal, emergency);
      } catch (error) {
        cleanup();
        emitStreamError(call, error);
        return;
      }
      const statusRank = EMERGENCY_STATUSES.indexOf(emergency.status);
      if (statusRank <= lastStatusRank) {
        return;
      }
      lastStatusRank = statusRank;
      call.write({ emergency: toProtoEmergency(emergency) });
    };

    const onUpdate = (emergency: Emergency) => {
      if (ready) {
        send(emergency);
      } else {
        pending.push(emergency);
      }
    };

    call.once("cancelled", cleanup);
    call.once("close", cleanup);
    unsubscribe = dependencies.subscribeToEmergency(emergencyId, onUpdate);

    void dependencies
      .findEmergencyById(emergencyId)
      .then((current) => {
        if (closed || call.cancelled) {
          cleanup();
          return;
        }
        if (!current) {
          throw new NotFoundError("urgence introuvable");
        }

        requireReadAccess(principal, current);
        send(current);
        pending.sort(
          (left, right) =>
            EMERGENCY_STATUSES.indexOf(left.status) -
            EMERGENCY_STATUSES.indexOf(right.status)
        );
        ready = true;
        for (const emergency of pending) {
          send(emergency);
        }
        pending.length = 0;
      })
      .catch((error: unknown) => {
        cleanup();
        emitStreamError(call, error);
      });
  }

  return {
    CreateEmergency: createEmergency,
    GetEmergency: getEmergency,
    ListEmergencies: listEmergencies,
    UpdateEmergencyStatus: updateEmergencyStatus,
    WatchEmergencies: watchEmergencies,
  };
}
