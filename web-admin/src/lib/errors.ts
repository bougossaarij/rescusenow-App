import { ConnectError } from "@connectrpc/connect";

// Message d'erreur renvoyé par le service (sans le préfixe technique).
export function errorMessage(error: unknown): string {
  return ConnectError.from(error).rawMessage;
}
