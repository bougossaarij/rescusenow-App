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
    call("updateEmergencyStatus", { id, newStatus: "EMERGENCY_STATUS_ASSIGNED" })
  );
  await expectCode(
    "Test 2 saut REPORTED -> ON_THE_WAY",
    grpc.status.FAILED_PRECONDITION,
    call("updateEmergencyStatus", { id, newStatus: "EMERGENCY_STATUS_ON_THE_WAY" })
  );

  const assigned = (
    await call("updateEmergencyStatus", {
      id,
      newStatus: "EMERGENCY_STATUS_ASSIGNED",
      ambulance,
    })
  ).emergency;
  check(
    "Test 3 ASSIGNED avec ambulance",
    assigned.status === "EMERGENCY_STATUS_ASSIGNED" &&
      assigned.assignedAmbulance.ambulanceId === "amb-1" &&
      assigned.assignedAmbulance.plateNumber === "123 TUN 4567"
  );

  const onTheWay = (
    await call("updateEmergencyStatus", {
      id,
      newStatus: "EMERGENCY_STATUS_ON_THE_WAY",
    })
  ).emergency;
  check(
    "Test 4 ON_THE_WAY (ambulance conservee)",
    onTheWay.status === "EMERGENCY_STATUS_ON_THE_WAY" &&
      onTheWay.assignedAmbulance.ambulanceId === "amb-1"
  );

  const resolved = (
    await call("updateEmergencyStatus", {
      id,
      newStatus: "EMERGENCY_STATUS_RESOLVED",
    })
  ).emergency;
  check("Test 5 RESOLVED", resolved.status === "EMERGENCY_STATUS_RESOLVED");

  await expectCode(
    "Test 6 retour arriere RESOLVED -> REPORTED",
    grpc.status.FAILED_PRECONDITION,
    call("updateEmergencyStatus", { id, newStatus: "EMERGENCY_STATUS_REPORTED" })
  );
  await expectCode(
    "Test 7 statut non precise",
    grpc.status.INVALID_ARGUMENT,
    call("updateEmergencyStatus", { id, newStatus: "EMERGENCY_STATUS_UNSPECIFIED" })
  );
  await expectCode(
    "Test 8 urgence inconnue",
    grpc.status.NOT_FOUND,
    call("updateEmergencyStatus", {
      id: "00000000-0000-0000-0000-000000000000",
      newStatus: "EMERGENCY_STATUS_ON_THE_WAY",
    })
  );

  const final = (await call("getEmergency", { id })).emergency;
  check("Test 9 lecture finale", final.status === "EMERGENCY_STATUS_RESOLVED");
}

main().catch((err) => console.error("Erreur du test :", err));

