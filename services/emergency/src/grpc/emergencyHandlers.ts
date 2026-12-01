import * as grpc from "@grpc/grpc-js";
import {
  EMERGENCY_STATUSES,
  Emergency,
  InvalidTransitionError,
  NotFoundError,
  ValidationError,
  assertTransition,
  parseStatusFilter,
  validateEmergencyId,
  validateNewEmergency,
  validateStatusUpdate,
} from "../domain/emergency";
import { subscribeToEmergency } from "../events/emergencyEventHub";
import {
  findEmergencies,
  findEmergencyById,
  insertEmergency,
  updateStatus,
} from "../db/emergencyRepository";
import {
  ambulanceFromProto,
  statusFromProto,
  toProtoEmergency,
  typeFromProto,
} from "./mappers";

function toGrpcError(err: unknown): { code: number; details: string } {
  if (err instanceof ValidationError) {
    return { code: grpc.status.INVALID_ARGUMENT, details: err.message };
  }
  if (err instanceof NotFoundError) {
    return { code: grpc.status.NOT_FOUND, details: err.message };
  }
  if (err instanceof InvalidTransitionError) {
    return { code: grpc.status.FAILED_PRECONDITION, details: err.message };
  }
  console.error("Erreur interne :", err);
  return { code: grpc.status.INTERNAL, details: "Erreur interne du serveur" };
}

function emitStreamError(
  call: grpc.ServerWritableStream<any, any>,
  err: unknown
): void {
  const status = toGrpcError(err);
  call.emit(
    "error",
    Object.assign(new Error(status.details), {
      code: status.code,
      details: status.details,
      metadata: new grpc.Metadata(),
    })
  );
}

async function createEmergency(
  call: grpc.ServerUnaryCall<any, any>,
  callback: grpc.sendUnaryData<any>
) {
  try {
    const req = call.request;
    const data = validateNewEmergency({
      citizenId: req.citizenId,
      type: typeFromProto(req.type),
      description: req.description,
      latitude: req.latitude,
      longitude: req.longitude,
    });
    const created = await insertEmergency(data);
    callback(null, { emergency: toProtoEmergency(created) });
  } catch (err) {
    callback(toGrpcError(err));
  }
}

async function getEmergency(
  call: grpc.ServerUnaryCall<any, any>,
  callback: grpc.sendUnaryData<any>
) {
  try {
    const id = validateEmergencyId(call.request.id);
    const found = await findEmergencyById(id);
    if (found === null) {
      throw new NotFoundError("urgence introuvable");
    }
    callback(null, { emergency: toProtoEmergency(found) });
  } catch (err) {
    callback(toGrpcError(err));
  }
}

async function listEmergencies(
  call: grpc.ServerUnaryCall<any, any>,
  callback: grpc.sendUnaryData<any>
) {
  try {
    const status = parseStatusFilter(statusFromProto(call.request.statusFilter));
    const items = await findEmergencies(status);
    callback(null, { emergencies: items.map(toProtoEmergency) });
  } catch (err) {
    callback(toGrpcError(err));
  }
}

async function updateEmergencyStatus(
  call: grpc.ServerUnaryCall<any, any>,
  callback: grpc.sendUnaryData<any>
) {
  try {
    const req = call.request;
    const id = validateEmergencyId(req.id);
    const update = validateStatusUpdate({
      newStatus: statusFromProto(req.newStatus),
      ambulance: ambulanceFromProto(req.ambulance),
    });

    const current = await findEmergencyById(id);
    if (current === null) {
      throw new NotFoundError("urgence introuvable");
    }
    assertTransition(current.status, update.newStatus);

    const updated = await updateStatus(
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

function watchEmergencies(call: grpc.ServerWritableStream<any, any>): void {
  let emergencyId: string;
  try {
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
  unsubscribe = subscribeToEmergency(emergencyId, onUpdate);

  void findEmergencyById(emergencyId)
    .then((current) => {
      if (closed || call.cancelled) {
        cleanup();
        return;
      }
      if (!current) {
        throw new NotFoundError("urgence introuvable");
      }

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

export const emergencyHandlers = {
  CreateEmergency: createEmergency,
  GetEmergency: getEmergency,
  ListEmergencies: listEmergencies,
  UpdateEmergencyStatus: updateEmergencyStatus,
  WatchEmergencies: watchEmergencies,
};