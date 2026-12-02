import * as path from "node:path";
import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import { config } from "../config";
import * as emergencyRepository from "../db/emergencyRepository";
import { subscribeToEmergency } from "../events/emergencyEventHub";
import { createEmergencyAuthInterceptor } from "../security/jwt";
import type { JwtVerifier } from "@rescusenow/security";
import { createEmergencyHandlers } from "./emergencyHandlers";
import { createEmergencyServerCredentials } from "./tlsCredentials";

const PROTO_PATH = path.resolve(
  __dirname,
  "../../../../proto/rescuenow/emergency/v1/emergency.proto"
);

export function startServer(
  port: number,
  jwtVerifier: JwtVerifier
): Promise<grpc.Server> {
  const definition = protoLoader.loadSync(PROTO_PATH, {
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
  });
  const loaded = grpc.loadPackageDefinition(definition) as any;
  const service = loaded.rescuenow.emergency.v1.EmergencyService.service;

  const server = new grpc.Server({
    interceptors: [createEmergencyAuthInterceptor(jwtVerifier)],
  });
  server.addService(
    service,
    createEmergencyHandlers({
      ...emergencyRepository,
      subscribeToEmergency,
    })
  );

  const serverCredentials = createEmergencyServerCredentials(
    config.grpcTls.certificatePath,
    config.grpcTls.privateKeyPath
  );

  return new Promise((resolve, reject) => {
    server.bindAsync(
      `0.0.0.0:${port}`,
      serverCredentials,
      (err) => (err ? reject(err) : resolve(server))
    );
  });
}