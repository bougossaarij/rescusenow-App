import * as path from "node:path";
import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";

const PROTO_ROOT = path.resolve(__dirname, "../../../../proto");
const PROTO_PATH = path.join(
  PROTO_ROOT,
  "rescuenow",
  "ambulance",
  "v1",
  "ambulance.proto"
);

function isGrpcObject(value: unknown): value is grpc.GrpcObject {
  return typeof value === "object" && value !== null && !("format" in value);
}

export function startServer(port: number): Promise<grpc.Server> {
  const definition = protoLoader.loadSync(PROTO_PATH, {
    includeDirs: [PROTO_ROOT],
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
  });
  const loaded = grpc.loadPackageDefinition(definition);
  const rescuenow = loaded["rescuenow"];
  const ambulance = isGrpcObject(rescuenow) ? rescuenow["ambulance"] : undefined;
  const v1 = isGrpcObject(ambulance) ? ambulance["v1"] : undefined;
  const serviceConstructor = isGrpcObject(v1)
    ? v1["AmbulanceService"]
    : undefined;
  if (typeof serviceConstructor !== "function") {
    throw new Error("AmbulanceService introuvable dans ambulance.proto");
  }
  const service = (serviceConstructor as grpc.ServiceClientConstructor).service;

  const server = new grpc.Server();
  server.addService(service, {});

  return new Promise((resolve, reject) => {
    server.bindAsync(
      `0.0.0.0:${port}`,
      grpc.ServerCredentials.createInsecure(),
      (err) => (err ? reject(err) : resolve(server))
    );
  });
}
