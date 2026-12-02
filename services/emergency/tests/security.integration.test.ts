import assert from "node:assert/strict";
import { createHmac, generateKeyPairSync, sign } from "node:crypto";
import { readFileSync } from "node:fs";
import { before, test } from "node:test";
import * as path from "node:path";
import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import {
  Emergency,
  NewEmergency,
} from "../src/domain/emergency";
import {
  createEmergencyHandlers,
  type EmergencyHandlerDependencies,
} from "../src/grpc/emergencyHandlers";
import { createEmergencyServerCredentials } from "../src/grpc/tlsCredentials";
import {
  createEmergencyAuthInterceptor,
  createEmergencyJwtVerifier,
  EMERGENCY_METHOD_POLICIES,
} from "../src/security/jwt";

const HS256_SECRET = "unit-test-secret-with-at-least-32-bytes";
const CITIZEN_A = "10000000-0000-4000-8000-000000000001";
const CITIZEN_B = "10000000-0000-4000-8000-000000000002";
const DISPATCH_ID = "10000000-0000-4000-8000-000000000003";
const AMBULANCE_ID = "10000000-0000-4000-8000-000000000004";
const ADMIN_ID = "10000000-0000-4000-8000-000000000005";
const RSA_KEY_ID = "memory-only-test-key";
const rsaPair = generateKeyPairSync("rsa", { modulusLength: 3072 });
const rsaPublicKey = rsaPair.publicKey.export({
  type: "spki",
  format: "pem",
}).toString();

interface Fixture {
  client: any;
  address: string;
  server: grpc.Server;
  emergencies: Map<string, Emergency>;
  addEmergency(data: NewEmergency): Emergency;
}

interface FixtureTransport {
  serverCredentials?: grpc.ServerCredentials;
  clientCredentials?: grpc.ChannelCredentials;
  clientOptions?: Record<string, string>;
}

function issueToken(
  userId: string,
  role: "CITIZEN" | "DISPATCH" | "AMBULANCE" | "ADMIN",
  algorithm: "HS256" | "RS256" = "HS256",
  kid = RSA_KEY_ID,
  expired = false
): string {
  const now = Math.floor(Date.now() / 1000);
  const header = {
    alg: algorithm,
    typ: "JWT",
    ...(algorithm === "RS256" ? { kid } : {}),
  };
  const payload = {
    sub: userId,
    email: `${role.toLowerCase()}@example.test`,
    role,
    iss: "rescuenow-auth",
    iat: now,
    exp: expired ? now - 1 : now + 600,
  };
  const signingInput = [
    Buffer.from(JSON.stringify(header)).toString("base64url"),
    Buffer.from(JSON.stringify(payload)).toString("base64url"),
  ].join(".");
  const signature =
    algorithm === "HS256"
      ? createHmac("sha256", HS256_SECRET)
          .update(signingInput)
          .digest("base64url")
      : sign("RSA-SHA256", Buffer.from(signingInput), rsaPair.privateKey)
          .toString("base64url");
  return `${signingInput}.${signature}`;
}

function authMetadata(token?: string, extraRole?: string): grpc.Metadata {
  const metadata = new grpc.Metadata();
  if (token) {
    metadata.set("authorization", `Bearer ${token}`);
  }
  if (extraRole) {
    metadata.set("x-role", extraRole);
  }
  return metadata;
}

function rpc(
  client: any,
  method: string,
  request: object,
  token?: string,
  extraRole?: string
): Promise<any> {
  return new Promise((resolve, reject) => {
    client[method](
      request,
      authMetadata(token, extraRole),
      (error: grpc.ServiceError | null, response: any) =>
        error ? reject(error) : resolve(response)
    );
  });
}

