import * as path from "node:path";
import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import * as emergencyRepository from "../db/emergencyRepository";
import { subscribeToEmergency } from "../events/emergencyEventHub";
import { createEmergencyAuthInterceptor } from "../security/jwt";
import type { JwtVerifier } from "@rescusenow/security";
import { createEmergencyHandlers } from "./emergencyHandlers";

const PROTO_PATH = path.resolve(
  __dirname,
  "../../../../proto/rescuenow/emergency/v1/emergency.proto"
);

export function startServer(
  port: number,
  jwtVerifier: JwtVerifier,
  host = "127.0.0.1"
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

  return new Promise((resolve, reject) => {
    server.bindAsync(
      `${host}:${port}`,
      grpc.ServerCredentials.createInsecure(),
      (err) => (err ? reject(err) : resolve(server))
    );
  });
}