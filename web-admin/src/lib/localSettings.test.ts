import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  applyTheme,
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
  PROFILE_CHANGED_EVENT,
  readAdminProfile,
  readAdminSettings,
  saveAdminProfile,
  saveAdminSettings,
  SETTINGS_CHANGED_EVENT,
} from "./localSettings";

describe("local admin preferences", () => {
  let values: Map<string, string>;

  beforeEach(() => {
    values = new Map();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, String(value)),
      removeItem: (key: string) => values.delete(key),
      clear: () => values.clear(),
      key: (index: number) => Array.from(values.keys())[index] ?? null,
      get length() {
        return values.size;
      },
    });
    vi.stubGlobal("window", { dispatchEvent: vi.fn() });
    vi.stubGlobal("document", { documentElement: { dataset: {} } });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("uses default profile and settings when nothing has been saved", () => {
    expect(readAdminProfile().value).toEqual(DEFAULT_PROFILE);
    expect(readAdminSettings().value).toEqual(DEFAULT_SETTINGS);
  });

  it("persists settings and emits the settings-changed event", () => {
    const settings = {
      theme: "dark",
      refreshIntervalSeconds: 5,
      desktopNotifications: true,
    } as const;
    const dispatchEvent = vi.fn();
    vi.stubGlobal("window", { dispatchEvent });

    saveAdminSettings(settings);

    expect(readAdminSettings().value).toEqual(settings);
    expect(dispatchEvent).toHaveBeenCalledWith(
      expect.objectContaining({ type: SETTINGS_CHANGED_EVENT }),
    );
  });

  it("persists profile changes and emits the profile-changed event", () => {
    const profile = {
      fullName: "Test Admin",
      email: "test@example.com",
      avatarDataUrl: "",
    };
    const dispatchEvent = vi.fn();
    vi.stubGlobal("window", { dispatchEvent });

    saveAdminProfile(profile);

    expect(readAdminProfile().value).toEqual(profile);
    expect(dispatchEvent).toHaveBeenCalledWith(
      expect.objectContaining({ type: PROFILE_CHANGED_EVENT }),
    );
  });

  it("applies the selected theme to the document root", () => {
    const documentElement = { dataset: {} as Record<string, string> };
    vi.stubGlobal("document", { documentElement });

    applyTheme("dark");

    expect(documentElement.dataset.theme).toBe("dark");
  });

  it("falls back to defaults and warns when stored settings are invalid", () => {
    localStorage.setItem(
      "rescuenow.admin-settings",
      JSON.stringify({
        theme: "neon",
        refreshIntervalSeconds: 5,
        desktopNotifications: false,
      }),
    );

    const result = readAdminSettings();

    expect(result.value).toEqual(DEFAULT_SETTINGS);
    expect(result.warning).toBeTruthy();
  });
});
