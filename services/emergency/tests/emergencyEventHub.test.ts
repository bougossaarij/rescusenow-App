import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { test } from "node:test";
import {
  createEmergencyEventHub,
  type EmergencyEventHubDependencies,
  type EmergencyListenerClient,
} from "../src/events/emergencyEventHub";
import type { Emergency } from "../src/domain/emergency";

const EMERGENCY_ID = "20000000-0000-4000-8000-000000000001";

class FakeListenerClient extends EventEmitter implements EmergencyListenerClient {
  readonly queries: string[] = [];
  releaseCount = 0;
  releaseError: Error | undefined;
  queryHandler: (query: string) => Promise<unknown> = async () => undefined;

  async query(queryText: string): Promise<unknown> {
    this.queries.push(queryText);
    return this.queryHandler(queryText);
  }

  release(error?: Error): void {
    this.releaseCount += 1;
    this.releaseError = error;
  }
}

interface RetryEntry {
  callback: () => Promise<void>;
  delayMs: number;
  cancelled: boolean;
  executed: boolean;
}

interface Harness {
  hub: ReturnType<typeof createEmergencyEventHub>;
  clients: FakeListenerClient[];
  retryEntries: RetryEntry[];
  enqueueClient(
    result:
      | FakeListenerClient
      | Error
      | (() => Promise<FakeListenerClient>)
  ): void;
  runNextRetry(): Promise<void>;
  setFindEmergency(
    find: (id: string) => Promise<Emergency | null>
  ): void;
  getConnectCount(): number;
}

function createHarness(): Harness {
  const connectionResults: Array<
    FakeListenerClient | Error | (() => Promise<FakeListenerClient>)
  > = [];
  const clients: FakeListenerClient[] = [];
  const retryEntries: RetryEntry[] = [];
  let findEmergency = async (): Promise<Emergency | null> =>
    sampleEmergency("REPORTED");
  let connectCount = 0;

  const dependencies: EmergencyEventHubDependencies = {
    async connect() {
      connectCount += 1;
      const result = connectionResults.shift();
      if (!result) {
        throw new Error("unexpected connection attempt");
      }
      if (result instanceof Error) {
        throw result;
      }
      const client =
        typeof result === "function" ? await result() : result;
      clients.push(client);
      return client;
    },
    async findEmergencyById(id) {
      assert.equal(id, EMERGENCY_ID);
      return findEmergency();
    },
    scheduleRetry(callback, delayMs) {
      const entry: RetryEntry = {
        callback,
        delayMs,
        cancelled: false,
        executed: false,
      };
      retryEntries.push(entry);
      return () => {
        entry.cancelled = true;
      };
    },
  };

  const hub = createEmergencyEventHub(dependencies);
  return {
    hub,
    clients,
    retryEntries,
    enqueueClient(result) {
      connectionResults.push(result);
    },
    async runNextRetry() {
      const entry = retryEntries.find(
        (candidate) => !candidate.cancelled && !candidate.executed
      );
      assert.ok(entry, "expected a scheduled retry");
      entry.executed = true;
      await entry.callback();
    },
    setFindEmergency(find) {
      findEmergency = () => find(EMERGENCY_ID);
    },
    getConnectCount() {
      return connectCount;
    },
  };
}

function sampleEmergency(status: Emergency["status"]): Emergency {
  return {
    id: EMERGENCY_ID,
    citizenId: "10000000-0000-4000-8000-000000000001",
    type: "FIRE",
    description: "Test",
    latitude: 0,
    longitude: 0,
    status,
    reportedAt: new Date("2026-01-01T00:00:00.000Z"),
    ambulance: null,
  };
}

function emitStatus(
  client: FakeListenerClient,
  status: Emergency["status"]
): void {
  client.emit("notification", {
    channel: "emergency_status_changes",
    payload: JSON.stringify({ id: EMERGENCY_ID, status }),
  });
}

async function waitFor(predicate: () => boolean): Promise<void> {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    if (predicate()) {
      return;
    }
    await new Promise<void>((resolve) => setImmediate(resolve));
  }
  assert.fail("condition was not met before the test timeout");
}

test("reconnecte après une déconnexion et republie l'état courant", async () => {
  const harness = createHarness();
  const firstClient = new FakeListenerClient();
  const recoveredClient = new FakeListenerClient();
  harness.enqueueClient(firstClient);
  harness.enqueueClient(recoveredClient);
  const stop = await harness.hub.startEmergencyEventListener();
  const received: Emergency[] = [];
  harness.hub.subscribeToEmergency(EMERGENCY_ID, (emergency) =>
    received.push(emergency)
  );

  firstClient.emit("error", new Error("connection lost"));
  assert.equal(firstClient.releaseCount, 1);
  assert.equal(firstClient.listenerCount("notification"), 0);
  assert.equal(firstClient.listenerCount("error"), 0);
  assert.equal(harness.retryEntries[0].delayMs, 1000);

  await harness.runNextRetry();

  assert.equal(harness.getConnectCount(), 2);
  assert.deepEqual(recoveredClient.queries, ["LISTEN emergency_status_changes"]);
  assert.equal(received.length, 1);
  assert.equal(received[0].status, "REPORTED");
  assert.equal(
    harness.clients.filter((client) => client.releaseCount === 0).length,
    1
  );

  await stop();
  assert.equal(recoveredClient.queries.at(-1), "UNLISTEN emergency_status_changes");
  assert.equal(recoveredClient.releaseCount, 1);
});

