import assert from "node:assert/strict";
import { createHmac, randomUUID } from "node:crypto";
import * as path from "node:path";
import { after, test } from "node:test";
import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import type { PoolClient } from "pg";
import {
  assertSafePostgresTarget,
  assertSchemaColumns,
  cleanupIntegrationFixtures,
  configureEmergencyIntegrationEnvironment,
  integrationEnabled,
  integrationSkipReason,
} from "../../postgresIntegrationTestSupport";

configureEmergencyIntegrationEnvironment();

async function loadEmergencyContext() {
  const [
    { pool },
    repository,
    { createEmergencyEventHub },
    { createEmergencyHandlers },
    { createEmergencyAuthInterceptor },
    { createEmergencyJwtVerifier },
  ] = await Promise.all([
    import("../src/db/pool.js"),
    import("../src/db/emergencyRepository.js"),
    import("../src/events/emergencyEventHub.js"),
    import("../src/grpc/emergencyHandlers.js"),
    import("../src/security/jwt.js"),
    import("../src/security/jwt.js"),
  ]);
  poolForCleanup = pool;
  await assertSafePostgresTarget(pool, "emergency");
  return {
    pool,
    repository,
    createEmergencyEventHub,
    createEmergencyHandlers,
    createEmergencyAuthInterceptor,
    createEmergencyJwtVerifier,
  };
}

let poolForCleanup:
  | Awaited<ReturnType<typeof loadEmergencyContext>>["pool"]
  | undefined;

after(async () => {
  if (poolForCleanup) {
    await poolForCleanup.end();
  }
  cleanupIntegrationFixtures();
});

function issueToken(
  userId: string,
  role: "CITIZEN" | "DISPATCH" | "AMBULANCE" | "ADMIN"
): string {
  const jwtSecret = process.env.JWT_HS256_SECRET;
  if (!jwtSecret) {
    throw new Error("Emergency integration test signing key is not configured");
  }
  const now = Math.floor(Date.now() / 1000);
  const input = [
    Buffer.from(
      JSON.stringify({ alg: "HS256", typ: "JWT" })
    ).toString("base64url"),
    Buffer.from(
      JSON.stringify({
        sub: userId,
        email: `${role.toLowerCase()}@integration.example.test`,
        role,
        iss: "rescuenow-auth",
        iat: now,
        exp: now + 600,
      })
    ).toString("base64url"),
  ].join(".");
  const signature = createHmac("sha256", jwtSecret)
    .update(input)
    .digest("base64url");
  return `${input}.${signature}`;
}

function metadata(token: string): grpc.Metadata {
  const result = new grpc.Metadata();
  result.set("authorization", `Bearer ${token}`);
  return result;
}

function rpc(
  client: any,
  method: string,
  request: object,
  token: string
): Promise<any> {
  return new Promise((resolve, reject) => {
    client[method](
      request,
      metadata(token),
      { deadline: Date.now() + 5000 },
      (error: grpc.ServiceError | null, response: any) =>
        error ? reject(error) : resolve(response)
    );
  });
}

function expectGrpcStatus(
  request: Promise<unknown>,
  expectedCode: grpc.status
): Promise<void> {
  return assert.rejects(request, (error: unknown) => {
    assert.ok(error instanceof Error);
    assert.equal("code" in error ? error.code : undefined, expectedCode);
    return true;
  });
}

function nextStreamItem(
  stream: grpc.ClientReadableStream<any>,
  timeoutMs = 12_000
): Promise<any> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error("timed out waiting for an Emergency stream event"));
    }, timeoutMs);
    const onData = (item: any) => {
      cleanup();
      resolve(item.emergency);
    };
    const onError = (error: Error) => {
      cleanup();
      reject(error);
    };
    const cleanup = () => {
      clearTimeout(timer);
      stream.removeListener("data", onData);
      stream.removeListener("error", onError);
    };
    stream.once("data", onData);
    stream.once("error", onError);
  });
}

function cancelStream(stream: grpc.ClientReadableStream<any>): void {
  stream.on("error", () => {});
  stream.cancel();
}

async function waitFor(
  condition: () => boolean,
  timeoutMs = 12_000
): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (condition()) {
      return;
    }
    await new Promise<void>((resolve) => setTimeout(resolve, 25));
  }
  assert.fail("condition was not met before the integration test timeout");
}

