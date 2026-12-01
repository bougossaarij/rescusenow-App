import * as grpc from "@grpc/grpc-js";
import { config } from "../src/config/env";
import { ambulanceProto } from "../src/grpc/loadProto";

const client = new ambulanceProto.AmbulanceService(
  `localhost:${config.grpcPort}`,
  grpc.credentials.createInsecure(),
);

client.GetAvailableAmbulances({}, (err: grpc.ServiceError | null, res: unknown) => {
  if (err && err.code === grpc.status.UNIMPLEMENTED) {
    console.log("OK : le serveur répond (UNIMPLEMENTED), le contrat est bien chargé.");
  } else {
    console.log("Résultat inattendu :", err ?? res);
    process.exitCode = 1;
  }
  client.close();
});
