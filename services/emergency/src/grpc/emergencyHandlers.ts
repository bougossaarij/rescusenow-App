import * as grpc from "@grpc/grpc-js";
import { ValidationError, validateNewEmergency } from "../domain/emergency";
import { insertEmergency } from "../db/emergencyRepository";
import { toProtoEmergency, typeFromProto } from "./mappers";

function toGrpcError(err: unknown): { code: number; details: string } {
  if (err instanceof ValidationError) {
    return { code: grpc.status.INVALID_ARGUMENT, details: err.message };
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

export const emergencyHandlers = {
  CreateEmergency: createEmergency,
};