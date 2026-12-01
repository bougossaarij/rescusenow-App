import * as path from "node:path";
import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";

const definition = protoLoader.loadSync(
  path.resolve(__dirname, "../../../proto/emergency.proto"),
  { longs: String, enums: String, defaults: true, oneofs: true }
);
const proto = grpc.loadPackageDefinition(definition) as any;
const client = new proto.rescuenow.emergency.v1.EmergencyService(
  "localhost:50051",
  grpc.credentials.createInsecure()
);

function createEmergency(request: object): Promise<any> {
  return new Promise((resolve, reject) => {
    client.createEmergency(request, (err: grpc.ServiceError | null, res: any) =>
      err ? reject(err) : resolve(res)
    );
  });
}

const base = {
  citizenId: "citizen-test",
  type: "EMERGENCY_TYPE_FIRE",
  description: "Test incendie",
  latitude: 36.8,
  longitude: 10.18,
};

async function expectRefused(name: string, request: object) {
  try {
    await createEmergency(request);
    console.log(`${name} : ECHEC (aurait du etre refuse)`);
  } catch (err: any) {
    console.log(`${name} : refuse OK (code ${err.code}) -> ${err.details}`);
  }
}

async function main() {
  const ok = await createEmergency(base);
  console.log("Test 1 (demande valide) : OK ->", ok.emergency.id, ok.emergency.status);

  await expectRefused("Test 2 (type non precise)", {
    ...base,
    type: "EMERGENCY_TYPE_UNSPECIFIED",
  });
  await expectRefused("Test 3 (latitude impossible)", { ...base, latitude: 200 });
  await expectRefused("Test 4 (citoyen vide)", { ...base, citizenId: "" });
}

main().catch((err) => console.error("Erreur du test :", err));