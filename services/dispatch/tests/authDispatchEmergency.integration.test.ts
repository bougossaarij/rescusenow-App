import { createHmac, randomBytes, randomUUID } from "node:crypto";
import * as path from "node:path";
import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { AuthService } from "../../auth/src/authService";
import type {
  NewUser,
  User,
  UserRole,
} from "../../auth/src/domain/user";
import type { UserRepository } from "../../auth/src/domain/userRepository";
import { createAuthHandlers } from "../../auth/src/grpc/authHandlers";
import { createAuthInterceptor } from "../../auth/src/grpc/authInterceptor";
import { JwtService } from "../../auth/src/jwtService";
import type {
  Assignment,
  AssignmentEventNotification,
  AssignmentListFilters,
  AssignmentSaga,
  AssignmentSagaOperation,
  AssignmentSagaStep,
  AssignmentSagaWithSteps,
  AssignmentStreamNotification,
  NewAssignment,
  NewAssignmentSagaStep,
} from "../src/domain/assignment";
import {
  assertAssignmentTransition,
} from "../src/domain/assignment";
import type {
  Ambulance,
  AmbulanceStatus,
  Location,
} from "../../ambulance/src/domain/ambulance";
import type {
  AmbulanceChanges,
  NewAmbulance,
} from "../../ambulance/src/repositories/ambulanceRepository";
import {
  AmbulanceService,
  type AmbulanceStore,
} from "../../ambulance/src/services/ambulanceService";
import { createAmbulanceHandlers } from "../../ambulance/src/grpc/ambulanceHandlers";
import { GrpcEmergencyClient } from "../src/grpc/clients/emergencyClient";
import { GrpcAmbulanceClient } from "../src/grpc/clients/ambulanceClient";
import { createDispatchHandlers } from "../src/grpc/dispatchHandlers";
import { protoServices } from "../src/grpc/loadProto";
import type {
  AssignmentChanges,
  AssignmentRepository,
} from "../src/repositories/assignmentRepository";
import { DispatchService } from "../src/services/dispatchService";
import {
  createEmergencyHandlers,
  type EmergencyHandlerDependencies,
} from "../../emergency/src/grpc/emergencyHandlers";
import {
  createEmergencyAuthInterceptor,
  createEmergencyJwtVerifier,
} from "../../emergency/src/security/jwt";
import type {
  Emergency,
  EmergencyStatus,
} from "../../emergency/src/domain/emergency";
import {
  ServerInterceptingCall,
  ServerListenerBuilder,
} from "@grpc/grpc-js";

vi.mock("../src/config/env", async () => {
  const { resolve } = await import("node:path");
  return {
    config: {
      protoDir: resolve(process.cwd(), "..", "..", "proto"),
      emergencyServiceAddress: "127.0.0.1:0",
    },
  };
});

const PROTO_ROOT = path.resolve(__dirname, "../../../proto");
const TEST_PASSWORD = "temporary-integration-password";

type StorePort = Pick<
  AssignmentRepository,
  | "beginSaga"
  | "completeSagaStep"
  | "create"
  | "failSaga"
  | "failSagaStep"
  | "findById"
  | "finishSaga"
  | "getSagaWithSteps"
  | "list"
  | "markSagaReconciliationRequired"
  | "startSagaStep"
  | "subscribeToAssignments"
>;

function copyAssignment(assignment: Assignment): Assignment {
  return { ...assignment };
}

function copySaga(saga: AssignmentSaga): AssignmentSaga {
  return {
    ...saga,
    requestData: { ...saga.requestData },
  };
}

function copyStep(step: AssignmentSagaStep): AssignmentSagaStep {
  return {
    ...step,
    requestData: { ...step.requestData },
    resultData: step.resultData ? { ...step.resultData } : null,
  };
}

class InMemoryAssignmentStore implements StorePort {
  private readonly assignments = new Map<string, Assignment>();
  private readonly sagas = new Map<string, AssignmentSaga>();
  private readonly steps = new Map<string, AssignmentSagaStep>();

  async create(input: NewAssignment): Promise<Assignment> {
    const now = new Date();
    const assignment: Assignment = {
      id: randomUUID(),
      emergencyId: input.emergencyId,
      ambulanceId: input.ambulanceId,
      status: "PENDING",
      assignedAt: now,
      respondedAt: null,
      rejectionReason: null,
      cancellationReason: null,
      coordinationState: "CONSISTENT",
      coordinationError: null,
      createdAt: now,
      updatedAt: now,
    };
    this.assignments.set(assignment.id, assignment);
    return copyAssignment(assignment);
  }

