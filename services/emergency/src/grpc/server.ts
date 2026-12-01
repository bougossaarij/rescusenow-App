import * as path from "node:path";
import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import { emergencyHandlers } from "./emergencyHandlers";

const PROTO_PATH = path.resolve(__dirname, "../../../../proto/emergency.proto");

export function startServer(port: number): Promise<grpc.Server> {
  const definition = protoLoader.loadSync(PROTO_PATH, {
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
  });
  const loaded = grpc.loadPackageDefinition(definition) as any;
  const service = loaded.rescuenow.emergency.v1.EmergencyService.service;

  const server = new grpc.Server();
  server.addService(service, emergencyHandlers);

  return new Promise((resolve, reject) => {
    server.bindAsync(
      `0.0.0.0:${port}`,
      grpc.ServerCredentials.createInsecure(),
      (err) => (err ? reject(err) : resolve(server))
    );
  });
}