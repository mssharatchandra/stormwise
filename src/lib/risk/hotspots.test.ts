import { describe, expect, it } from "vitest";
import { BENGALURU_HOTSPOTS, haversineKm, nearestHotspot } from "@/lib/risk/hotspots";
import { FloodHotspotSchema } from "@/lib/types";

describe("BENGALURU_HOTSPOTS dataset", () => {
  it("every entry satisfies the FloodHotspot contract", () => {
    for (const h of BENGALURU_HOTSPOTS) {
      expect(() => FloodHotspotSchema.parse(h)).not.toThrow();
    }
  });

  it("has unique ids", () => {
    const ids = BENGALURU_HOTSPOTS.map((h) => h.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("all points lie within greater Bengaluru", () => {
    for (const h of BENGALURU_HOTSPOTS) {
      expect(h.location.lat).toBeGreaterThan(12.7);
      expect(h.location.lat).toBeLessThan(13.25);
      expect(h.location.lng).toBeGreaterThan(77.3);
      expect(h.location.lng).toBeLessThan(77.9);
    }
  });
});

describe("haversineKm", () => {
  it("is 0 for identical points and symmetric", () => {
    const a = { lat: 12.97, lng: 77.59 };
    const b = { lat: 12.92, lng: 77.62 };
    expect(haversineKm(a, a)).toBe(0);
    expect(haversineKm(a, b)).toBeCloseTo(haversineKm(b, a), 10);
  });

  it("matches a known Bengaluru distance (MG Road ↔ Silk Board ≈ 6–8km)", () => {
    const mgRoad = { lat: 12.9757, lng: 77.6011 };
    const silkBoard = { lat: 12.9166, lng: 77.6229 };
    const d = haversineKm(mgRoad, silkBoard);
    expect(d).toBeGreaterThan(5);
    expect(d).toBeLessThan(9);
  });
});

describe("nearestHotspot", () => {
  it("finds Silk Board for a point at Silk Board", () => {
    const { hotspot, distanceKm } = nearestHotspot({ lat: 12.9166, lng: 77.6229 });
    expect(hotspot?.id).toBe("silk-board");
    expect(distanceKm).toBeCloseTo(0, 5);
  });

  it("returns null hotspot for an empty dataset", () => {
    const { hotspot, distanceKm } = nearestHotspot({ lat: 12.97, lng: 77.59 }, []);
    expect(hotspot).toBeNull();
    expect(distanceKm).toBe(Number.POSITIVE_INFINITY);
  });
});
