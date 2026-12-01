import path from "node:path";
import dotenv from "dotenv";

// Charge le .env de la racine du dépôt.
// Les variables déjà définies (par exemple dans Docker) ne sont pas écrasées.
dotenv.config({ path: path.resolve(__dirname, "../../../../.env") });

export const config = {
  grpcHost: process.env.AMBULANCE_GRPC_HOST ?? "localhost",
  grpcPort: Number(process.env.AMBULANCE_GRPC_PORT ?? "50052"),
  // Dossier des .proto : modifiable par variable d'environnement (utile avec Docker).
  protoDir:
    process.env.PROTO_PATH ?? path.resolve(__dirname, "../../../../proto"),
};