function createFixture(transport: FixtureTransport = {}): Promise<Fixture> {
  let emergencySequence = 0;
  const emergencies = new Map<string, Emergency>();
  const listeners = new Map<string, Set<(emergency: Emergency) => void>>();
  const addEmergency = (data: NewEmergency): Emergency => {
    emergencySequence += 1;
    const emergency: Emergency = {
      ...data,
      id: `20000000-0000-4000-8000-${emergencySequence
        .toString()
        .padStart(12, "0")}`,
      status: "REPORTED",
      reportedAt: new Date(),
      ambulance: null,
    };
    emergencies.set(emergency.id, emergency);
    return emergency;
  };
  const verifier = createEmergencyJwtVerifier({
    issuer: "rescuenow-auth",
    hs256Secret: HS256_SECRET,
    rs256PublicKeys: { [RSA_KEY_ID]: rsaPublicKey },
  });
  const serviceDefinition = protoLoader.loadSync(
    path.resolve(
      __dirname,
      "../../../proto/rescuenow/emergency/v1/emergency.proto"
    ),
    { longs: String, enums: String, defaults: true, oneofs: true }
  );
  const proto = grpc.loadPackageDefinition(serviceDefinition) as any;
  const service = proto.rescuenow.emergency.v1.EmergencyService.service;
  const server = new grpc.Server({
    interceptors: [createEmergencyAuthInterceptor(verifier)],
  });
  const dependencies: EmergencyHandlerDependencies = {
    insertEmergency: async (data) => addEmergency(data),
    findEmergencyById: async (id) => emergencies.get(id) ?? null,
    findEmergencies: async (status, citizenId) =>
      [...emergencies.values()].filter(
        (emergency) =>
          (status === null || emergency.status === status) &&
          (citizenId === undefined || emergency.citizenId === citizenId)
      ),
    updateStatus: async (id, expectedStatus, newStatus, ambulance) => {
      const current = emergencies.get(id);
      if (!current || current.status !== expectedStatus) {
        return null;
      }
      const updated = { ...current, status: newStatus, ambulance };
      emergencies.set(id, updated);
      for (const listener of listeners.get(id) ?? []) {
        listener(updated);
      }
      return updated;
    },
    subscribeToEmergency: (id, listener) => {
      const emergencyListeners = listeners.get(id) ?? new Set();
      emergencyListeners.add(listener);
      listeners.set(id, emergencyListeners);
      return () => {
        emergencyListeners.delete(listener);
        if (emergencyListeners.size === 0) {
          listeners.delete(id);
        }
      };
    },
  };
  server.addService(service, createEmergencyHandlers(dependencies));

  return new Promise((resolve, reject) => {
    server.bindAsync(
      "127.0.0.1:0",
      transport.serverCredentials ?? grpc.ServerCredentials.createInsecure(),
      (error, port) => {
        if (error) {
          reject(error);
          return;
        }
        const address = `127.0.0.1:${port}`;
        const client = new proto.rescuenow.emergency.v1.EmergencyService(
          address,
          transport.clientCredentials ?? grpc.credentials.createInsecure(),
          transport.clientOptions
        );
        resolve({ client, address, server, emergencies, addEmergency });
      }
    );
  });
}

function shutdown(fixture: Fixture): Promise<void> {
  fixture.client.close();
  return new Promise((resolve, reject) => {
    fixture.server.tryShutdown((error) =>
      error ? reject(error) : resolve()
    );
  });
}

function sampleEmergency(citizenId: string): NewEmergency {
  return {
    citizenId,
    type: "FIRE",
    description: "Test incident",
    latitude: 36.8,
    longitude: 10.18,
  };
}

function expectStatus(
  request: Promise<unknown>,
  expectedCode: grpc.status
): Promise<void> {
  return assert.rejects(request, (error: unknown) => {
    assert.ok(error instanceof Error);
    assert.equal("code" in error ? error.code : undefined, expectedCode);
    return true;
  });
}

function nextStreamItem(stream: grpc.ClientReadableStream<any>): Promise<any> {
  return new Promise((resolve, reject) => {
    const onData = (item: any) => {
      stream.removeListener("error", onError);
      resolve(item.emergency);
    };
    const onError = (error: Error) => {
      stream.removeListener("data", onData);
      reject(error);
    };
    stream.once("data", onData);
    stream.once("error", onError);
  });
}

before(() => {
  assert.deepEqual(Object.keys(EMERGENCY_METHOD_POLICIES).sort(), [
    "/rescuenow.emergency.v1.EmergencyService/CreateEmergency",
    "/rescuenow.emergency.v1.EmergencyService/GetEmergency",
    "/rescuenow.emergency.v1.EmergencyService/ListEmergencies",
    "/rescuenow.emergency.v1.EmergencyService/UpdateEmergencyStatus",
    "/rescuenow.emergency.v1.EmergencyService/WatchEmergencies",
  ]);
});

test("HS256 et RS256 passent; token absent, invalide ou kid inconnu refusé", async (t) => {
  const fixture = await createFixture();
  t.after(() => shutdown(fixture));

  const citizenHs = issueToken(CITIZEN_A, "CITIZEN");
  const citizenRs = issueToken(CITIZEN_A, "CITIZEN", "RS256");
  assert.deepEqual(
    (await rpc(fixture.client, "listEmergencies", {}, citizenHs)).emergencies,
    []
  );
  assert.deepEqual(
    (await rpc(fixture.client, "listEmergencies", {}, citizenRs)).emergencies,
    []
  );
  await expectStatus(
    rpc(fixture.client, "listEmergencies", {}),
    grpc.status.UNAUTHENTICATED
  );
  await expectStatus(
    rpc(fixture.client, "listEmergencies", {}, "not-a-jwt"),
    grpc.status.UNAUTHENTICATED
  );
  await expectStatus(
    rpc(
      fixture.client,
      "listEmergencies",
      {},
      issueToken(CITIZEN_A, "CITIZEN", "HS256", RSA_KEY_ID, true)
    ),
    grpc.status.UNAUTHENTICATED
  );
  await expectStatus(
    rpc(
      fixture.client,
      "listEmergencies",
      {},
      issueToken(CITIZEN_A, "CITIZEN", "RS256", "unknown-kid")
    ),
    grpc.status.UNAUTHENTICATED
  );
});

