import * as grpc from "@grpc/grpc-js";
import { config } from "../../config/env";
import type {
  EmergencyGateway,
  RemoteAmbulanceSummary,
  RemoteEmergency,
  RemoteEmergencyStatus,
} from "./types";
import { parseRemoteEnum, RemoteProtocolError, unaryCall } from "./errors";
import type { UnaryCallback } from "./errors";
import { createAuthorizationMetadata } from "../requestAuthorization";
import { protoServices } from "../loadProto";

interface EmergencyMessage {
  id: string;
  status: string;
  assignedAmbulance?: {
    ambulanceId: string;
    plateNumber: string;
    crewName: string;
  };
}

interface GetEmergencyResponse {
  emergency?: EmergencyMessage;
}

interface UpdateEmergencyStatusResponse {
  emergency?: EmergencyMessage;
}

interface EmergencyRpcClient extends grpc.Client {
  GetEmergency(
    request: { id: string },
    metadata: grpc.Metadata,
    callback: UnaryCallback<GetEmergencyResponse>,
  ): grpc.ClientUnaryCall;
  UpdateEmergencyStatus(
    request: {
      id: string;
      newStatus: string;
      ambulance?: RemoteAmbulanceSummary;
    },
    metadata: grpc.Metadata,
    callback: UnaryCallback<UpdateEmergencyStatusResponse>,
  ): grpc.ClientUnaryCall;
}

type TypedClientConstructor<T extends grpc.Client> = new (
  address: string,
  credentials: grpc.ChannelCredentials,
) => T;

const EMERGENCY_STATUSES = [
  "REPORTED",
  "ASSIGNED",
  "ON_THE_WAY",
  "RESOLVED",
] as const;

function toRemoteEmergency(
  operation: string,
  message: EmergencyMessage | undefined,
): RemoteEmergency {
  if (!message || message.id === "") {
    throw new RemoteProtocolError(
      "EMERGENCY",
      operation,
      "Aucune urgence dans la réponse",
    );
  }
  const ambulance = message.assignedAmbulance;
  return {
    id: message.id,
    status: parseRemoteEnum(
      "EMERGENCY",
      operation,
      message.status,
      "EMERGENCY_STATUS_",
      EMERGENCY_STATUSES,
    ),
    assignedAmbulance:
      ambulance && ambulance.ambulanceId !== ""
        ? {
            ambulanceId: ambulance.ambulanceId,
            plateNumber: ambulance.plateNumber,
            crewName: ambulance.crewName,
          }
        : null,
  };
}

export class GrpcEmergencyClient implements EmergencyGateway {
  private readonly client: EmergencyRpcClient;

  constructor(address = config.emergencyServiceAddress) {
    const Client = protoServices.emergency.v1
      .EmergencyService as unknown as TypedClientConstructor<EmergencyRpcClient>;
    this.client = new Client(address, grpc.credentials.createInsecure());
  }

  async getEmergency(id: string): Promise<RemoteEmergency> {
    const response = await unaryCall<GetEmergencyResponse>(
      "EMERGENCY",
      "GetEmergency",
      (callback) =>
        this.client.GetEmergency(
          { id },
          createAuthorizationMetadata(),
          callback,
        ),
    );
    return toRemoteEmergency("GetEmergency", response.emergency);
  }

  async updateStatus(
    id: string,
    status: RemoteEmergencyStatus,
    ambulance?: RemoteAmbulanceSummary,
  ): Promise<RemoteEmergency> {
    const response = await unaryCall<UpdateEmergencyStatusResponse>(
      "EMERGENCY",
      "UpdateEmergencyStatus",
      (callback) =>
        this.client.UpdateEmergencyStatus(
          {
            id,
            newStatus: `EMERGENCY_STATUS_${status}`,
            ...(ambulance ? { ambulance } : {}),
          },
          createAuthorizationMetadata(),
          callback,
        ),
    );
    return toRemoteEmergency("UpdateEmergencyStatus", response.emergency);
  }

  close(): void {
    this.client.close();
  }
}
