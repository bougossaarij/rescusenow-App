import * as grpc from "@grpc/grpc-js";
import type { Location } from "../domain/ambulance";
import type { AmbulanceService } from "../services/ambulanceService";
import { toGrpcError } from "./errors";
import { parseStatusFilter, toProtoAmbulance } from "./mappers";

// Enveloppe commune : appelle le service, répond, ou traduit l'erreur.
function unary<Req, Res>(
  handler: (request: Req) => Promise<Res>,
): grpc.handleUnaryCall<Req, Res> {
  return (call, callback) => {
    handler(call.request).then(
      (response) => callback(null, response),
      (error) => callback(toGrpcError(error)),
    );
  };
}

type CreateAmbulanceRequest = {
  name: string;
  plateNumber: string;
  crewName: string;
  location: Location | null;
};
type GetAmbulanceByIdRequest = { id: string };
type ListAmbulancesRequest = { statusFilter: string };

export function createAmbulanceHandlers(
  service: AmbulanceService,
): grpc.UntypedServiceImplementation {
  return {
    CreateAmbulance: unary(async (request: CreateAmbulanceRequest) => ({
      ambulance: toProtoAmbulance(
        await service.createAmbulance({
          name: request.name,
          plateNumber: request.plateNumber,
          crewName: request.crewName,
          location: request.location,
        }),
      ),
    })),

    GetAmbulanceById: unary(async (request: GetAmbulanceByIdRequest) => ({
      ambulance: toProtoAmbulance(await service.getAmbulanceById(request.id)),
    })),

    ListAmbulances: unary(async (request: ListAmbulancesRequest) => {
      const ambulances = await service.listAmbulances(
        parseStatusFilter(request.statusFilter),
      );
      return { ambulances: ambulances.map(toProtoAmbulance) };
    }),

    GetAvailableAmbulances: unary(async () => {
      const ambulances = await service.getAvailableAmbulances();
      return { ambulances: ambulances.map(toProtoAmbulance) };
    }),

    // UpdateAmbulance, DeleteAmbulance, UpdateAmbulanceStatus et
    // UpdateAmbulanceLocation seront ajoutées dans la suite de l'étape 7.6.
  };
}
