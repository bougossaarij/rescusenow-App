import path from "node:path";
import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import { config } from "../config/env";

const packageDefinition = protoLoader.loadSync(
  path.join(
    config.protoDir,
    "rescuenow",
    "ambulance",
    "v1",
    "ambulance.proto",
  ),
  {
    keepCase: false, // plate_number devient plateNumber en JavaScript
    longs: String,
    enums: String, // les enums sont manipulés par leur nom (ex. AMBULANCE_STATUS_BUSY)
    defaults: true,
    oneofs: true,
    includeDirs: [config.protoDir], // permet d'importer common.proto
  },
);

type AmbulanceProtoPackage = {
  rescuenow: {
    ambulance: {
      v1: { AmbulanceService: grpc.ServiceClientConstructor };
    };
  };
};

const loaded = grpc.loadPackageDefinition(
  packageDefinition,
) as unknown as AmbulanceProtoPackage;

export const ambulanceProto = loaded.rescuenow.ambulance.v1;
