import * as grpc from "@grpc/grpc-js";
import { base, call, check, expectCode } from "./helpers";

const ambulance = {
  ambulanceId: "amb-1",
  plateNumber: "123 TUN 4567",
  crewName: "Equipe A",
};

async function main() {
  const id = (await call("createEmergency", base)).emergency.id;

  await expectCode(
    "Test 1 ASSIGNED sans ambulance",
    grpc.status.INVALID_ARGUMENT,
    call("updateEmergencyStatus", { id, newStatus: "EMERGENCY_STATUS_ASSIGNED" }, "DISPATCH")
  );
  await expectCode(
    "Test 2 saut REPORTED -> ON_THE_WAY",
    grpc.status.FAILED_PRECONDITION,
    call("updateEmergencyStatus", { id, newStatus: "EMERGENCY_STATUS_ON_THE_WAY" }, "DISPATCH")
  );

  const assigned = (
    await call("updateEmergencyStatus", {
      id,
      newStatus: "EMERGENCY_STATUS_ASSIGNED",
      ambulance,
    }, "DISPATCH")
  ).emergency;
  check(
    "Test 3 ASSIGNED avec ambulance",
    assigned.status === "EMERGENCY_STATUS_ASSIGNED" &&
      assigned.assignedAmbulance.ambulanceId === "amb-1" &&
      assigned.assignedAmbulance.plateNumber === "123 TUN 4567"
  );

  await expectCode(
    "Test 4 progression ambulance sans mapping fiable",
    grpc.status.PERMISSION_DENIED,
    call("updateEmergencyStatus", {
      id,
      newStatus: "EMERGENCY_STATUS_ON_THE_WAY",
    }, "AMBULANCE")
  );

  await expectCode(
    "Test 5 retour arriere ASSIGNED -> REPORTED",
    grpc.status.FAILED_PRECONDITION,
    call("updateEmergencyStatus", { id, newStatus: "EMERGENCY_STATUS_REPORTED" }, "DISPATCH")
  );
  await expectCode(
    "Test 7 statut non precise",
    grpc.status.INVALID_ARGUMENT,
    call("updateEmergencyStatus", { id, newStatus: "EMERGENCY_STATUS_UNSPECIFIED" }, "DISPATCH")
  );
  await expectCode(
    "Test 8 urgence inconnue",
    grpc.status.NOT_FOUND,
    call("updateEmergencyStatus", {
      id: "00000000-0000-0000-0000-000000000000",
      newStatus: "EMERGENCY_STATUS_ON_THE_WAY",
    }, "DISPATCH")
  );

  const final = (await call("getEmergency", { id })).emergency;
  check("Test 8 etat final", final.status === "EMERGENCY_STATUS_ASSIGNED");
}

main().catch((err) => console.error("Erreur du test :", err));

