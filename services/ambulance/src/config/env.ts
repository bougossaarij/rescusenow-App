import path from "node:path";
import dotenv from "dotenv";

// Charge le .env de la racine du dépôt.
// Les variables déjà définies (par exemple dans Docker) ne sont pas écrasées.
dotenv.config({ path: path.resolve(__dirname, "../../../../.env") });

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Variable d'environnement manquante : ${name}`);
  }
  return value;
}

export const config = {
  grpcHost: process.env.AMBULANCE_GRPC_HOST ?? "localhost",
  grpcPort: Number(process.env.AMBULANCE_GRPC_PORT ?? "50052"),
  // Dossier des .proto : modifiable par variable d'environnement (utile avec Docker).
  protoDir:
    process.env.PROTO_PATH ?? path.resolve(__dirname, "../../../../proto"),
  db: {
    host: process.env.DB_HOST ?? "localhost",
    port: Number(process.env.DB_PORT ?? "5433"),
    database: process.env.DB_NAME ?? "rescuenow",
    user: process.env.DB_USER ?? "rescuenow_app",
    password: required("DB_PASSWORD"),
  },
};