async function createFixture() {
  const context = await loadEmergencyContext();
  const listenerClients: PoolClient[] = [];
  const eventHub = context.createEmergencyEventHub({
    async connect() {
      const client = await context.pool.connect();
      listenerClients.push(client);
      return client;
    },
    findEmergencyById: context.repository.findEmergencyById,
  });
  const stopListener = await eventHub.startEmergencyEventListener();
  const { config } = await import("../src/config.js");
  const verifier = context.createEmergencyJwtVerifier({
    issuer: "rescuenow-auth",
    hs256Secret: config.jwt.hs256Secret,
    rs256PublicKeys: {
      "integration-test": config.jwt.rs256PublicKeys["integration-test"],
    },
  });
  const protoDefinition = protoLoader.loadSync(
    path.resolve(
      __dirname,
      "../../../proto/rescuenow/emergency/v1/emergency.proto"
    ),
    { longs: String, enums: String, defaults: true, oneofs: true }
  );
  const proto = grpc.loadPackageDefinition(protoDefinition) as any;
  const service = proto.rescuenow.emergency.v1.EmergencyService.service;
  const server = new grpc.Server({
    interceptors: [context.createEmergencyAuthInterceptor(verifier)],
  });
  const dependencies = {
    findEmergencies: context.repository.findEmergencies,
    findEmergencyById: context.repository.findEmergencyById,
    insertEmergency: context.repository.insertEmergency,
    updateStatus: context.repository.updateStatus,
    subscribeToEmergency: eventHub.subscribeToEmergency,
  };
  server.addService(service, context.createEmergencyHandlers(dependencies));
  const port = await new Promise<number>((resolve, reject) => {
    server.bindAsync(
      "127.0.0.1:0",
      grpc.ServerCredentials.createInsecure(),
      (error, boundPort) => (error ? reject(error) : resolve(boundPort))
    );
  });
  const client = new proto.rescuenow.emergency.v1.EmergencyService(
    `127.0.0.1:${port}`,
    grpc.credentials.createInsecure()
  );
  const streams: grpc.ClientReadableStream<any>[] = [];
  const testCitizenIds: string[] = [];
  const addEmergency = async (citizenId = randomUUID()) => {
    const exists = await context.pool.query<{ exists: boolean }>(
      "SELECT EXISTS (SELECT 1 FROM emergency.emergencies WHERE citizen_id = $1) AS exists",
      [citizenId]
    );
    if (exists.rows[0].exists) {
      throw new Error("could not allocate a unique Emergency integration owner");
    }
    testCitizenIds.push(citizenId);
    const response = await rpc(
      client,
      "createEmergency",
      {
        citizenId: "untrusted-client-identity",
        type: "EMERGENCY_TYPE_FIRE",
        description: "PostgreSQL integration test",
        latitude: 36.8,
        longitude: 10.18,
      },
      issueToken(citizenId, "CITIZEN")
    );
    const emergency = response.emergency;
    assert.equal(emergency.citizenId, citizenId);
    return { citizenId, emergency };
  };
  const watch = (emergencyId: string, citizenId: string) => {
    const stream = client.watchEmergencies(
      { emergencyId },
      metadata(issueToken(citizenId, "CITIZEN"))
    );
    streams.push(stream);
    return stream;
  };
  const assignEmergency = (id: string) =>
    rpc(
      client,
      "updateEmergencyStatus",
      {
        id,
        newStatus: "EMERGENCY_STATUS_ASSIGNED",
        ambulance: {
          ambulanceId: randomUUID(),
          plateNumber: "PG-TEST",
          crewName: "Integration crew",
        },
      },
      issueToken(randomUUID(), "DISPATCH")
    );

  return {
    ...context,
    client,
    server,
    eventHub,
    listenerClients,
    streams,
    testCitizenIds,
    addEmergency,
    watch,
    assignEmergency,
    async close() {
      for (const stream of streams) {
        cancelStream(stream);
      }
      await new Promise<void>((resolve) => setImmediate(resolve));
      client.close();
      try {
        await stopListener();
        for (const listenerClient of listenerClients) {
          assert.equal(listenerClient.listenerCount("notification"), 0);
        }
      } finally {
        await new Promise<void>((resolve, reject) =>
          server.tryShutdown((error) =>
            error ? reject(error) : resolve()
          )
        );
        if (testCitizenIds.length > 0) {
          await context.pool.query(
            "DELETE FROM emergency.emergencies WHERE citizen_id = ANY($1::text[])",
            [testCitizenIds]
          );
        }
      }
    },
  };
}

