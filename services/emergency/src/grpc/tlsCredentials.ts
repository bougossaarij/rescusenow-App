import { readFileSync } from "node:fs";
import * as grpc from "@grpc/grpc-js";

export function createEmergencyServerCredentials(
  certificatePath: string,
  privateKeyPath: string
): grpc.ServerCredentials {
  return grpc.ServerCredentials.createSsl(
    null,
    [
      {
        cert_chain: readFileSync(certificatePath),
        private_key: readFileSync(privateKeyPath),
      },
    ],
    false
  );
}
