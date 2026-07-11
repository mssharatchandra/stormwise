import { describe, expect, it } from "vitest";
import { median, samplePolyline, scoreRoute, scoreSegment } from "@/lib/risk/route";
import type { LatLng, RainfallOutlook } from "@/lib/types";

const heavyRain: RainfallOutlook = {
  currentMmPerHour: 12,
  next6hMm: 40,
  next24hMm: 90,
  next72hMm: 150,
  probabilityMax24h: 95,
};

function line(n: number): LatLng[] {
  // Straight line through central Bengaluru, ~11km end to end.
  return Array.from({ length: n }, (_, i) => ({
    lat: 12.9 + (i / (n - 1)) * 0.1,
    lng: 77.58 + (i / (n - 1)) * 0.05,
  }));
}

describe("median", () => {
  it("handles odd, even and empty inputs", () => {
    expect(median([3, 1, 2])).toBe(2);
    expect(median([4, 1, 2, 3])).toBe(2.5);
    expect(median([])).toBe(0);
  });
});

describe("samplePolyline", () => {
  it("keeps endpoints and bounds the sample count", () => {
    const route = line(500);
    const sampled = samplePolyline(route, 60);
    expect(sampled.length).toBe(60);
    expect(sampled[0]).toEqual(route[0]);
    expect(sampled[sampled.length - 1]).toEqual(route[route.length - 1]);
  });

  it("returns short routes unchanged", () => {
    const route = line(10);
    expect(samplePolyline(route, 60)).toEqual(route);
  });
});

describe("scoreSegment", () => {
  it("scores a deep dip near a hotspot in rain far above flat distant ground", () => {
    const dangerous = scoreSegment(8, 0.05, 90);
    const benign = scoreSegment(0, 5, 90);
    expect(dangerous).toBeGreaterThan(70);
    expect(benign).toBeLessThan(10);
  });

  it("keeps a residual floor for mapped dips even with zero rain", () => {
    const noRain = scoreSegment(8, 0.05, 0);
    expect(noRain).toBeGreaterThan(0);
    expect(noRain).toBeLessThan(25);
  });
});

describe("scoreRoute", () => {
  it("surfaces the worst dip as the dominant chokepoint", () => {
    const points = line(11);
    // Flat 900m route with one 8m dip in the middle (index 5).
    const elevations = [900, 900, 900, 900, 900, 892, 900, 900, 900, 900, 900];
    const result = scoreRoute(
      {
        points,
        elevations,
        rainfall: heavyRain,
        distanceKm: 11.2,
        durationMin: 38,
        geometry: points,
      },
      85
    );
    expect(result.segments.length).toBe(10);
    expect(result.worstSegment).not.toBeNull();
    // Both segments touching index 5 dip; the worst must include it.
    expect(result.worstSegment!.dipBelowMedianM).toBe(8);
    expect(result.overallScore).toBeGreaterThanOrEqual(result.worstSegment!.score * 0.7 - 1);
    expect(["high", "severe", "moderate"]).toContain(result.overallLevel);
  });

  it("is deterministic", () => {
    const points = line(5);
    const elevations = [900, 898, 902, 899, 901];
    const input = {
      points,
      elevations,
      rainfall: heavyRain,
      distanceKm: 5,
      durationMin: 20,
      geometry: points,
    };
    expect(scoreRoute(input, 60)).toEqual(scoreRoute(input, 60));
  });
});
