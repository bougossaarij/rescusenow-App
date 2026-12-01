import * as grpc from "@grpc/grpc-js";
import type { Location } from "../domain/ambulance";
import { InvalidArgumentError } from "../domain/error";
import type { AmbulanceService } from "../services/ambulanceService";
import { toGrpcError } from "./errors";
import { parseStatus, parseStatusFilter, toProtoAmbulance } from "./mappers";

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
type UpdateAmbulanceRequest = {
  id: string;
  name: string;
  plateNumber: string;
  crewName: string;
};
type DeleteAmbulanceRequest = { id: string };
type UpdateAmbulanceStatusRequest = { id: string; newStatus: string };
type UpdateAmbulanceLocationRequest = { id: string; location: Location | null };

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

    UpdateAmbulance: unary(async (request: UpdateAmbulanceRequest) => ({
      ambulance: toProtoAmbulance(
        await service.updateAmbulance(request.id, {
          name: request.name,
          plateNumber: request.plateNumber,
          crewName: request.crewName,
        }),
      ),
    })),

    // Réponse vide (google.protobuf.Empty) : il n'y a rien à renvoyer.
    DeleteAmbulance: unary(async (request: DeleteAmbulanceRequest) => {
      await service.deleteAmbulance(request.id);
      return {};
    }),

    UpdateAmbulanceStatus: unary(async (request: UpdateAmbulanceStatusRequest) => ({
      ambulance: toProtoAmbulance(
        await service.updateAmbulanceStatus(
          request.id,
          parseStatus(request.newStatus),
        ),
      ),
    })),

    UpdateAmbulanceLocation: unary(async (request: UpdateAmbulanceLocationRequest) => {
      if (!request.location) {
        throw new InvalidArgumentError("location est obligatoire");
      }
      return {
        ambulance: toProtoAmbulance(
          await service.updateAmbulanceLocation(request.id, request.location),
        ),
      };
    }),
  };
}