test("un échec de LISTEN après déconnexion est libéré puis retenté", async () => {
  const harness = createHarness();
  const firstClient = new FakeListenerClient();
  const failedClient = new FakeListenerClient();
  const recoveredClient = new FakeListenerClient();
  failedClient.queryHandler = async (query) => {
    if (query.startsWith("LISTEN")) {
      throw new Error("LISTEN failed");
    }
  };
  harness.enqueueClient(firstClient);
  harness.enqueueClient(failedClient);
  harness.enqueueClient(recoveredClient);
  const stop = await harness.hub.startEmergencyEventListener();

  firstClient.emit("error", new Error("connection lost"));
  await harness.runNextRetry();

  assert.equal(failedClient.releaseCount, 1);
  assert.ok(failedClient.releaseError instanceof Error);
  assert.equal(failedClient.listenerCount("notification"), 0);
  assert.equal(failedClient.listenerCount("error"), 0);
  assert.equal(harness.retryEntries[1].delayMs, 2000);

  await harness.runNextRetry();

  assert.equal(harness.getConnectCount(), 3);
  assert.deepEqual(recoveredClient.queries, ["LISTEN emergency_status_changes"]);
  assert.equal(
    harness.clients.filter((client) => client.releaseCount === 0).length,
    1
  );
  await stop();
});

test("un échec de republication réessaie sans ouvrir un deuxième listener", async () => {
  const harness = createHarness();
  const firstClient = new FakeListenerClient();
  const recoveredClient = new FakeListenerClient();
  harness.enqueueClient(firstClient);
  harness.enqueueClient(recoveredClient);
  const stop = await harness.hub.startEmergencyEventListener();
  const received: Emergency[] = [];
  harness.hub.subscribeToEmergency(EMERGENCY_ID, (emergency) =>
    received.push(emergency)
  );
  let failNextLookup = true;
  harness.setFindEmergency(async () => {
    if (failNextLookup) {
      failNextLookup = false;
      throw new Error("snapshot query failed");
    }
    return sampleEmergency("ASSIGNED");
  });

  firstClient.emit("error", new Error("connection lost"));
  await harness.runNextRetry();

  assert.equal(harness.getConnectCount(), 2);
  assert.equal(recoveredClient.releaseCount, 0);
  assert.equal(recoveredClient.listenerCount("notification"), 1);
  assert.equal(
    harness.retryEntries.filter(
      (entry) => !entry.cancelled && !entry.executed
    ).length,
    1
  );

  await harness.runNextRetry();

  assert.equal(harness.getConnectCount(), 2);
  assert.deepEqual(received.map((emergency) => emergency.status), ["ASSIGNED"]);
  await stop();
  assert.equal(recoveredClient.releaseCount, 1);
});

test("désabonnement et arrêt libèrent les handlers et clients", async () => {
  const harness = createHarness();
  const client = new FakeListenerClient();
  harness.enqueueClient(client);
  const stop = await harness.hub.startEmergencyEventListener();
  let received = 0;
  const unsubscribe = harness.hub.subscribeToEmergency(
    EMERGENCY_ID,
    () => received++
  );

  unsubscribe();
  emitStatus(client, "ASSIGNED");
  await waitFor(() => client.listenerCount("notification") === 1);
  await new Promise<void>((resolve) => setImmediate(resolve));
  assert.equal(received, 0);

  await stop();

  assert.equal(client.releaseCount, 1);
  assert.equal(client.listenerCount("notification"), 0);
  assert.equal(client.listenerCount("error"), 0);
  assert.equal(received, 0);
});

test("l'arrêt pendant une connexion en cours libère le client sans LISTEN", async () => {
  const harness = createHarness();
  const firstClient = new FakeListenerClient();
  const lateClient = new FakeListenerClient();
  let resolveConnection!: (client: FakeListenerClient) => void;
  const pendingConnection = new Promise<FakeListenerClient>((resolve) => {
    resolveConnection = resolve;
  });
  harness.enqueueClient(firstClient);
  harness.enqueueClient(() => pendingConnection);
  const stop = await harness.hub.startEmergencyEventListener();

  firstClient.emit("error", new Error("connection lost"));
  const retry = harness.runNextRetry();
  await new Promise<void>((resolve) => setImmediate(resolve));
  const stopping = stop();
  resolveConnection(lateClient);
  await Promise.all([retry, stopping]);

  assert.deepEqual(lateClient.queries, []);
  assert.equal(lateClient.releaseCount, 1);
  assert.equal(harness.getConnectCount(), 2);
  assert.equal(
    harness.retryEntries.filter(
      (entry) => !entry.cancelled && !entry.executed
    ).length,
    0
  );
});

test("traite dans l'ordre plusieurs notifications après reconnexion", async () => {
  const harness = createHarness();
  const firstClient = new FakeListenerClient();
  const recoveredClient = new FakeListenerClient();
  harness.enqueueClient(firstClient);
  harness.enqueueClient(recoveredClient);
  const stop = await harness.hub.startEmergencyEventListener();
  const received: Emergency[] = [];
  harness.hub.subscribeToEmergency(EMERGENCY_ID, (emergency) =>
    received.push(emergency)
  );

  firstClient.emit("error", new Error("connection lost"));
  await harness.runNextRetry();
  emitStatus(recoveredClient, "ASSIGNED");
  emitStatus(recoveredClient, "ON_THE_WAY");
  emitStatus(recoveredClient, "RESOLVED");
  await waitFor(() => received.length === 4);

  assert.deepEqual(
    received.map((emergency) => emergency.status),
    ["REPORTED", "ASSIGNED", "ON_THE_WAY", "RESOLVED"]
  );
  await stop();
});
