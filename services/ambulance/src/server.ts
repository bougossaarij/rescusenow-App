import * as grpc from "@grpc/grpc-js";
import { config } from "./config/env";
import { ambulanceProto } from "./grpc/loadProto";

const server = new grpc.Server();

// Les vraies méthodes seront branchées ici, une par une, à l'étape 7.6.
// Tant qu'elles ne le sont pas, le serveur répond « UNIMPLEMENTED ».
server.addService(ambulanceProto.AmbulanceService.service, {});

server.bindAsync(
  `${config.grpcHost}:${config.grpcPort}`,
  grpc.ServerCredentials.createInsecure(),
  (error, port) => {
    if (error) {
      console.error("Impossible de démarrer le serveur gRPC :", error.message);
      process.exit(1);
    }
    console.log(`Ambulance Service à l'écoute sur ${config.grpcHost}:${port}`);
  },
);

process.on("SIGINT", () => {
  console.log("Arrêt du service...");
  server.tryShutdown(() => process.exit(0));
});