test(
  "Emergency PostgreSQL test target and emergency schema are present",
  { skip: integrationEnabled ? false : integrationSkipReason },
  async () => {
    const { pool } = await loadEmergencyContext();
    const columnsResult = await pool.query<{
      column_name: string;
      data_type: string;
      is_nullable: string;
    }>(
      `SELECT column_name, data_type, is_nullable
       FROM information_schema.columns
       WHERE table_schema = 'emergency' AND table_name = 'emergencies'
       ORDER BY ordinal_position`
    );
    const columns = columnsResult.rows.map((row) => row.column_name);
    assertSchemaColumns(columns, [
      "id",
      "citizen_id",
      "type",
      "description",
      "latitude",
      "longitude",
      "status",
      "reported_at",
      "ambulance_id",
      "ambulance_plate",
      "ambulance_crew",
    ]);
    assert.equal(
      columnsResult.rows.find((row) => row.column_name === "id")?.is_nullable,
      "NO"
    );
    const expectedTypes: Record<string, string> = {
      id: "uuid",
      citizen_id: "text",
      type: "text",
      description: "text",
      latitude: "double precision",
      longitude: "double precision",
      status: "text",
      reported_at: "timestamp with time zone",
      ambulance_id: "text",
      ambulance_plate: "text",
      ambulance_crew: "text",
    };
    for (const [column, dataType] of Object.entries(expectedTypes)) {
      assert.equal(
        columnsResult.rows.find((row) => row.column_name === column)?.data_type,
        dataType
      );
    }

    const checks = await pool.query<{ definition: string }>(
      `SELECT pg_get_constraintdef(constraint_row.oid) AS definition
       FROM pg_constraint AS constraint_row
       JOIN pg_class AS relation ON relation.oid = constraint_row.conrelid
       JOIN pg_namespace AS namespace ON namespace.oid = relation.relnamespace
       WHERE namespace.nspname = 'emergency'
         AND relation.relname = 'emergencies'
         AND constraint_row.contype = 'c'`
    );
    const statusCheck = checks.rows.find((row) =>
      row.definition.includes("REPORTED")
    );
    assert.ok(statusCheck, "emergency status check constraint is missing");
    for (const status of ["ASSIGNED", "ON_THE_WAY", "RESOLVED"]) {
      assert.ok(statusCheck.definition.includes(status));
    }

    const indexes = await pool.query<{ indexname: string }>(
      `SELECT indexname FROM pg_indexes
       WHERE schemaname = 'emergency' AND tablename = 'emergencies'`
    );
    assert.ok(
      indexes.rows.some((row) => row.indexname === "idx_emergencies_status")
    );
    assert.ok(
      indexes.rows.some(
        (row) => row.indexname === "idx_emergencies_citizen_id"
      )
    );
  }
);

test(
  "Emergency PostgreSQL create/read/filter and status transitions use persisted data",
  { skip: integrationEnabled ? false : integrationSkipReason },
  async (t) => {
    const fixture = await createFixture();
    t.after(() => fixture.close());
    const ownerId = randomUUID();
    const otherCitizenId = randomUUID();
    const { emergency } = await fixture.addEmergency(ownerId);
    const { emergency: foreignEmergency } =
      await fixture.addEmergency(otherCitizenId);

    const read = await rpc(
      fixture.client,
      "getEmergency",
      { id: emergency.id },
      issueToken(ownerId, "CITIZEN")
    );
    assert.equal(read.emergency.id, emergency.id);
    await expectGrpcStatus(
      rpc(
        fixture.client,
        "getEmergency",
        { id: foreignEmergency.id },
        issueToken(ownerId, "CITIZEN")
      ),
      grpc.status.PERMISSION_DENIED
    );

    const ownerList = await rpc(
      fixture.client,
      "listEmergencies",
      { statusFilter: "EMERGENCY_STATUS_REPORTED" },
      issueToken(ownerId, "CITIZEN")
    );
    assert.deepEqual(
      ownerList.emergencies.map((item: any) => item.id),
      [emergency.id]
    );

    await expectGrpcStatus(
      rpc(
        fixture.client,
        "updateEmergencyStatus",
        {
          id: emergency.id,
          newStatus: "EMERGENCY_STATUS_RESOLVED",
        },
        issueToken(randomUUID(), "DISPATCH")
      ),
      grpc.status.FAILED_PRECONDITION
    );
    const unchanged = await fixture.repository.findEmergencyById(emergency.id);
    assert.equal(unchanged?.status, "REPORTED");

    const assigned = await fixture.assignEmergency(emergency.id);
    assert.equal(assigned.emergency.status, "EMERGENCY_STATUS_ASSIGNED");
    const assignedList = await rpc(
      fixture.client,
      "listEmergencies",
      { statusFilter: "EMERGENCY_STATUS_ASSIGNED" },
      issueToken(ownerId, "CITIZEN")
    );
    assert.deepEqual(
      assignedList.emergencies.map((item: any) => item.id),
      [emergency.id]
    );

    await assert.rejects(
      fixture.repository.insertEmergency({
        citizenId: randomUUID(),
        type: "FIRE",
        description: "invalid coordinates integration check",
        latitude: 91,
        longitude: 0,
      }),
      (error: unknown) => {
        assert.ok(error instanceof Error);
        assert.equal("code" in error ? error.code : undefined, "23514");
        return true;
      }
    );
  }
);