test("identité citoyenne dérivée du Principal et accès limité à ses urgences", async (t) => {
  const fixture = await createFixture();
  t.after(() => shutdown(fixture));

  const citizenAToken = issueToken(CITIZEN_A, "CITIZEN");
  const created = (
    await rpc(
      fixture.client,
      "createEmergency",
      {
        ...sampleEmergency("spoofed-user-id"),
        type: "EMERGENCY_TYPE_FIRE",
        citizenId: CITIZEN_B,
      },
      citizenAToken
    )
  ).emergency;
  assert.equal(fixture.emergencies.get(created.id)?.citizenId, CITIZEN_A);
  await expectStatus(
    rpc(
      fixture.client,
      "getEmergency",
      { id: created.id },
      issueToken(CITIZEN_B, "CITIZEN")
    ),
    grpc.status.PERMISSION_DENIED
  );
  const ownList = await rpc(
    fixture.client,
    "listEmergencies",
    {},
    issueToken(CITIZEN_A, "CITIZEN")
  );
  const otherList = await rpc(
    fixture.client,
    "listEmergencies",
    {},
    issueToken(CITIZEN_B, "CITIZEN")
  );
  assert.deepEqual(ownList.emergencies.map((item: any) => item.id), [
    created.id,
  ]);
  assert.deepEqual(otherList.emergencies, []);
  const dispatchList = await rpc(
    fixture.client,
    "listEmergencies",
    {},
    issueToken(DISPATCH_ID, "DISPATCH")
  );
  assert.ok(
    dispatchList.emergencies.some((item: any) => item.id === created.id)
  );
  const adminRead = await rpc(
    fixture.client,
    "getEmergency",
    { id: created.id },
    issueToken(ADMIN_ID, "ADMIN")
  );
  assert.equal(adminRead.emergency.id, created.id);
  await expectStatus(
    rpc(
      fixture.client,
      "listEmergencies",
      {},
      issueToken(AMBULANCE_ID, "AMBULANCE")
    ),
    grpc.status.PERMISSION_DENIED
  );
});

test("seul DISPATCH assigne; progression AMBULANCE refusée sans mapping vérifiable", async (t) => {
  const fixture = await createFixture();
  t.after(() => shutdown(fixture));

  const reported = fixture.addEmergency(sampleEmergency(CITIZEN_A));
  const dispatchToken = issueToken(DISPATCH_ID, "DISPATCH");
  const assigned = (
    await rpc(
      fixture.client,
      "updateEmergencyStatus",
      {
        id: reported.id,
        newStatus: "EMERGENCY_STATUS_ASSIGNED",
        ambulance: {
          ambulanceId: AMBULANCE_ID,
          plateNumber: "TEST-001",
          crewName: "Test crew",
        },
      },
      dispatchToken
    )
  ).emergency;
  assert.equal(assigned.status, "EMERGENCY_STATUS_ASSIGNED");
  assert.equal(assigned.assignedAmbulance.ambulanceId, AMBULANCE_ID);

  await expectStatus(
    rpc(
      fixture.client,
      "updateEmergencyStatus",
      {
        id: reported.id,
        newStatus: "EMERGENCY_STATUS_ON_THE_WAY",
      },
      issueToken(AMBULANCE_ID, "AMBULANCE")
    ),
    grpc.status.PERMISSION_DENIED
  );
  await expectStatus(
    rpc(
      fixture.client,
      "updateEmergencyStatus",
      { id: reported.id, newStatus: "EMERGENCY_STATUS_RESOLVED" },
      dispatchToken
    ),
    grpc.status.FAILED_PRECONDITION
  );
  await expectStatus(
    rpc(
      fixture.client,
      "updateEmergencyStatus",
      {
        id: reported.id,
        newStatus: "EMERGENCY_STATUS_ON_THE_WAY",
      },
      dispatchToken
    ),
    grpc.status.PERMISSION_DENIED
  );
  await expectStatus(
    rpc(
      fixture.client,
      "updateEmergencyStatus",
      { id: reported.id, newStatus: "EMERGENCY_STATUS_RESOLVED" },
      issueToken(ADMIN_ID, "ADMIN")
    ),
    grpc.status.PERMISSION_DENIED
  );
});

