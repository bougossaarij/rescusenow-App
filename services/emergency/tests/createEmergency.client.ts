import { base, callWithClient, createEmergencyClient } from "./helpers";

const client = createEmergencyClient(
  process.env.EMERGENCY_SERVICE_ADDR ?? "localhost:50051"
);

const requestBase = { ...base, description: "Test incendie" };

async function expectRefused(name: string, request: object) {
  try {
    await callWithClient(client, "createEmergency", request);
    console.log(`${name} : ECHEC (aurait du etre refuse)`);
  } catch (err: any) {
    console.log(`${name} : refuse OK (code ${err.code}) -> ${err.details}`);
  }
}

async function main() {
  const ok = await callWithClient(client, "createEmergency", requestBase);
  console.log("Test 1 (demande valide) : OK ->", ok.emergency.id, ok.emergency.status);

  await expectRefused("Test 2 (type non precise)", {
    ...requestBase,
    type: "EMERGENCY_TYPE_UNSPECIFIED",
  });
  await expectRefused("Test 3 (latitude impossible)", { ...requestBase, latitude: 200 });
  await expectRefused("Test 4 (citoyen falsifie)", { ...requestBase, citizenId: "spoofed-citizen" });
}

main().catch((err) => console.error("Erreur du test :", err));