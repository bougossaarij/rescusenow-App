import * as path from "node:path";
import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import { AuthService } from "../authService";
import { JwtService } from "../jwtService";
import { createAuthInterceptor } from "./authInterceptor";
import { createAuthHandlers } from "./authHandlers";

const REPOSITORY_ROOT = path.resolve(__dirname, "../../../../");
const PROTO_ROOT = path.join(REPOSITORY_ROOT, "proto");
const PROTO_PATH = path.join(
  PROTO_ROOT,
  "rescuenow",
  "auth",
  "v1",
  "auth.proto"
);

export function startServer(
  port: number,
  auth: AuthService,
  jwtService: JwtService,
  host = "127.0.0.1"
): Promise<grpc.Server> {
  const definition = protoLoader.loadSync(PROTO_PATH, {
    includeDirs: [PROTO_ROOT],
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
  });
  const loaded = grpc.loadPackageDefinition(definition) as any;
  const service = loaded.rescuenow.auth.v1.AuthService.service;

  const server = new grpc.Server({
    interceptors: [createAuthInterceptor(jwtService)],
  });
  server.addService(service, createAuthHandlers(auth));

  return new Promise((resolve, reject) => {
    server.bindAsync(
      `${host}:${port}`,
      grpc.ServerCredentials.createInsecure(),
      (error) => (error ? reject(error) : resolve(server))
    );
  });
}
