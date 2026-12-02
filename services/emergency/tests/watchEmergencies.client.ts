import * as grpc from "@grpc/grpc-js";
import {
  base,
  callWithClient,
  check,
  createEmergencyClient,
  watchWithClient,
} from "./helpers";

function nextEmergency(
  stream: grpc.ClientReadableStream<any>
): Promise<any> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => stream.cancel(), 5000);
    const finish = (callback: () => void) => {
      clearTimeout(timer);
      stream.removeListener("data", onData);
      stream.removeListener("error", onError);
      callback();
    };
    const onData = (response: any) =>
      finish(() => resolve(response.emergency));
    const onError = (error: grpc.ServiceError) =>
      finish(() => reject(error));

    stream.once("data", onData);
    stream.once("error", onError);
  });
}

async function expectStreamError(
  name: string,
  expectedCode: number,
  stream: grpc.ClientReadableStream<any>
): Promise<void> {
  try {
    await nextEmergency(stream);
    check(name, false);
  } catch (error) {
    const actualCode =
      error instanceof Error && "code" in error ? error.code : undefined;
    check(
      `${name} (code ${String(actualCode)})`,
      actualCode === expectedCode
    );
  }
}

function cancelStream(stream: grpc.ClientReadableStream<any>): void {
  stream.once("error", () => {});
  stream.cancel();
}

async function main() {
  const watcher = createEmergencyClient(
    process.env.WATCH_SERVICE_ADDR ?? "localhost:50051"
  );
  const updater = createEmergencyClient(
    process.env.UPDATE_SERVICE_ADDR ?? "localhost:50052"
  );
  let stream: grpc.ClientReadableStream<any> | undefined;

  try {
    const created = (
      await callWithClient(updater, "createEmergency", base)
    ).emergency;
    stream = watchWithClient(watcher, created.id);

    const snapshot = await nextEmergency(stream);
    check(
      "Etat initial",
      snapshot.id === created.id &&
        snapshot.status === "EMERGENCY_STATUS_REPORTED"
    );

    const assignedEvent = nextEmergency(stream);
    await callWithClient(updater, "updateEmergencyStatus", {
      id: created.id,
      newStatus: "EMERGENCY_STATUS_ASSIGNED",
      ambulance: {
        ambulanceId: "amb-stream-test",
        plateNumber: "STREAM-TEST",
        crewName: "Equipe test",
      },
    }, "DISPATCH");
    const assigned = await assignedEvent;
    check(
      "Mise a jour depuis l'autre processus",
      assigned.status === "EMERGENCY_STATUS_ASSIGNED"
    );

    await expectStreamError(
      "Identifiant invalide",
      grpc.status.INVALID_ARGUMENT,
      watchWithClient(watcher, "invalid-id")
    );
    await expectStreamError(
      "Urgence inconnue",
      grpc.status.NOT_FOUND,
      watchWithClient(
        watcher,
        "00000000-0000-0000-0000-000000000000"
      )
    );
  } finally {
    if (stream) {
      cancelStream(stream);
    }
    watcher.close();
    updater.close();
  }
}

main().catch((error: unknown) => {
  console.error("Erreur du test WatchEmergencies :", error);
  process.exitCode = 1;
});