  async findById(id: string): Promise<Assignment | null> {
    const assignment = this.assignments.get(id);
    return assignment ? copyAssignment(assignment) : null;
  }

  async list(filters: AssignmentListFilters = {}): Promise<Assignment[]> {
    return [...this.assignments.values()]
      .filter(
        (assignment) =>
          (!filters.ambulanceId ||
            assignment.ambulanceId === filters.ambulanceId) &&
          (!filters.emergencyId ||
            assignment.emergencyId === filters.emergencyId) &&
          (!filters.status || assignment.status === filters.status),
      )
      .map(copyAssignment);
  }

  async beginSaga(
    assignmentId: string,
    operation: AssignmentSagaOperation,
    requestData: Record<string, unknown> = {},
  ) {
    const current = this.assignments.get(assignmentId);
    if (!current || current.coordinationState !== "CONSISTENT") {
      throw new Error("Assignment unavailable in the in-memory test store");
    }
    const now = new Date();
    const assignment = {
      ...current,
      coordinationState: "IN_PROGRESS" as const,
      updatedAt: now,
    };
    this.assignments.set(assignmentId, assignment);
    const saga: AssignmentSaga = {
      id: randomUUID(),
      assignmentId,
      operation,
      state: "IN_PROGRESS",
      requestData: { ...requestData },
      lastError: null,
      startedAt: now,
      completedAt: null,
      updatedAt: now,
    };
    this.sagas.set(saga.id, saga);
    return { assignment: copyAssignment(assignment), saga: copySaga(saga) };
  }

  async getSagaWithSteps(sagaId: string): Promise<AssignmentSagaWithSteps> {
    const saga = this.sagas.get(sagaId);
    if (!saga) {
      throw new Error("Saga unavailable in the in-memory test store");
    }
    return {
      saga: copySaga(saga),
      steps: [...this.steps.values()]
        .filter((step) => step.sagaId === sagaId)
        .map(copyStep),
    };
  }

  async startSagaStep(
    sagaId: string,
    input: NewAssignmentSagaStep,
  ): Promise<AssignmentSagaStep> {
    const now = new Date();
    const step: AssignmentSagaStep = {
      id: randomUUID(),
      sagaId,
      sequenceNo: input.sequenceNo,
      stepName: input.stepName,
      stepType: input.stepType,
      service: input.service,
      attemptNumber: input.attemptNumber ?? 1,
      state: "IN_PROGRESS",
      requestData: { ...(input.requestData ?? {}) },
      resultData: null,
      errorCode: null,
      errorMessage: null,
      startedAt: now,
      completedAt: null,
      updatedAt: now,
    };
    this.steps.set(step.id, step);
    return copyStep(step);
  }

  async completeSagaStep(
    stepId: string,
    resultData: Record<string, unknown> = {},
  ): Promise<AssignmentSagaStep> {
    const step = this.requireStep(stepId);
    Object.assign(step, {
      state: "SUCCEEDED" as const,
      resultData: { ...resultData },
      completedAt: new Date(),
      updatedAt: new Date(),
    });
    return copyStep(step);
  }

  async failSagaStep(
    stepId: string,
    errorCode: string,
    errorMessage: string,
  ): Promise<AssignmentSagaStep> {
    const step = this.requireStep(stepId);
    Object.assign(step, {
      state: "FAILED" as const,
      errorCode,
      errorMessage,
      completedAt: new Date(),
      updatedAt: new Date(),
    });
    return copyStep(step);
  }

  async finishSaga(
    sagaId: string,
    changes: AssignmentChanges,
    _events: AssignmentEventNotification[] = [],
  ): Promise<Assignment> {
    const saga = this.requireSaga(sagaId);
    const current = this.assignments.get(saga.assignmentId);
    if (!current) {
      throw new Error("Assignment unavailable in the in-memory test store");
    }
    if (changes.status && changes.status !== current.status) {
      assertAssignmentTransition(current.status, changes.status);
    }
    const assignment = {
      ...current,
      ...changes,
      coordinationState: "CONSISTENT" as const,
      coordinationError: null,
      updatedAt: new Date(),
    };
    this.assignments.set(assignment.id, assignment);
    Object.assign(saga, {
      state: "COMPLETED" as const,
      completedAt: new Date(),
      updatedAt: new Date(),
    });
    return copyAssignment(assignment);
  }

