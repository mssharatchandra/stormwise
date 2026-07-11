import { describe, expect, it } from "vitest";
import {
  computeRisk,
  detectPhase,
  floodSignalScore,
  rainfallScore,
  terrainScore,
  toLevel,
  WEIGHTS,
} from "@/lib/risk/engine";
import type { FloodSignal, RainfallOutlook, TerrainContext } from "@/lib/types";

const dryDay: RainfallOutlook = {
  currentMmPerHour: 0,
  next6hMm: 0,
  next24hMm: 0,
  next72hMm: 0,
  probabilityMax24h: 0,
};

const cloudburst: RainfallOutlook = {
  currentMmPerHour: 30,
  next6hMm: 80,
  next24hMm: 210,
  next72hMm: 350,
  probabilityMax24h: 100,
};

const imdVeryHeavy: RainfallOutlook = {
  currentMmPerHour: 4,
  next6hMm: 30,
  next24hMm: 120,
  next72hMm: 180,
  probabilityMax24h: 90,
};

const highGround: TerrainContext = {
  elevationM: 920,
  relativeElevationM: 6,
  nearestHotspotKm: 5,
  nearestHotspotName: null,
};

const underpass: TerrainContext = {
  elevationM: 890,
  relativeElevationM: -6,
  nearestHotspotKm: 0,
  nearestHotspotName: "KR Circle Underpass",
};

const calmRiver: FloodSignal = { riverDischargeM3s: 5, dischargeRatio: 1 };
const swollenRiver: FloodSignal = { riverDischargeM3s: 40, dischargeRatio: 3 };

describe("weights", () => {
  it("sum to 1 so composite stays on the 0–100 scale", () => {
    expect(WEIGHTS.rainfall + WEIGHTS.terrain + WEIGHTS.floodSignal).toBeCloseTo(1);
  });
});

describe("rainfallScore", () => {
  it("is 0 on a dry day and 100 in an extreme cloudburst", () => {
    expect(rainfallScore(dryDay)).toBe(0);
    expect(rainfallScore(cloudburst)).toBe(100);
  });

  it("scores IMD 'very heavy' (≥115.6mm/24h) well into the upper half", () => {
    expect(rainfallScore(imdVeryHeavy)).toBeGreaterThan(50);
  });

  it("is monotonic in 24h accumulation", () => {
    const at = (mm: number) => rainfallScore({ ...dryDay, next24hMm: mm, probabilityMax24h: 80 });
    expect(at(10)).toBeLessThan(at(64.5));
    expect(at(64.5)).toBeLessThan(at(115.6));
    expect(at(115.6)).toBeLessThan(at(204.5));
  });

  it("does not discount rain that is already falling by forecast probability", () => {
    const observedOnly: RainfallOutlook = { ...dryDay, currentMmPerHour: 20, probabilityMax24h: 0 };
    expect(rainfallScore(observedOnly)).toBeGreaterThanOrEqual(75);
  });

  it("tempers forecast-only rain by probability", () => {
    const certain = rainfallScore({ ...dryDay, next24hMm: 100, probabilityMax24h: 100 });
    const uncertain = rainfallScore({ ...dryDay, next24hMm: 100, probabilityMax24h: 20 });
    expect(uncertain).toBeLessThan(certain);
  });
});

describe("terrainScore", () => {
  it("ranks an underpass on a hotspot far above local high ground", () => {
    expect(terrainScore(underpass)).toBeGreaterThan(90);
    expect(terrainScore(highGround)).toBeLessThan(10);
  });

  it("decays with distance from the nearest hotspot", () => {
    const at = (km: number) => terrainScore({ ...underpass, nearestHotspotKm: km });
    expect(at(0)).toBeGreaterThan(at(0.5));
    expect(at(0.5)).toBeGreaterThan(at(2));
  });
});

describe("floodSignalScore", () => {
  it("treats normal discharge as background and swollen catchments as high", () => {
    expect(floodSignalScore(calmRiver)).toBeLessThanOrEqual(15);
    expect(floodSignalScore(swollenRiver)).toBeGreaterThanOrEqual(90);
  });
});

describe("toLevel", () => {
  it("maps score bands to levels at the documented boundaries", () => {
    expect(toLevel(0)).toBe("low");
    expect(toLevel(24.9)).toBe("low");
    expect(toLevel(25)).toBe("moderate");
    expect(toLevel(50)).toBe("high");
    expect(toLevel(75)).toBe("severe");
    expect(toLevel(100)).toBe("severe");
  });
});

describe("detectPhase", () => {
  it("is 'during' when rain is falling", () => {
    expect(detectPhase({ ...dryDay, currentMmPerHour: 3 }, 0)).toBe("during");
  });
  it("is 'after' when it rained recently but the outlook is quiet", () => {
    expect(detectPhase(dryDay, 45)).toBe("after");
  });
  it("is 'before' otherwise", () => {
    expect(detectPhase({ ...dryDay, next24hMm: 80 }, 0)).toBe("before");
  });
});

describe("computeRisk", () => {
  it("keeps a dry hotspot low: terrain alone is not a hazard", () => {
    const risk = computeRisk(dryDay, underpass, calmRiver, 0);
    expect(risk.level).toBe("low");
    expect(risk.composite).toBeLessThan(25);
  });

  it("flags severe risk for a cloudburst over a hotspot with a swollen catchment", () => {
    const risk = computeRisk(cloudburst, underpass, swollenRiver, 10);
    expect(risk.level).toBe("severe");
    expect(risk.phase).toBe("during");
  });

  it("same inputs give identical outputs (determinism)", () => {
    const a = computeRisk(imdVeryHeavy, underpass, swollenRiver, 5);
    const b = computeRisk(imdVeryHeavy, underpass, swollenRiver, 5);
    expect(a).toEqual(b);
  });

  it("high ground in heavy rain stays below a hotspot in the same rain", () => {
    const safe = computeRisk(imdVeryHeavy, highGround, calmRiver, 5);
    const risky = computeRisk(imdVeryHeavy, underpass, calmRiver, 5);
    expect(safe.composite).toBeLessThan(risky.composite);
  });
});
