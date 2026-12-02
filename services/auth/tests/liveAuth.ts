import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import * as path from "node:path";
import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import { pool } from "../src/db/pool";

const protoRoot = path.resolve(__dirname, "../../../proto");
const definition = protoLoader.loadSync(
  path.join(protoRoot, "rescuenow", "auth", "v1", "auth.proto"),
  {
    includeDirs: [protoRoot],
    longs: String,
    enums: String,
    defaults: true,
  }
);
const authProto = grpc.loadPackageDefinition(definition).rescuenow.auth.v1;
const client = new authProto.AuthService(
  "127.0.0.1:50054",
  grpc.credentials.createInsecure()
);

function call(method: string, request: object, token?: string): Promise<any> {
  const metadata = new grpc.Metadata();
  if (token) {
    metadata.set("authorization", `Bearer ${token}`);
  }
  return new Promise((resolve, reject) => {
    client[method](
      request,
      metadata,
      (error: grpc.ServiceError | null, response: unknown) =>
        error ? reject(error) : resolve(response)
    );
  });
}

async function expectGrpcCode(
  method: string,
  request: object,
  code: grpc.status
): Promise<void> {
  await assert.rejects(call(method, request), (error: grpc.ServiceError) => {
    assert.equal(error.code, code);
    return true;
  });
}

async function main(): Promise<void> {
  const email = `live-test-${randomUUID()}@example.test`;
  const password = `Live-Test-${randomUUID()}!`;
  let userId: string | undefined;

  try {
    await new Promise<void>((resolve, reject) => {
      client.waitForReady(Date.now() + 5000, (error) =>
        error ? reject(error) : resolve()
      );
    });
    console.log("1. Connexion au serveur gRPC 127.0.0.1:50054 : OK");

    const registration = await call("register", {
      fullName: "RescueNow Live Test",
      email,
      password,
    });
    userId = registration.user.id;
    assert.ok(userId);
    assert.equal(registration.user.role, "USER_ROLE_CITIZEN");
    assert.ok(registration.accessToken);
    console.log("2. Register nouvel utilisateur CITIZEN : OK");

    const login = await call("login", { email, password });
    assert.equal(login.user.id, userId);
    assert.equal(login.user.role, "USER_ROLE_CITIZEN");
    assert.ok(login.accessToken);
    console.log("3. Login avec le bon mot de passe : OK");

    const profile = await call(
      "getProfile",
      { userId },
      login.accessToken
    );
    assert.equal(profile.user.id, userId);
    assert.equal(profile.user.email, email);
    assert.equal(profile.user.role, "USER_ROLE_CITIZEN");
    console.log("4. GetProfile avec JWT : OK");

    await expectGrpcCode(
      "getProfile",
      { userId },
      grpc.status.UNAUTHENTICATED
    );
    console.log(
      "5. GetProfile sans JWT : refus attendu (16 UNAUTHENTICATED) : OK"
    );

    await expectGrpcCode(
      "register",
      {
        fullName: "Duplicate Live Test",
        email,
        password,
      },
      grpc.status.ALREADY_EXISTS
    );
    console.log(
      "6. Register avec email déjà utilisé : refus attendu (6 ALREADY_EXISTS) : OK"
    );
  } finally {
    if (userId) {
      const cleanup = await pool.query(
        "DELETE FROM users WHERE id = $1 AND email = $2",
        [userId, email]
      );
      assert.equal(cleanup.rowCount, 1, "compte temporaire non nettoyé");
      console.log("Compte de test temporaire supprimé : OK");
    }
    client.close();
    await pool.end();
  }
}

main().catch((error: unknown) => {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "number"
  ) {
    console.error(`Échec test AuthService, code gRPC ${error.code}`);
  } else {
    console.error("Échec du test AuthService :", error instanceof Error ? error.message : "erreur inconnue");
  }
  process.exitCode = 1;
});