test("les streams sont authentifiés, filtrés par propriétaire et conservent les notifications", async (t) => {
  const fixture = await createFixture();
  t.after(() => shutdown(fixture));

  const emergency = fixture.addEmergency(sampleEmergency(CITIZEN_A));
  const ownStream = fixture.client.watchEmergencies(
    { emergencyId: emergency.id },
    authMetadata(issueToken(CITIZEN_A, "CITIZEN"))
  );
  const initial = await nextStreamItem(ownStream);
  assert.equal(initial.id, emergency.id);
  assert.equal(initial.status, "EMERGENCY_STATUS_REPORTED");

  const assignedEvent = nextStreamItem(ownStream);
  await rpc(
    fixture.client,
    "updateEmergencyStatus",
    {
      id: emergency.id,
      newStatus: "EMERGENCY_STATUS_ASSIGNED",
      ambulance: {
        ambulanceId: AMBULANCE_ID,
        plateNumber: "TEST-002",
        crewName: "Test crew",
      },
    },
    issueToken(DISPATCH_ID, "DISPATCH")
  );
  assert.equal(
    (await assignedEvent).status,
    "EMERGENCY_STATUS_ASSIGNED"
  );
  ownStream.on("error", () => {});
  ownStream.cancel();

  const foreignStream = fixture.client.watchEmergencies(
    { emergencyId: emergency.id },
    authMetadata(issueToken(CITIZEN_B, "CITIZEN"))
  );
  await assert.rejects(nextStreamItem(foreignStream), (error: unknown) => {
    assert.equal(
      error instanceof Error && "code" in error ? error.code : undefined,
      grpc.status.PERMISSION_DENIED
    );
    return true;
  });
  foreignStream.on("error", () => {});
  foreignStream.cancel();
});

test("untrusted role metadata cannot elevate a CITIZEN", async (t) => {
  const fixture = await createFixture();
  t.after(() => shutdown(fixture));

  await expectStatus(
    rpc(
      fixture.client,
      "updateEmergencyStatus",
      { id: "20000000-0000-4000-8000-000000000001" },
      issueToken(CITIZEN_A, "CITIZEN"),
      "ADMIN"
    ),
    grpc.status.PERMISSION_DENIED
  );
});

const tlsTestConfig = {
  certificatePath: process.env.EMERGENCY_TLS_CERT_PATH,
  privateKeyPath: process.env.EMERGENCY_TLS_KEY_PATH,
  caPath: process.env.EMERGENCY_TLS_CA_PATH,
  serverName: process.env.EMERGENCY_TLS_TEST_SERVER_NAME,
};
const missingTlsTestConfig = Object.entries(tlsTestConfig)
  .filter(([, value]) => !value)
  .map(([name]) => name);

test(
  "TLS handshake succeeds and plaintext gRPC is rejected",
  {
    skip:
      missingTlsTestConfig.length > 0
        ? `certificats TLS externes requis: ${missingTlsTestConfig.join(", ")}`
        : false,
  },
  async (t) => {
    const { certificatePath, privateKeyPath, caPath, serverName } =
      tlsTestConfig;
    assert.ok(certificatePath && privateKeyPath && caPath && serverName);
    for (const filePath of [certificatePath, privateKeyPath, caPath]) {
      assert.ok(path.isAbsolute(filePath), "les chemins TLS doivent etre absolus");
    }

    const fixture = await createFixture({
      serverCredentials: createEmergencyServerCredentials(
        certificatePath,
        privateKeyPath
      ),
      clientCredentials: grpc.credentials.createSsl(readFileSync(caPath)),
      clientOptions: {
        "grpc.ssl_target_name_override": serverName,
        "grpc.default_authority": serverName,
      },
    });
    t.after(() => shutdown(fixture));

    await expectStatus(
      rpc(fixture.client, "listEmergencies", {}),
      grpc.status.UNAUTHENTICATED
    );

    const plaintextClient = new fixture.client.constructor(
      fixture.address,
      grpc.credentials.createInsecure()
    );
    t.after(() => plaintextClient.close());
    const plaintextError = await new Promise<grpc.ServiceError | null>(
      (resolve) => {
        plaintextClient.listEmergencies(
          {},
          new grpc.Metadata(),
          { deadline: Date.now() + 5000 },
          (error: grpc.ServiceError | null) => resolve(error)
        );
      }
    );
    assert.ok(plaintextError, "la connexion plaintext ne doit pas réussir");
    assert.notEqual(
      plaintextError.code,
      grpc.status.UNAUTHENTICATED,
      "une réponse applicative indiquerait que le transport plaintext a été accepté"
    );
  }
);
