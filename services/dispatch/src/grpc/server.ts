import * as grpc from "@grpc/grpc-js";
import { config } from "../config/env";
import { pool } from "../db/pool";
import { AssignmentRepository } from "../repositories/assignmentRepository";
import { DispatchService } from "../services/dispatchService";
import { GrpcAmbulanceClient } from "./clients/ambulanceClient";
import { GrpcEmergencyClient } from "./clients/emergencyClient";
import { createDispatchHandlers } from "./dispatchHandlers";
import { protoServices } from "./loadProto";

async function main(): Promise<void> {
  await pool.query("SELECT 1");

  const repository = new AssignmentRepository();
  const unresolved = await repository.listUnresolvedSagas();
  const inProgress = unresolved.filter((saga) => saga.state === "IN_PROGRESS");
  for (const saga of inProgress) {
    await repository.markSagaReconciliationRequired(
      saga.id,
      "Le service a redémarré pendant le saga; une réconciliation est requise",
    );
  }
  if (unresolved.length > 0) {
    console.warn(
      `${unresolved.length} saga(s) nécessitent une réconciliation; les affectations concernées restent bloquées`,
    );
  }

  const ambulance = new GrpcAmbulanceClient();
  const emergency = new GrpcEmergencyClient();
  const service = new DispatchService(repository, ambulance, emergency);
  const server = new grpc.Server();
  server.addService(
    protoServices.dispatch.v1.DispatchService.service,
    createDispatchHandlers(service),
  );

  const address = `${config.grpcHost}:${config.grpcPort}`;
  await new Promise<void>((resolve, reject) => {
    server.bindAsync(
      address,
      grpc.ServerCredentials.createInsecure(),
      (error, port) => {
        if (error) {
          reject(error);
          return;
        }
        console.log(`Dispatch Service à l'écoute sur ${config.grpcHost}:${port}`);
        resolve();
      },
    );
  });

  let shuttingDown = false;
  const shutdown = (signal: string) => {
    if (shuttingDown) {
      return;
    }
    shuttingDown = true;
    console.log(`Arrêt du Dispatch Service (${signal})...`);
    server.tryShutdown(() => {
      ambulance.close();
      emergency.close();
      void pool.end().then(
        () => process.exit(0),
        (error: unknown) => {
          console.error("Erreur lors de la fermeture des connexions :", error);
          process.exit(1);
        },
      );
    });
  };
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

main().catch(async (error: unknown) => {
  console.error("Démarrage impossible :", error);
  await pool.end();
  process.exit(1);
});
