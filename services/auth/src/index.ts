import { readFile } from "node:fs/promises";
import * as path from "node:path";
import { AuthService } from "./authService";
import { config } from "./config";
import { ambulanceRegistrationRepository } from "./db/ambulanceRegistrationRepository";
import { pool } from "./db/pool";
import { userRepository } from "./db/userRepository";
import { startServer } from "./grpc/server";
import { JwtService } from "./jwtService";

async function main(): Promise<void> {
  await pool.query("SELECT 1");
  console.log("Connexion PostgreSQL Auth OK");
  const schemaPath = path.resolve(__dirname, "../db/schema.sql");
  await pool.query(await readFile(schemaPath, "utf8"));
  console.log("Schema Auth pret");

  const jwtService = new JwtService(
    config.jwtSecret,
    config.jwtRsaKeys?.publicKeys
  );
  const auth = new AuthService(
    userRepository,
    jwtService,
    ambulanceRegistrationRepository
  );
  const server = await startServer(
    config.port,
    auth,
    jwtService,
    config.grpcHost
  );
  console.log(
    `AuthService (gRPC) en ecoute sur ${config.grpcHost}:${config.port}`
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
      void pool.end().catch((shutdownError: unknown) => {
        console.error("Erreur pendant l'arret du service :", shutdownError);
        process.exitCode = 1;
      });
    });
  };
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}

main().catch((error: unknown) => {
  console.error("Erreur de demarrage AuthService :", error);
  process.exit(1);
});
