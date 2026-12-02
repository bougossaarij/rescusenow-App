import * as grpc from "@grpc/grpc-js";
import { config } from "../../config/env";
import type {
  AmbulanceGateway,
  RemoteAmbulance,
  RemoteAmbulanceStatus,
} from "./types";
import { parseRemoteEnum, RemoteProtocolError, unaryCall } from "./errors";
import type { UnaryCallback } from "./errors";
import { protoServices } from "../loadProto";

interface AmbulanceMessage {
  id: string;
  status: string;
  plateNumber: string;
  crewName: string;
}

interface GetAmbulanceByIdResponse {
  ambulance?: AmbulanceMessage;
}

interface GetAvailableAmbulancesResponse {
  ambulances?: AmbulanceMessage[];
}

interface UpdateAmbulanceStatusResponse {
  ambulance?: AmbulanceMessage;
}

interface AmbulanceRpcClient extends grpc.Client {
  GetAmbulanceById(
    request: { id: string },
    callback: UnaryCallback<GetAmbulanceByIdResponse>,
  ): grpc.ClientUnaryCall;
  GetAvailableAmbulances(
    request: Record<string, never>,
    callback: UnaryCallback<GetAvailableAmbulancesResponse>,
  ): grpc.ClientUnaryCall;
  UpdateAmbulanceStatus(
    request: { id: string; newStatus: string },
    callback: UnaryCallback<UpdateAmbulanceStatusResponse>,
  ): grpc.ClientUnaryCall;
}

type TypedClientConstructor<T extends grpc.Client> = new (
  address: string,
  credentials: grpc.ChannelCredentials,
) => T;

const AMBULANCE_STATUSES = ["AVAILABLE", "BUSY", "OFFLINE"] as const;

function toRemoteAmbulance(
  operation: string,
  message: AmbulanceMessage | undefined,
): RemoteAmbulance {
  if (!message || message.id === "") {
    throw new RemoteProtocolError(
      "AMBULANCE",
      operation,
      "Aucune ambulance dans la réponse",
    );
  }
  return {
    id: message.id,
    status: parseRemoteEnum(
      "AMBULANCE",
      operation,
      message.status,
      "AMBULANCE_STATUS_",
      AMBULANCE_STATUSES,
    ),
    plateNumber: message.plateNumber,
    crewName: message.crewName,
  };
}

export class GrpcAmbulanceClient implements AmbulanceGateway {
  private readonly client: AmbulanceRpcClient;

  constructor(address = config.ambulanceServiceAddress) {
    const Client = protoServices.ambulance.v1
      .AmbulanceService as unknown as TypedClientConstructor<AmbulanceRpcClient>;
    this.client = new Client(address, grpc.credentials.createInsecure());
  }

  async getAmbulance(id: string): Promise<RemoteAmbulance> {
    const response = await unaryCall<GetAmbulanceByIdResponse>(
      "AMBULANCE",
      "GetAmbulanceById",
      (callback) =>
        this.client.GetAmbulanceById({ id }, callback),
    );
    return toRemoteAmbulance("GetAmbulanceById", response.ambulance);
  }

  async getAvailableAmbulances(): Promise<RemoteAmbulance[]> {
    const response = await unaryCall<GetAvailableAmbulancesResponse>(
      "AMBULANCE",
      "GetAvailableAmbulances",
      (callback) =>
        this.client.GetAvailableAmbulances({}, callback),
    );
    return (response.ambulances ?? []).map((ambulance) =>
      toRemoteAmbulance("GetAvailableAmbulances", ambulance),
    );
  }

  async updateStatus(
    id: string,
    status: RemoteAmbulanceStatus,
  ): Promise<RemoteAmbulance> {
    const response = await unaryCall<UpdateAmbulanceStatusResponse>(
      "AMBULANCE",
      "UpdateAmbulanceStatus",
      (callback) =>
        this.client.UpdateAmbulanceStatus(
          { id, newStatus: `AMBULANCE_STATUS_${status}` },
          callback,
        ),
    );
    return toRemoteAmbulance("UpdateAmbulanceStatus", response.ambulance);
  }

  close(): void {
    this.client.close();
  }
}
