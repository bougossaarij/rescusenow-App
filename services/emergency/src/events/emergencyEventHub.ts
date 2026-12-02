import type { EventEmitter } from "node:events";
import {
  EMERGENCY_STATUSES,
  Emergency,
  EmergencyStatus,
  validateEmergencyId,
} from "../domain/emergency";

const CHANNEL = "emergency_status_changes";
const MAX_RETRY_DELAY_MS = 30_000;

interface StatusNotification {
  emergencyId: string;
  status: EmergencyStatus;
}

interface PgNotification {
  channel?: string;
  payload?: string;
}

export interface EmergencyListenerClient extends EventEmitter {
  query(queryText: string): Promise<unknown>;
  release(error?: Error): void;
}

type RetryScheduler = (
  callback: () => Promise<void>,
  delayMs: number
) => () => void;

export interface EmergencyEventHubDependencies {
  connect(): Promise<EmergencyListenerClient>;
  findEmergencyById(id: string): Promise<Emergency | null>;
  scheduleRetry?: RetryScheduler;
}

interface ActiveListener {
  client: EmergencyListenerClient;
  onNotification(notification: PgNotification): void;
  onError(error: Error): void;
  release(error?: Error): void;
}

function isEmergencyStatus(value: unknown): value is EmergencyStatus {
  return (
    typeof value === "string" &&
    (EMERGENCY_STATUSES as readonly string[]).includes(value)
  );
}

function parseStatusNotification(payload: string): StatusNotification {
  const value: unknown = JSON.parse(payload);
  if (
    typeof value !== "object" ||
    value === null ||
    !("id" in value) ||
    typeof value.id !== "string" ||
    !("status" in value) ||
    !isEmergencyStatus(value.status)
  ) {
    throw new Error("payload de statut invalide");
  }
  return {
    emergencyId: validateEmergencyId(value.id),
    status: value.status,
  };
}

function asError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}

function retryDelay(attempt: number): number {
  return Math.min(1000 * 2 ** attempt, MAX_RETRY_DELAY_MS);
}

function scheduleWithTimeout(
  callback: () => Promise<void>,
  delayMs: number
): () => void {
  const timer = setTimeout(() => {
    void callback().catch((error: unknown) => {
      console.error("Erreur pendant une tentative de reprise Emergency :", error);
    });
  }, delayMs);
  return () => clearTimeout(timer);
}