  async failSaga(sagaId: string, errorMessage: string): Promise<void> {
    const saga = this.requireSaga(sagaId);
    const current = this.assignments.get(saga.assignmentId);
    if (current) {
      this.assignments.set(current.id, {
        ...current,
        coordinationState: "CONSISTENT",
        coordinationError: null,
        updatedAt: new Date(),
      });
    }
    Object.assign(saga, {
      state: "FAILED" as const,
      lastError: errorMessage,
      completedAt: new Date(),
      updatedAt: new Date(),
    });
  }

  async markSagaReconciliationRequired(
    sagaId: string,
    errorMessage: string,
  ): Promise<void> {
    const saga = this.requireSaga(sagaId);
    const current = this.assignments.get(saga.assignmentId);
    if (current) {
      this.assignments.set(current.id, {
        ...current,
        coordinationState: "RECONCILIATION_REQUIRED",
        coordinationError: errorMessage,
        updatedAt: new Date(),
      });
    }
    Object.assign(saga, {
      state: "RECONCILIATION_REQUIRED" as const,
      lastError: errorMessage,
      completedAt: new Date(),
      updatedAt: new Date(),
    });
  }

  async subscribeToAssignments(
    _ambulanceId: string,
    _onEvent: (event: import("../src/domain/assignment").AssignmentStreamNotification) => void,
    _onError: (error: Error) => void,
  ): Promise<() => Promise<void>> {
    return async () => {};
  }

  private requireSaga(sagaId: string): AssignmentSaga {
    const saga = this.sagas.get(sagaId);
    if (!saga) {
      throw new Error("Saga unavailable in the in-memory test store");
    }
    return saga;
  }

  private requireStep(stepId: string): AssignmentSagaStep {
    const step = this.steps.get(stepId);
    if (!step) {
      throw new Error("Saga step unavailable in the in-memory test store");
    }
    return step;
  }
}

class InMemoryAmbulanceStore implements AmbulanceStore {
  private readonly ambulances = new Map<string, Ambulance>();

  async create(input: NewAmbulance): Promise<Ambulance> {
    const now = new Date();
    const ambulance: Ambulance = {
      id: randomUUID(),
      name: input.name,
      plateNumber: input.plateNumber,
      crewName: input.crewName,
      status: "OFFLINE",
      location: input.location,
      locationUpdatedAt: input.location ? now : null,
      createdAt: now,
      updatedAt: now,
    };
    this.ambulances.set(ambulance.id, ambulance);
    return { ...ambulance };
  }

  async findById(id: string): Promise<Ambulance | null> {
    const ambulance = this.ambulances.get(id);
    return ambulance ? { ...ambulance } : null;
  }

  async list(status?: AmbulanceStatus): Promise<Ambulance[]> {
    return [...this.ambulances.values()]
      .filter((ambulance) => status === undefined || ambulance.status === status)
      .map((ambulance) => ({ ...ambulance }));
  }

  async update(
    id: string,
    changes: AmbulanceChanges,
  ): Promise<Ambulance | null> {
    const current = this.ambulances.get(id);
    if (!current) {
      return null;
    }
    const updated = { ...current, ...changes, updatedAt: new Date() };
    this.ambulances.set(id, updated);
    return { ...updated };
  }

  async delete(id: string): Promise<boolean> {
    return this.ambulances.delete(id);
  }

  async updateStatus(
    id: string,
    newStatus: AmbulanceStatus,
    allowedFrom: AmbulanceStatus[],
  ): Promise<Ambulance | null> {
    const current = this.ambulances.get(id);
    if (!current || !allowedFrom.includes(current.status)) {
      return null;
    }
    const updated = {
      ...current,
      status: newStatus,
      updatedAt: new Date(),
    };
    this.ambulances.set(id, updated);
    return { ...updated };
  }

  async updateLocation(
    id: string,
    location: Location,
  ): Promise<Ambulance | null> {
    const current = this.ambulances.get(id);
    if (!current) {
      return null;
    }
    const updated = {
      ...current,
      location,
      locationUpdatedAt: new Date(),
      updatedAt: new Date(),
    };
    this.ambulances.set(id, updated);
    return { ...updated };
  }
}

