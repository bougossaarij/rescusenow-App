import { readFile } from "node:fs/promises";
import * as path from "node:path";
import { config } from "./config";
import { pool } from "./db/pool";
import { startEmergencyEventListener } from "./events/emergencyEventHub";
import { startServer } from "./grpc/server";
import { createEmergencyJwtVerifier } from "./security/jwt";

async function main() {
  await pool.query("SELECT 1");
  console.log("Connexion PostgreSQL OK");
  const schemaPath = path.resolve(__dirname, "../db/schema.sql");
  await pool.query(await readFile(schemaPath, "utf8"));
  console.log("Schema Emergency pret");
  const jwtVerifier = createEmergencyJwtVerifier(config.jwt);
  const stopEmergencyEventListener = await startEmergencyEventListener();
  const server = await startServer(
    config.port,
    jwtVerifier,
    config.grpcHost
  );
  console.log(
    `Emergency Service (gRPC) en ecoute sur ${config.grpcHost}:${config.port}`
  );

  let shuttingDown = false;
  const shutdown = () => {
    if (shuttingDown) {
      return;
    }
    shuttingDown = true;
    const forceShutdownTimer = setTimeout(() => server.forceShutdown(), 5000);
    server.tryShutdown((error) => {
      clearTimeout(forceShutdownTimer);
      if (error) {
        console.error("Erreur pendant l'arret du serveur gRPC :", error);
        server.forceShutdown();
      }
      void stopEmergencyEventListener()
        .then(() => pool.end())
        .catch((shutdownError: unknown) => {
          console.error("Erreur pendant l'arret du service :", shutdownError);
          process.exitCode = 1;
        });
    });
  };
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}

main().catch((err: unknown) => {
  console.error("Erreur de demarrage :", err);
  process.exit(1);
});