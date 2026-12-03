import { useEffect, useState } from "react";
import type { Emergency } from "../gen/rescuenow/emergency/v1/emergency_pb";
import { errorMessage } from "../lib/errors";
import {
  readAdminSettings,
  SETTINGS_CHANGED_EVENT,
} from "../lib/localSettings";
import { emergencyClient } from "../api/client";

export function useEmergencies() {
  const [emergencies, setEmergencies] = useState<Emergency[]>([]);
  const [error, setError] = useState("");
  const [live, setLive] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let generation = 0;
    let timer: number | undefined;
    let controller: AbortController | undefined;
    let knownIds: Set<string> | null = null;

    async function load() {
      const currentGeneration = ++generation;
      const requestController = new AbortController();
      controller = requestController;
      try {
        const result = await emergencyClient.listEmergencies(
          {},
          { signal: requestController.signal },
        );
        if (cancelled || currentGeneration !== generation) return;

        const settings = readAdminSettings().value;
        if (
          knownIds &&
          settings.desktopNotifications &&
          typeof Notification !== "undefined" &&
          Notification.permission === "granted"
        ) {
          for (const emergency of result.emergencies) {
            if (!knownIds.has(emergency.id)) {
              new Notification("Nouvelle urgence RescueNow", {
                body: emergency.description || "Une urgence vient d’être signalée.",
              });
            }
          }
        }
        knownIds = new Set(result.emergencies.map((emergency) => emergency.id));
        setEmergencies(result.emergencies);
        setError("");
        setLive(true);
      } catch (requestError) {
        if (cancelled || requestController.signal.aborted || currentGeneration !== generation) return;
        setError(errorMessage(requestError));
        setLive(false);
      } finally {
        if (!cancelled && currentGeneration === generation) {
          const interval = readAdminSettings().value.refreshIntervalSeconds * 1000;
          timer = window.setTimeout(() => void load(), interval);
        }
      }
    }

    function refreshNow() {
      generation += 1;
      if (timer !== undefined) window.clearTimeout(timer);
      controller?.abort();
      void load();
    }

    void load();
    window.addEventListener(SETTINGS_CHANGED_EVENT, refreshNow);
    return () => {
      cancelled = true;
      generation += 1;
      if (timer !== undefined) window.clearTimeout(timer);
      controller?.abort();
      window.removeEventListener(SETTINGS_CHANGED_EVENT, refreshNow);
    };
  }, []);

  return { emergencies, error, live };
}