interface AuthorizationObservation {
  method: string;
  values: Array<string | Buffer>;
}

interface IntegrationFixture {
  authClient: any;
  dispatchClient: any;
  dispatchUser: User;
  citizen: User;
  otherCitizen: User;
  ambulanceSetupClient: any;
  createAvailableAmbulance(): Promise<string>;
  emergencies: Map<string, Emergency>;
  emergencyClient: GrpcEmergencyClient;
  authorizationObservations: AuthorizationObservation[];
  signTestToken(
    userId: string,
    role: UserRole,
    issuer: string,
    expiration: number,
  ): string;
  addEmergency(citizenId: string): Emergency;
  close(): Promise<void>;
}

function bindDynamic(server: grpc.Server): Promise<number> {
  return new Promise((resolve, reject) => {
    server.bindAsync(
      "127.0.0.1:0",
      grpc.ServerCredentials.createInsecure(),
      (error, port) => (error ? reject(error) : resolve(port)),
    );
  });
}

function closeServer(server: grpc.Server): Promise<void> {
  return new Promise((resolve, reject) => {
    server.tryShutdown((error) =>
      error ? reject(error) : resolve(),
    );
  });
}

function signHs256TestToken(
  secret: string,
  userId: string,
  role: UserRole,
  issuer: string,
  expiration: number,
): string {
  const now = Math.floor(Date.now() / 1000);
  const signingInput = [
    Buffer.from(
      JSON.stringify({ alg: "HS256", typ: "JWT" }),
    ).toString("base64url"),
    Buffer.from(
      JSON.stringify({
        sub: userId,
        email: `${role.toLowerCase()}@integration.test`,
        role,
        iss: issuer,
        iat: now,
        exp: expiration,
      }),
    ).toString("base64url"),
  ].join(".");
  const signature = createHmac("sha256", secret)
    .update(signingInput)
    .digest("base64url");
  return `${signingInput}.${signature}`;
}

function alterSignature(token: string): string {
  const parts = token.split(".");
  const signature = parts[2] ?? "";
  const replacement = signature.startsWith("A") ? "B" : "A";
  parts[2] = `${replacement}${signature.slice(1)}`;
  return parts.join(".");
}

function unary(
  client: any,
  method: string,
  request: object,
  token?: string,
): Promise<any> {
  const metadata = new grpc.Metadata();
  if (token !== undefined) {
    metadata.set("authorization", `Bearer ${token}`);
  }
  return new Promise((resolve, reject) => {
    client[method](
      request,
      metadata,
      (error: grpc.ServiceError | null, response: unknown) =>
        error ? reject(error) : resolve(response),
    );
  });
}

function createMemoryUsers(): UserRepository {
  const users = new Map<string, { user: User; passwordHash: string }>();
  return {
    async emailExists(email) {
      return users.has(email);
    },
    async create(input: NewUser) {
      const now = new Date();
      const user: User = {
        id: randomUUID(),
        name: input.name,
        email: input.email,
        role: input.role,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      };
      users.set(user.email, { user, passwordHash: input.passwordHash });
      return user;
    },
    async findByEmail(email) {
      return users.get(email) ?? null;
    },
    async findById(id) {
      return (
        [...users.values()].find((record) => record.user.id === id)?.user ??
        null
      );
    },
  };
}

