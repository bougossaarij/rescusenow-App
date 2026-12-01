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

function call(method: string, request: object): Promise<any> {
  return new Promise((resolve, reject) => {
    client[method](request, (err: grpc.ServiceError | null, res: any) =>
      err ? reject(err) : resolve(res)
    );
  });
}

function check(name: string, condition: boolean) {
  console.log(`${name} : ${condition ? "OK" : "ECHEC"}`);
}

async function expectCode(name: string, code: number, request: Promise<any>) {
  try {
    await request;
    console.log(`${name} : ECHEC (aurait du etre refuse)`);
  } catch (err: any) {
    check(`${name} (code ${err.code})`, err.code === code);
  }
}

const base = {
  citizenId: "citizen-test",
  type: "EMERGENCY_TYPE_FIRE",
  description: "Test lecture",
  latitude: 36.8,
  longitude: 10.18,
};

async function main() {
  const a = (await call("createEmergency", base)).emergency;
  const b = (
    await call("createEmergency", { ...base, type: "EMERGENCY_TYPE_ACCIDENT" })
  ).emergency;

  const got = (await call("getEmergency", { id: a.id })).emergency;
  check(
    "Test 1 getEmergency (bonne urgence)",
    got.id === a.id &&
      got.type === "EMERGENCY_TYPE_FIRE" &&
      got.status === "EMERGENCY_STATUS_REPORTED"
  );
  await expectCode(
    "Test 2 getEmergency (inconnue)",
    grpc.status.NOT_FOUND,
    call("getEmergency", { id: "00000000-0000-0000-0000-000000000000" })
  );
  await expectCode(
    "Test 3 getEmergency (identifiant invalide)",
    grpc.status.INVALID_ARGUMENT,
    call("getEmergency", { id: "abc" })
  );

  const all = (await call("listEmergencies", {})).emergencies;
  check(
    "Test 4 listEmergencies (toutes)",
    all.some((e: any) => e.id === a.id) && all.some((e: any) => e.id === b.id)
  );

  const reported = (
    await call("listEmergencies", { statusFilter: "EMERGENCY_STATUS_REPORTED" })
  ).emergencies;
  check(
    "Test 5 filtre REPORTED",
    reported.length >= 2 &&
      reported.every((e: any) => e.status === "EMERGENCY_STATUS_REPORTED")
  );

  const resolved = (
    await call("listEmergencies", { statusFilter: "EMERGENCY_STATUS_RESOLVED" })
  ).emergencies;
  check(
    "Test 6 filtre RESOLVED (aucune de mes urgences)",
    resolved.every((e: any) => e.status === "EMERGENCY_STATUS_RESOLVED") &&
      !resolved.some((e: any) => e.id === a.id)
  );
}

main().catch((err) => console.error("Erreur du test :", err));