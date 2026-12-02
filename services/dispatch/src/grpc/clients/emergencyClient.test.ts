import * as grpc from "@grpc/grpc-js";
import { randomUUID } from "node:crypto";
import { afterEach, describe, expect, it } from "vitest";
import type { Assignment } from "../../domain/assignment";
import { DispatchService } from "../../services/dispatchService";
import { GrpcEmergencyClient } from "./emergencyClient";
import { protoServices } from "../loadProto";
import { createDispatchHandlers } from "../dispatchHandlers";

interface DispatchRpcClient extends grpc.Client {
  AssignAmbulance(
    request: { emergencyId: string; ambulanceId: string },
    metadata: grpc.Metadata,
    callback: grpc.requestCallback<{ assignment?: unknown }>,
  ): grpc.ClientUnaryCall;
}

type TypedClientConstructor<T extends grpc.Client> = new (
  address: string,
  credentials: grpc.ChannelCredentials,
) => T;

const servers: grpc.Server[] = [];
const clients: Array<{ close(): void }> = [];

function bind(server: grpc.Server): Promise<string> {
  return new Promise((resolve, reject) => {
    server.bindAsync(
      "127.0.0.1:0",
      grpc.ServerCredentials.createInsecure(),
      (error, port) => {
        if (error) {
          reject(error);
          return;
        }
        resolve(`127.0.0.1:${port}`);
      },
    );
  });
}

function closeServer(server: grpc.Server): Promise<void> {
  return new Promise((resolve) => server.tryShutdown(() => resolve()));
}

function assign(
  client: DispatchRpcClient,
  emergencyId: string,
  metadata: grpc.Metadata,
): Promise<void> {
  return new Promise((resolve, reject) => {
    client.AssignAmbulance(
      { emergencyId, ambulanceId: `ambulance-${emergencyId}` },
      metadata,
      (error) => (error ? reject(error) : resolve()),
    );
  });
}

describe("GrpcEmergencyClient authorization forwarding", () => {
  afterEach(async () => {
    for (const client of clients.splice(0)) {
      client.close();
    }
    await Promise.all(servers.splice(0).map(closeServer));
  });

  it("forwards each Dispatch caller's Authorization header to both Emergency RPCs", async () => {
    const received: Array<{
      method: string;
      emergencyId: string;
      authorization: Array<string | Buffer>;
    }> = [];
    const emergencyServer = new grpc.Server();
    emergencyServer.addService(
      protoServices.emergency.v1.EmergencyService.service,
      {
        GetEmergency: (
          call: grpc.ServerUnaryCall<{ id: string }, unknown>,
          callback: grpc.sendUnaryData<unknown>,
        ) => {
          received.push({
            method: "GetEmergency",
            emergencyId: call.request.id,
            authorization: call.metadata.get("authorization"),
          });
          callback(null, {
            emergency: {
              id: call.request.id,
              status: "EMERGENCY_STATUS_REPORTED",
            },
          });
        },
        UpdateEmergencyStatus: (
          call: grpc.ServerUnaryCall<
            { id: string; newStatus: string },
            unknown
          >,
          callback: grpc.sendUnaryData<unknown>,
        ) => {
          received.push({
            method: "UpdateEmergencyStatus",
            emergencyId: call.request.id,
            authorization: call.metadata.get("authorization"),
          });
          callback(null, {
            emergency: {
              id: call.request.id,
              status: call.request.newStatus,
            },
          });
        },
      },
    );
    servers.push(emergencyServer);
    const emergencyAddress = await bind(emergencyServer);
    const emergency = new GrpcEmergencyClient(emergencyAddress);
    clients.push(emergency);

    const assignment: Assignment = {
      id: "assignment-test",
      emergencyId: "",
      ambulanceId: "",
      status: "PENDING",
      assignedAt: new Date(),
      respondedAt: null,
      rejectionReason: null,
      cancellationReason: null,
      coordinationState: "CONSISTENT",
      coordinationError: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const dispatchService = Object.create(
      DispatchService.prototype,
    ) as DispatchService;
    dispatchService.assignAmbulance = async (emergencyId: string) => {
      await emergency.getEmergency(emergencyId);
      await emergency.updateStatus(emergencyId, "ASSIGNED");
      return { ...assignment, emergencyId };
    };

    const dispatchServer = new grpc.Server();
    dispatchServer.addService(
      protoServices.dispatch.v1.DispatchService.service,
      createDispatchHandlers(dispatchService),
    );
    servers.push(dispatchServer);
    const dispatchAddress = await bind(dispatchServer);
    const DispatchClient = protoServices.dispatch.v1
      .DispatchService as unknown as TypedClientConstructor<DispatchRpcClient>;
    const dispatchClient = new DispatchClient(
      dispatchAddress,
      grpc.credentials.createInsecure(),
    );
    clients.push(dispatchClient);

    const tokenA = `Bearer ${randomUUID()}`;
    const tokenB = `Bearer ${randomUUID()}`;
    const metadataA = new grpc.Metadata();
    metadataA.set("authorization", tokenA);
    const metadataB = new grpc.Metadata();
    metadataB.set("authorization", tokenB);

    await Promise.all([
      assign(dispatchClient, "emergency-a", metadataA),
      assign(dispatchClient, "emergency-b", metadataB),
      assign(dispatchClient, "emergency-no-token", new grpc.Metadata()),
    ]);

    expect(received).toHaveLength(6);
    for (const emergencyId of ["emergency-a", "emergency-b"]) {
      const expectedToken = emergencyId === "emergency-a" ? tokenA : tokenB;
      expect(
        received
          .filter((entry) => entry.emergencyId === emergencyId)
          .map((entry) => [entry.method, entry.authorization]),
      ).toEqual([
        ["GetEmergency", [expectedToken]],
        ["UpdateEmergencyStatus", [expectedToken]],
      ]);
    }
    expect(
      received
        .filter((entry) => entry.emergencyId === "emergency-no-token")
        .map((entry) => [entry.method, entry.authorization]),
    ).toEqual([
      ["GetEmergency", []],
      ["UpdateEmergencyStatus", []],
    ]);
  });
});
