import * as grpc from "@grpc/grpc-js";
import { config } from "../config/env";
import { pool } from "../db/pool";
import { ambulanceRepository } from "../repositories/ambulanceRepository";
import { AmbulanceService } from "../services/ambulanceService";
import { createAmbulanceHandlers } from "./ambulanceHandlers";
import { ambulanceProto } from "./loadProto";

async function main(): Promise<void> {
  // Échoue tout de suite, avec un message clair, si la base est injoignable.
  await pool.query("SELECT 1");

  const service = new AmbulanceService(ambulanceRepository);
  const server = new grpc.Server();
  server.addService(
    ambulanceProto.AmbulanceService.service,
    createAmbulanceHandlers(service),
  );

  const address = `${config.grpcHost}:${config.grpcPort}`;
  await new Promise<void>((resolve, reject) => {
    server.bindAsync(address, grpc.ServerCredentials.createInsecure(), (error, port) => {
      if (error) {
        reject(error);
        return;
      }
      console.log(`Ambulance Service à l'écoute sur ${config.grpcHost}:${port}`);
      resolve();
    });
  });

  process.on("SIGINT", () => {
    console.log("Arrêt du service...");
    server.tryShutdown(() => {
      void pool.end().then(() => process.exit(0));
    });
  });
}

main().catch((error) => {
  console.error("Démarrage impossible :", error);
  process.exit(1);
});