async function createFixture(): Promise<IntegrationFixture> {
  const servers: grpc.Server[] = [];
  const clients: Array<{ close(): void }> = [];
  const authorizationObservations: AuthorizationObservation[] = [];
  const secret = randomBytes(32).toString("base64url");
  const protoRoot = PROTO_ROOT;

  try {
    const authJwt = new JwtService(secret);
    const auth = new AuthService(createMemoryUsers(), authJwt);
    const dispatchUser = await auth.createUser(
      {
        fullName: "Dispatch Integration",
        email: "dispatch@integration.test",
        password: TEST_PASSWORD,
      },
      "DISPATCH",
    );
    const citizen = await auth.createUser(
      {
        fullName: "Citizen Integration",
        email: "citizen@integration.test",
        password: TEST_PASSWORD,
      },
      "CITIZEN",
    );
    const otherCitizen = await auth.createUser(
      {
        fullName: "Other Citizen Integration",
        email: "other-citizen@integration.test",
        password: TEST_PASSWORD,
      },
      "CITIZEN",
    );

    const authDefinition = protoLoader.loadSync(
      path.join(protoRoot, "rescuenow", "auth", "v1", "auth.proto"),
      {
        includeDirs: [protoRoot],
        longs: String,
        enums: String,
        defaults: true,
        oneofs: true,
      },
    );
    const authPackages = grpc.loadPackageDefinition(authDefinition) as any;
    const authServer = new grpc.Server({
      interceptors: [createAuthInterceptor(authJwt)],
    });
    servers.push(authServer);
    authServer.addService(
      authPackages.rescuenow.auth.v1.AuthService.service,
      createAuthHandlers(auth),
    );
    const authPort = await bindDynamic(authServer);
    const authClient = new authPackages.rescuenow.auth.v1.AuthService(
      `127.0.0.1:${authPort}`,
      grpc.credentials.createInsecure(),
    );
    clients.push(authClient);

    const emergencies = new Map<string, Emergency>();
    const addEmergency = (citizenId: string): Emergency => {
      const emergency: Emergency = {
        id: randomUUID(),
        citizenId,
        type: "FIRE",
        description: "Isolated gRPC integration incident",
        latitude: 36.8,
        longitude: 10.18,
        status: "REPORTED",
        reportedAt: new Date(),
        ambulance: null,
      };
      emergencies.set(emergency.id, emergency);
      return emergency;
    };
    const emergencyDependencies: EmergencyHandlerDependencies = {
      async findEmergencies(status: EmergencyStatus | null, citizenId?: string) {
        return [...emergencies.values()].filter(
          (emergency) =>
            (status === null || emergency.status === status) &&
            (citizenId === undefined || emergency.citizenId === citizenId),
        );
      },
      async findEmergencyById(id) {
        return emergencies.get(id) ?? null;
      },
      async insertEmergency(input) {
        const emergency = addEmergency(input.citizenId);
        Object.assign(emergency, input);
        return emergency;
      },
      async updateStatus(id, expectedStatus, newStatus, ambulance) {
        const current = emergencies.get(id);
        if (!current || current.status !== expectedStatus) {
          return null;
        }
        const updated: Emergency = {
          ...current,
          status: newStatus,
          ambulance,
        };
        emergencies.set(id, updated);
        return updated;
      },
      subscribeToEmergency() {
        return () => {};
      },
    };
    const emergencyHandlers = createEmergencyHandlers(emergencyDependencies);
    const observeEmergencyAuthorization: grpc.ServerInterceptor = (
      method,
      call,
    ) =>
      new ServerInterceptingCall(call, {
        start(next) {
          next(
            new ServerListenerBuilder()
              .withOnReceiveMetadata((metadata, continueCall) => {
                authorizationObservations.push({
                  method: method.path,
                  values: metadata.get("authorization"),
                });
                continueCall(metadata);
              })
              .build(),
          );
        },
      });
    const emergencyServer = new grpc.Server({
      interceptors: [
        observeEmergencyAuthorization,
        createEmergencyAuthInterceptor(
          createEmergencyJwtVerifier({
            issuer: "rescuenow-auth",
            hs256Secret: secret,
          }),
        ),
      ],
    });
    servers.push(emergencyServer);
    emergencyServer.addService(
      protoServices.emergency.v1.EmergencyService.service,
      emergencyHandlers,
    );
    const emergencyPort = await bindDynamic(emergencyServer);
    const emergencyAddress = `127.0.0.1:${emergencyPort}`;
    const emergencyClient = new GrpcEmergencyClient(emergencyAddress);
    clients.push(emergencyClient);

    const ambulanceServer = new grpc.Server();
    servers.push(ambulanceServer);
    const ambulanceStore = new InMemoryAmbulanceStore();
    ambulanceServer.addService(
      protoServices.ambulance.v1.AmbulanceService.service,
      createAmbulanceHandlers(new AmbulanceService(ambulanceStore)),
    );
    const ambulancePort = await bindDynamic(ambulanceServer);
    const ambulanceSetupClient = new protoServices.ambulance.v1.AmbulanceService(
      `127.0.0.1:${ambulancePort}`,
      grpc.credentials.createInsecure(),
    );
    clients.push(ambulanceSetupClient);
    const ambulanceClient = new GrpcAmbulanceClient(
      `127.0.0.1:${ambulancePort}`,
    );
    clients.push(ambulanceClient);

    const store = new InMemoryAssignmentStore();
    const dispatchService = new DispatchService(
      store,
      ambulanceClient,
      emergencyClient,
    );
    const dispatchServer = new grpc.Server();
    servers.push(dispatchServer);
    dispatchServer.addService(
      protoServices.dispatch.v1.DispatchService.service,
      createDispatchHandlers(dispatchService),
    );
    const dispatchPort = await bindDynamic(dispatchServer);
    const dispatchClient = new protoServices.dispatch.v1.DispatchService(
      `127.0.0.1:${dispatchPort}`,
      grpc.credentials.createInsecure(),
    );
    clients.push(dispatchClient);

    return {
      authClient,
      dispatchClient,
      dispatchUser,
      citizen,
      otherCitizen,
      ambulanceSetupClient,
      async createAvailableAmbulance() {
        const created = await unary(
          ambulanceSetupClient,
          "CreateAmbulance",
          {
            name: "Integration Ambulance",
            plateNumber: `TEST ${randomUUID().slice(0, 8)}`,
            crewName: "Integration crew",
          },
        );
        const id = created.ambulance.id as string;
        await unary(ambulanceSetupClient, "UpdateAmbulanceStatus", {
          id,
          newStatus: "AMBULANCE_STATUS_AVAILABLE",
        });
        return id;
      },
      emergencies,
      emergencyClient,
      authorizationObservations,
      signTestToken: (userId, role, issuer, expiration) =>
        signHs256TestToken(secret, userId, role, issuer, expiration),
      addEmergency,
      async close() {
        for (const client of clients.splice(0)) {
          client.close();
        }
        await Promise.all(servers.splice(0).map(closeServer));
      },
    };
  } catch (error) {
    for (const client of clients) {
      client.close();
    }
    await Promise.all(servers.map(closeServer));
    throw error;
  }
}

