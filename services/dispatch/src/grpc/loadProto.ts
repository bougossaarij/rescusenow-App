import path from "node:path";
import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import { config } from "../config/env";

const packageDefinition = protoLoader.loadSync(
  [
    path.join(config.protoDir, "rescuenow", "ambulance", "v1", "ambulance.proto"),
    path.join(config.protoDir, "rescuenow", "emergency", "v1", "emergency.proto"),
    path.join(config.protoDir, "rescuenow", "dispatch", "v1", "dispatch.proto"),
  ],
  {
    keepCase: false,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
    includeDirs: [config.protoDir],
  },
);

interface LoadedPackages {
  rescuenow: {
    ambulance: {
      v1: { AmbulanceService: grpc.ServiceClientConstructor };
    };
    emergency: {
      v1: { EmergencyService: grpc.ServiceClientConstructor };
    };
    dispatch: {
      v1: { DispatchService: grpc.ServiceClientConstructor };
    };
  };
}

const loaded = grpc.loadPackageDefinition(
  packageDefinition,
) as unknown as LoadedPackages;

export const protoServices = loaded.rescuenow;
