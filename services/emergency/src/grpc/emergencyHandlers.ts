import * as grpc from "@grpc/grpc-js";
import {
  NotFoundError,
  ValidationError,
  parseStatusFilter,
  validateEmergencyId,
  validateNewEmergency,
} from "../domain/emergency";
import {
  findEmergencies,
  findEmergencyById,
  insertEmergency,
} from "../db/emergencyRepository";
import { statusFromProto, toProtoEmergency, typeFromProto } from "./mappers";

function toGrpcError(err: unknown): { code: number; details: string } {
  if (err instanceof ValidationError) {
    return { code: grpc.status.INVALID_ARGUMENT, details: err.message };
  }
  if (err instanceof NotFoundError) {
    return { code: grpc.status.NOT_FOUND, details: err.message };
  }
  console.error("Erreur interne :", err);
  return { code: grpc.status.INTERNAL, details: "Erreur interne du serveur" };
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

export const emergencyHandlers = {
  CreateEmergency: createEmergency,
  GetEmergency: getEmergency,
  ListEmergencies: listEmergencies,
};