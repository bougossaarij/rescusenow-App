import { createClient } from "@connectrpc/connect";
import { createGrpcWebTransport } from "@connectrpc/connect-web";
import type { Interceptor } from "@connectrpc/connect";
import { AmbulanceService } from "../gen/rescuenow/ambulance/v1/ambulance_pb";
import { AuthService } from "../gen/rescuenow/auth/v1/auth_pb";
import { DispatchService } from "../gen/rescuenow/dispatch/v1/dispatch_pb";
import { EmergencyService } from "../gen/rescuenow/emergency/v1/emergency_pb";
import { getAdminAccessToken } from "./adminSession";

// Toutes les requêtes passent par Envoy (gRPC-Web).
const adminAuthorization: Interceptor = (next) => async (request) => {
  const token = getAdminAccessToken();
  if (token && !request.header.has("authorization")) {
    request.header.set("authorization", `Bearer ${token}`);
  }
  return next(request);
};

const transport = createGrpcWebTransport({
  baseUrl: import.meta.env.VITE_API_URL ?? "http://localhost:8080",
  interceptors: [adminAuthorization],
});

export const ambulanceClient = createClient(AmbulanceService, transport);
export const authClient = createClient(AuthService, transport);
export const dispatchClient = createClient(DispatchService, transport);
export const emergencyClient = createClient(EmergencyService, transport);
