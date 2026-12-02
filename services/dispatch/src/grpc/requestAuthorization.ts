import { AsyncLocalStorage } from "node:async_hooks";
import * as grpc from "@grpc/grpc-js";

const authorizationContext = new AsyncLocalStorage<readonly string[]>();

export function withRequestAuthorization<T>(
  incomingMetadata: grpc.Metadata,
  operation: () => T,
): T {
  const authorizationValues: string[] = [];
  for (const value of incomingMetadata.get("authorization")) {
    if (typeof value !== "string") {
      authorizationValues.length = 0;
      break;
    }
    authorizationValues.push(value);
  }
  return authorizationContext.run(authorizationValues, operation);
}

export function createAuthorizationMetadata(): grpc.Metadata {
  const metadata = new grpc.Metadata();
  for (const value of authorizationContext.getStore() ?? []) {
    metadata.add("authorization", value);
  }
  return metadata;
}
