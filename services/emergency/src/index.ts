import { config } from "./config";
import { pool } from "./db/pool";
import { startServer } from "./grpc/server";

async function main() {
  await pool.query("SELECT 1");
  console.log("Connexion PostgreSQL OK");
  await startServer(config.port);
  console.log(`Emergency Service (gRPC) en ecoute sur le port ${config.port}`);
}

main().catch((err) => {
  console.error("Erreur de demarrage :", err);
  process.exit(1);
});