test(
  "Emergency PostgreSQL compare-and-set allows only one concurrent assignment",
  { skip: integrationEnabled ? false : integrationSkipReason },
  async (t) => {
    const fixture = await createFixture();
    t.after(() => fixture.close());
    const { emergency } = await fixture.addEmergency(randomUUID());
    const attempts = await Promise.allSettled([
      fixture.assignEmergency(emergency.id),
      fixture.assignEmergency(emergency.id),
    ]);
    const successes = attempts.filter(
      (attempt) => attempt.status === "fulfilled"
    );
    const failures = attempts.filter(
      (attempt) => attempt.status === "rejected"
    );

    assert.equal(successes.length, 1);
    assert.equal(failures.length, 1);
    const rejected = failures[0];
    assert.ok(rejected.status === "rejected");
    assert.equal(
      "code" in rejected.reason ? rejected.reason.code : undefined,
      grpc.status.FAILED_PRECONDITION
    );
    assert.equal(
      (await fixture.repository.findEmergencyById(emergency.id))?.status,
      "ASSIGNED"
    );
  }
);

test(
  "Emergency PostgreSQL LISTEN/NOTIFY recovers state and subscriptions after disconnect",
  { skip: integrationEnabled ? false : integrationSkipReason },
  async (t) => {
    const fixture = await createFixture();
    t.after(() => fixture.close());

    const firstOwner = randomUUID();
    const { emergency: firstEmergency } =
      await fixture.addEmergency(firstOwner);
    const firstStream = fixture.watch(firstEmergency.id, firstOwner);
    assert.equal((await nextStreamItem(firstStream)).status, "EMERGENCY_STATUS_REPORTED");
    const firstStatusUpdate = nextStreamItem(firstStream);
    await fixture.assignEmergency(firstEmergency.id);
    assert.equal(
      (await firstStatusUpdate).status,
      "EMERGENCY_STATUS_ASSIGNED"
    );
    const reconnectOwner = randomUUID();
    const { emergency: reconnectEmergency } =
      await fixture.addEmergency(reconnectOwner);
    const reconnectStream = fixture.watch(
      reconnectEmergency.id,
      reconnectOwner
    );
    assert.equal(
      (await nextStreamItem(reconnectStream)).status,
      "EMERGENCY_STATUS_REPORTED"
    );
    const recoveredStatus = nextStreamItem(reconnectStream);
    const disconnectedClient = fixture.listenerClients[0];
    assert.ok(disconnectedClient);
    disconnectedClient.emit(
      "error",
      new Error("test-triggered PostgreSQL listener disconnect")
    );
    assert.equal(disconnectedClient.listenerCount("notification"), 0);

    await fixture.assignEmergency(reconnectEmergency.id);
    assert.equal(
      (await recoveredStatus).status,
      "EMERGENCY_STATUS_ASSIGNED"
    );
    await waitFor(() => fixture.listenerClients.length >= 2);
    assert.equal(disconnectedClient.listenerCount("notification"), 0);
    assert.equal(
      fixture.listenerClients[1].listenerCount("notification"),
      1
    );

    const resumedOwner = randomUUID();
    const { emergency: resumedEmergency } =
      await fixture.addEmergency(resumedOwner);
    const resumedStream = fixture.watch(resumedEmergency.id, resumedOwner);
    assert.equal(
      (await nextStreamItem(resumedStream)).status,
      "EMERGENCY_STATUS_REPORTED"
    );
    const resumedNotification = nextStreamItem(resumedStream);
    await fixture.assignEmergency(resumedEmergency.id);
    assert.equal(
      (await resumedNotification).status,
      "EMERGENCY_STATUS_ASSIGNED"
    );
    assert.equal(fixture.listenerClients.length, 2);

    await new Promise<void>((resolve) => setImmediate(resolve));
    cancelStream(reconnectStream);
    cancelStream(resumedStream);
    await new Promise<void>((resolve) => setImmediate(resolve));
  }
);
