import path from "node:path";
import dotenv from "dotenv";

dotenv.config({ path: path.resolve(__dirname, "../../../../.env") });

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Variable d'environnement manquante : ${name}`);
  }
  return value;
}

export const config = {
  grpcHost: process.env.DISPATCH_GRPC_HOST ?? "localhost",
  grpcPort: Number(process.env.DISPATCH_GRPC_PORT ?? "50053"),
  protoDir:
    process.env.PROTO_PATH ?? path.resolve(__dirname, "../../../../proto"),
  emergencyServiceAddress:
    process.env.EMERGENCY_SERVICE_ADDR ?? "localhost:50051",
  ambulanceServiceAddress:
    process.env.AMBULANCE_SERVICE_ADDR ?? "localhost:50052",
  db: {
    host: process.env.DB_HOST ?? "localhost",
    port: Number(process.env.DB_PORT ?? "5433"),
    database: process.env.DB_NAME ?? "rescuenow",
    user: process.env.DB_USER ?? "rescuenow_app",
    password: required("DB_PASSWORD"),
  },
};
