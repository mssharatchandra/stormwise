import { afterEach, describe, expect, it, vi } from "vitest";
import { clearProfile, compactProfileLabel, loadProfile, saveProfile } from "@/lib/store/profile";
import type { Profile } from "@/lib/types";

const profile: Profile = {
  name: "Resident",
  home: { lat: 12.9716, lng: 77.5946 },
  homeLabel: "Bengaluru",
  work: null,
  workLabel: null,
  commuteMode: "wfh",
  dwelling: "apartment-high",
  householdAdults: 2,
  householdChildren: 0,
  householdElderly: 0,
  hasPets: false,
  hasMedicalNeeds: false,
  hasVehicleInBasement: false,
  locale: "en",
};

function localStorageStub() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  };
}

afterEach(() => vi.unstubAllGlobals());

describe("profile persistence", () => {
  it("round-trips a validated household profile", () => {
    const localStorage = localStorageStub();
    vi.stubGlobal("window", { localStorage });
    saveProfile(profile);
    expect(loadProfile()).toEqual(profile);
  });

  it("compacts long geocoder labels before storing them", () => {
    const localStorage = localStorageStub();
    vi.stubGlobal("window", { localStorage });
    const longLabel = [
      "Manyata Embassy Business Park",
      "Nagavara",
      "Thanisandra Main Road",
      "Bengaluru North",
      "Bengaluru Urban District",
      "Karnataka",
      "560045",
      "India",
    ].join(", ");

    saveProfile({
      ...profile,
      homeLabel: longLabel,
      work: { lat: 12.99, lng: 77.62 },
      workLabel: longLabel,
    });

    const stored = loadProfile();
    expect(stored?.homeLabel.length).toBeLessThanOrEqual(120);
    expect(stored?.workLabel?.length).toBeLessThanOrEqual(120);
    expect(stored?.homeLabel).toContain("Manyata Embassy Business Park");
  });

  it("provides a compact display label for dropdown results", () => {
    expect(compactProfileLabel("A, B, C, D, E, F".repeat(30)).length).toBeLessThanOrEqual(120);
  });

  it("rejects corrupt or invalid storage", () => {
    const localStorage = localStorageStub();
    vi.stubGlobal("window", { localStorage });
    localStorage.setItem("stormwise:profile", "not-json");
    expect(loadProfile()).toBeNull();
    localStorage.setItem("stormwise:profile", JSON.stringify({ name: "Incomplete" }));
    expect(loadProfile()).toBeNull();
  });

  it("migrates the legacy storage key and clears both keys", () => {
    const localStorage = localStorageStub();
    vi.stubGlobal("window", { localStorage });
    localStorage.setItem("monsoon-mitra:profile", JSON.stringify(profile));
    expect(loadProfile()).toEqual(profile);
    expect(localStorage.getItem("monsoon-mitra:profile")).toBeNull();
    expect(localStorage.getItem("stormwise:profile")).not.toBeNull();
    clearProfile();
    expect(loadProfile()).toBeNull();
  });
});