export function createEmergencyEventHub(
  dependencies: EmergencyEventHubDependencies
): {
  subscribeToEmergency(
    emergencyId: string,
    listener: (emergency: Emergency) => void
  ): () => void;
  startEmergencyEventListener(): Promise<() => Promise<void>>;
} {
  const listeners = new Map<string, Set<(emergency: Emergency) => void>>();
  const scheduleRetry = dependencies.scheduleRetry ?? scheduleWithTimeout;
  let notificationQueue = Promise.resolve();
  let activeListener: ActiveListener | undefined;
  let connectionAttempt: Promise<boolean> | undefined;
  let reconnectCancellation: (() => void) | undefined;
  let stateRefreshCancellation: (() => void) | undefined;
  let reconnectAttempt = 0;
  let stateRefreshAttempt = 0;
  let started = false;
  let stopping = false;

  function publish(emergency: Emergency): void {
    if (stopping) {
      return;
    }
    for (const listener of [
      ...(listeners.get(emergency.id) ?? []),
    ]) {
      try {
        listener(emergency);
      } catch (error) {
        console.error(
          "Erreur de diffusion d'une mise a jour Emergency :",
          error
        );
      }
    }
  }

  function subscribeToEmergency(
    emergencyId: string,
    listener: (emergency: Emergency) => void
  ): () => void {
    let emergencyListeners = listeners.get(emergencyId);
    if (!emergencyListeners) {
      emergencyListeners = new Set();
      listeners.set(emergencyId, emergencyListeners);
    }
    emergencyListeners.add(listener);

    return () => {
      const currentListeners = listeners.get(emergencyId);
      if (!currentListeners) {
        return;
      }
      currentListeners.delete(listener);
      if (currentListeners.size === 0) {
        listeners.delete(emergencyId);
      }
    };
  }

  function cancelStateRefresh(): void {
    stateRefreshCancellation?.();
    stateRefreshCancellation = undefined;
  }

  async function publishCurrentStates(): Promise<void> {
    for (const emergencyId of [...listeners.keys()]) {
      const emergency = await dependencies.findEmergencyById(emergencyId);
      if (emergency) {
        publish(emergency);
      }
    }
  }

  function scheduleStateRefresh(): void {
    if (stopping || !activeListener || stateRefreshCancellation) {
      return;
    }

    const delay = retryDelay(stateRefreshAttempt);
    stateRefreshAttempt += 1;
    stateRefreshCancellation = scheduleRetry(async () => {
      stateRefreshCancellation = undefined;
      await refreshCurrentStates();
    }, delay);
  }

  async function refreshCurrentStates(): Promise<void> {
    if (stopping || !activeListener) {
      return;
    }
    try {
      await publishCurrentStates();
      stateRefreshAttempt = 0;
    } catch (error) {
      console.error("Republication des urgences Emergency echouee :", error);
      scheduleStateRefresh();
    }
  }

  function scheduleReconnect(): void {
    if (stopping || activeListener || reconnectCancellation) {
      return;
    }

    const delay = retryDelay(reconnectAttempt);
    reconnectAttempt += 1;
    reconnectCancellation = scheduleRetry(async () => {
      reconnectCancellation = undefined;
      if (stopping) {
        return;
      }

      try {
        const connected = await connectListener();
        if (!connected || stopping) {
          return;
        }
        reconnectAttempt = 0;
        stateRefreshAttempt = 0;
        await refreshCurrentStates();
      } catch (error) {
        console.error("Reconnexion du flux Emergency echouee :", error);
        scheduleReconnect();
      }
    }, delay);
  }

  function handleNotification(notification: PgNotification): void {
    if (stopping || notification.channel !== CHANNEL || !notification.payload) {
      return;
    }

    const payload = notification.payload;
    notificationQueue = notificationQueue
      .then(async () => {
        if (stopping) {
          return;
        }
        const event = parseStatusNotification(payload);
        const current = await dependencies.findEmergencyById(
          event.emergencyId
        );
        if (current && !stopping) {
          publish({ ...current, status: event.status });
        }
      })
      .catch((error: unknown) => {
        console.error("Notification Emergency PostgreSQL invalide :", error);
        scheduleStateRefresh();
      });
  }

  async function establishListener(): Promise<boolean> {
    const client = await dependencies.connect();
    let released = false;
    const release = (error?: Error) => {
      if (released) {
        return;
      }
      released = true;
      client.release(error);
    };

    if (stopping) {
      release();
      return false;
    }

    let setupError: Error | undefined;
    const onSetupError = (error: Error) => {
      setupError = error;
    };
    client.on("notification", handleNotification);
    client.on("error", onSetupError);

    try {
      await client.query(`LISTEN ${CHANNEL}`);
      if (setupError) {
        throw setupError;
      }

      if (stopping) {
        client.removeListener("notification", handleNotification);
        try {
          await client.query(`UNLISTEN ${CHANNEL}`);
          if (setupError) {
            throw setupError;
          }
          release();
        } catch (error) {
          release(asError(setupError ?? error));
          console.error("Nettoyage du listener Emergency echoue :", error);
        } finally {
          client.removeListener("error", onSetupError);
        }
        return false;
      }

      const connection: ActiveListener = {
        client,
        onNotification: handleNotification,
        onError: () => {},
        release,
      };
      connection.onError = (error: Error) => {
        if (activeListener !== connection) {
          return;
        }
        activeListener = undefined;
        client.removeListener("notification", connection.onNotification);
        client.removeListener("error", connection.onError);
        connection.release(error);
        cancelStateRefresh();
        if (!stopping) {
          console.error("Connexion d'ecoute PostgreSQL perdue :", error);
          scheduleReconnect();
        }
      };

      activeListener = connection;
      client.on("error", connection.onError);
      client.removeListener("error", onSetupError);
      return true;
    } catch (error) {
      client.removeListener("notification", handleNotification);
      client.removeListener("error", onSetupError);
      release(asError(error));
      throw error;
    }
  }

  function connectListener(): Promise<boolean> {
    if (stopping) {
      return Promise.resolve(false);
    }
    if (activeListener) {
      return Promise.resolve(true);
    }
    if (connectionAttempt) {
      return connectionAttempt;
    }

    const attempt = establishListener();
    connectionAttempt = attempt;
    void attempt.then(
      () => {
        if (connectionAttempt === attempt) {
          connectionAttempt = undefined;
        }
      },
      () => {
        if (connectionAttempt === attempt) {
          connectionAttempt = undefined;
        }
      }
    );
    return attempt;
  }

  async function stopListener(): Promise<void> {
    stopping = true;
    reconnectCancellation?.();
    reconnectCancellation = undefined;
    cancelStateRefresh();

    if (connectionAttempt) {
      await connectionAttempt.catch(() => false);
    }

    const connection = activeListener;
    if (connection) {
      connection.client.removeListener(
        "notification",
        connection.onNotification
      );
      try {
        await connection.client.query(`UNLISTEN ${CHANNEL}`);
      } catch (error) {
        connection.release(asError(error));
        throw error;
      } finally {
        connection.client.removeListener("error", connection.onError);
        if (activeListener === connection) {
          activeListener = undefined;
        }
        connection.release();
      }
    }

    await notificationQueue;
    for (const emergencyListeners of listeners.values()) {
      emergencyListeners.clear();
    }
    listeners.clear();
  }

  async function startEmergencyEventListener(): Promise<
    () => Promise<void>
  > {
    if (started) {
      throw new Error("Le listener Emergency est deja demarre");
    }
    started = true;
    try {
      await connectListener();
    } catch (error) {
      started = false;
      throw error;
    }

    let stopPromise: Promise<void> | undefined;
    return () => {
      stopPromise ??= stopListener();
      return stopPromise;
    };
  }

  return {
    subscribeToEmergency,
    startEmergencyEventListener,
  };
}

const productionEventHub = createEmergencyEventHub({
  async connect() {
    const { pool } = await import("../db/pool.js");
    return pool.connect();
  },
  async findEmergencyById(id) {
    const repository = await import("../db/emergencyRepository.js");
    return repository.findEmergencyById(id);
  },
});

export const subscribeToEmergency =
  productionEventHub.subscribeToEmergency;
export const startEmergencyEventListener =
  productionEventHub.startEmergencyEventListener;