describe("Auth -> Dispatch -> Emergency over gRPC", () => {
  let fixture: IntegrationFixture;
  let dispatchToken: string;
  let citizenToken: string;

  beforeAll(async () => {
    fixture = await createFixture();
    const dispatchLogin = await unary(fixture.authClient, "login", {
      email: "dispatch@integration.test",
      password: TEST_PASSWORD,
    });
    const citizenLogin = await unary(fixture.authClient, "login", {
      email: "citizen@integration.test",
      password: TEST_PASSWORD,
    });
    expect(dispatchLogin.user.role === "USER_ROLE_DISPATCH").toBe(true);
    expect(citizenLogin.user.role === "USER_ROLE_CITIZEN").toBe(true);
    dispatchToken = dispatchLogin.accessToken;
    citizenToken = citizenLogin.accessToken;
  });

  afterAll(async () => {
    await fixture?.close();
  });

  it("allows DISPATCH to read and assign, forwards the exact JWT, and rejects the next transition", async () => {
    const emergency = fixture.addEmergency(fixture.citizen.id);
    const ambulanceId = await fixture.createAvailableAmbulance();
    const ambulanceBeforeUpdate = await unary(
      fixture.ambulanceSetupClient,
      "GetAmbulanceById",
      { id: ambulanceId },
    );
    const updatedAmbulance = await unary(
      fixture.ambulanceSetupClient,
      "UpdateAmbulance",
      {
        id: ambulanceId,
        name: "Updated Integration Ambulance",
        plateNumber: ambulanceBeforeUpdate.ambulance.plateNumber,
        crewName: "Updated integration crew",
      },
    );
    expect(
      updatedAmbulance.ambulance.name === "Updated Integration Ambulance",
    ).toBe(true);
    const locatedAmbulance = await unary(
      fixture.ambulanceSetupClient,
      "UpdateAmbulanceLocation",
      {
      id: ambulanceId,
      location: { latitude: 36.8, longitude: 10.18 },
      },
    );
    expect(locatedAmbulance.ambulance.location).toEqual({
      latitude: 36.8,
      longitude: 10.18,
    });

    const created = await unary(
      fixture.dispatchClient,
      "AssignAmbulance",
      { emergencyId: emergency.id, ambulanceId },
      dispatchToken,
    );
    const assignmentId = created.assignment.id as string;
    const expectedAuthorization = `Bearer ${dispatchToken}`;
    const forwardedRead = fixture.authorizationObservations.some(
      (observation) =>
        observation.method.endsWith("/GetEmergency") &&
        observation.values.length === 1 &&
        observation.values[0] === expectedAuthorization,
    );
    expect(forwardedRead).toBe(true);

    await unary(
      fixture.dispatchClient,
      "RespondToAssignment",
      { assignmentId, accepted: true, rejectionReason: "" },
      dispatchToken,
    );
    expect(fixture.emergencies.get(emergency.id)?.status === "ASSIGNED").toBe(
      true,
    );
    const assignedAmbulance = await unary(
      fixture.ambulanceSetupClient,
      "GetAmbulanceById",
      { id: ambulanceId },
    );
    expect(assignedAmbulance.ambulance.status === "AMBULANCE_STATUS_BUSY").toBe(
      true,
    );
    expect(assignedAmbulance.ambulance.name === "Updated Integration Ambulance")
      .toBe(true);
    const forwardedUpdate = fixture.authorizationObservations.some(
      (observation) =>
        observation.method.endsWith("/UpdateEmergencyStatus") &&
        observation.values.length === 1 &&
        observation.values[0] === expectedAuthorization,
    );
    expect(forwardedUpdate).toBe(true);

    await expect(
      unary(
        fixture.dispatchClient,
        "UpdateInterventionStatus",
        {
          assignmentId,
          newStatus: "EMERGENCY_STATUS_ON_THE_WAY",
        },
        dispatchToken,
      ),
    ).rejects.toMatchObject({ code: grpc.status.PERMISSION_DENIED });
    expect(fixture.emergencies.get(emergency.id)?.status === "ASSIGNED").toBe(
      true,
    );
  });

  it("rejects foreign CITIZEN reads and non-Dispatch status updates", async () => {
    const foreignEmergency = fixture.addEmergency(fixture.otherCitizen.id);
    const ambulanceId = await fixture.createAvailableAmbulance();

    await expect(
      unary(
        fixture.dispatchClient,
        "AssignAmbulance",
        { emergencyId: foreignEmergency.id, ambulanceId },
        citizenToken,
      ),
    ).rejects.toMatchObject({ code: grpc.status.PERMISSION_DENIED });

    const ownEmergency = fixture.addEmergency(fixture.citizen.id);
    const ownAmbulanceId = await fixture.createAvailableAmbulance();
    const created = await unary(
      fixture.dispatchClient,
      "AssignAmbulance",
      { emergencyId: ownEmergency.id, ambulanceId: ownAmbulanceId },
      citizenToken,
    );

    await expect(
      unary(
        fixture.dispatchClient,
        "RespondToAssignment",
        {
          assignmentId: created.assignment.id,
          accepted: true,
          rejectionReason: "",
        },
        citizenToken,
      ),
    ).rejects.toMatchObject({ code: grpc.status.PERMISSION_DENIED });
    expect(fixture.emergencies.get(ownEmergency.id)?.status === "REPORTED").toBe(
      true,
    );
    const unchangedAmbulance = await unary(
      fixture.ambulanceSetupClient,
      "GetAmbulanceById",
      { id: ownAmbulanceId },
    );
    expect(unchangedAmbulance.ambulance.status === "AMBULANCE_STATUS_AVAILABLE")
      .toBe(true);
  });

  it("rejects a modified signature, expired token, wrong issuer, and missing authorization", async () => {
    const emergency = fixture.addEmergency(fixture.otherCitizen.id);
    const now = Math.floor(Date.now() / 1000);
    const invalidTokens = [
      alterSignature(dispatchToken),
      fixture.signTestToken(
        fixture.dispatchUser.id,
        "DISPATCH",
        "rescuenow-auth",
        now - 60,
      ),
      fixture.signTestToken(
        fixture.dispatchUser.id,
        "DISPATCH",
        "wrong-issuer",
        now + 600,
      ),
    ];

    for (const token of invalidTokens) {
      await expect(
        unary(
          fixture.dispatchClient,
          "AssignAmbulance",
          { emergencyId: emergency.id, ambulanceId: randomUUID() },
          token,
        ),
      ).rejects.toMatchObject({ code: grpc.status.UNAUTHENTICATED });
    }

    await expect(
      unary(
        fixture.dispatchClient,
        "AssignAmbulance",
        { emergencyId: emergency.id, ambulanceId: randomUUID() },
      ),
    ).rejects.toMatchObject({ code: grpc.status.UNAUTHENTICATED });
  });
});
