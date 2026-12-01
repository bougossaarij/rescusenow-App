import type { PoolClient } from "pg";
import { pool } from "../db/pool";
import { findEmergencyById } from "../db/emergencyRepository";
import {
  EMERGENCY_STATUSES,
  Emergency,
  EmergencyStatus,
  validateEmergencyId,
} from "../domain/emergency";

const CHANNEL = "emergency_status_changes";
type EmergencyListener = (emergency: Emergency) => void;
interface StatusNotification {
  emergencyId: string;
  status: EmergencyStatus;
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

const listeners = new Map<string, Set<EmergencyListener>>();
let notificationQueue = Promise.resolve();

function publish(emergency: Emergency): void {
  for (const listener of listeners.get(emergency.id) ?? []) {
    try {
      listener(emergency);
    } catch (error) {
      console.error("Erreur de diffusion d'une mise a jour Emergency :", error);
    }
  }
}

export function subscribeToEmergency(
  emergencyId: string,
  listener: EmergencyListener
): () => void {
  let emergencyListeners = listeners.get(emergencyId);
  if (!emergencyListeners) {
    emergencyListeners = new Set();
    listeners.set(emergencyId, emergencyListeners);
  }
  emergencyListeners.add(listener);

  return () => {
    emergencyListeners?.delete(listener);
    if (emergencyListeners?.size === 0) {
      listeners.delete(emergencyId);
    }
  };
}

export async function startEmergencyEventListener(): Promise<
  () => Promise<void>
> {
  let listenerClient: PoolClient | undefined;
  let listenerErrorHandler: ((error: Error) => void) | undefined;
  let reconnectTimer: NodeJS.Timeout | undefined;
  let reconnectAttempt = 0;
  let stopping = false;

  const handleNotification = (notification: {
    channel?: string;
    payload?: string;
  }) => {
    if (notification.channel !== CHANNEL || !notification.payload) {
      return;
    }

    const payload = notification.payload;
    notificationQueue = notificationQueue
      .then(async () => {
        const event = parseStatusNotification(payload);
        const current = await findEmergencyById(event.emergencyId);
        if (current) {
          publish({ ...current, status: event.status });
        }
      })
      .catch((error: unknown) => {
        console.error("Notification Emergency PostgreSQL invalide :", error);
      });
  };

  const publishCurrentStates = async () => {
    for (const emergencyId of listeners.keys()) {
      const emergency = await findEmergencyById(emergencyId);
      if (emergency) {
        publish(emergency);
      }
    }
  };

  const scheduleReconnect = () => {
    if (stopping || reconnectTimer) {
      return;
    }
    const delay = Math.min(1000 * 2 ** reconnectAttempt, 30000);
    reconnectAttempt += 1;
    reconnectTimer = setTimeout(() => {
      reconnectTimer = undefined;
      void connectListener()
        .then(async () => {
          reconnectAttempt = 0;
          await publishCurrentStates();
        })
        .catch((error) => {
          console.error("Reconnexion du flux Emergency echouee :", error);
          scheduleReconnect();
        });
    }, delay);
  };

  const connectListener = async () => {
    const client = await pool.connect();
    try {
      await client.query(`LISTEN ${CHANNEL}`);
    } catch (error) {
      client.release(
        error instanceof Error ? error : new Error(String(error))
      );
      throw error;
    }
    if (stopping) {
      client.release();
      return;
    }

    const onError = (error: Error) => {
      if (listenerClient !== client) {
        return;
      }
      listenerClient = undefined;
      listenerErrorHandler = undefined;
      client.release(error);
      console.error("Connexion d'ecoute PostgreSQL perdue :", error);
      scheduleReconnect();
    };

    listenerClient = client;
    listenerErrorHandler = onError;
    client.on("notification", handleNotification);
    client.on("error", onError);
  };

  await connectListener();

  return async () => {
    stopping = true;
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
    }
    if (listenerClient) {
      const client = listenerClient;
      listenerClient = undefined;
      client.removeListener("notification", handleNotification);
      try {
        await client.query(`UNLISTEN ${CHANNEL}`);
      } finally {
        if (listenerErrorHandler) {
          client.removeListener("error", listenerErrorHandler);
          listenerErrorHandler = undefined;
        }
        client.release();
      }
    }
  };
}
