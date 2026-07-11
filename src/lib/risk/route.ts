import { nearestHotspot } from "@/lib/risk/hotspots";
import { toLevel } from "@/lib/risk/engine";
import type {
  CommuteRisk,
  FloodHotspot,
  LatLng,
  RainfallOutlook,
  RouteSegmentRisk,
} from "@/lib/types";

/**
 * Commute digital twin: scores a real road route segment-by-segment.
 *
 * The insight: urban flood casualties happen at *dips* — underpasses and
 * low pockets where water ponds. A route's danger is not its average
 * elevation but its worst dip near a known hotspot while rain is active.
 * All functions here are pure; route geometry and elevations arrive from
 * the data layer.
 */

const clamp = (v: number, lo = 0, hi = 100): number => Math.min(hi, Math.max(lo, v));

/** Median of a non-empty list (returns 0 for empty input). */
export function median(values: readonly number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
}

/**
 * Downsample a route polyline to at most `maxPoints` vertices, always
 * keeping the endpoints. Elevation APIs are batched, so we bound the batch.
 */
export function samplePolyline(geometry: readonly LatLng[], maxPoints = 60): LatLng[] {
  if (geometry.length <= maxPoints) return [...geometry];
  const step = (geometry.length - 1) / (maxPoints - 1);
  const out: LatLng[] = [];
  for (let i = 0; i < maxPoints; i++) {
    out.push(geometry[Math.round(i * step)]!);
  }
  return out;
}

export interface ScoredRouteInput {
  /** Sampled route points, in travel order. */
  points: readonly LatLng[];
  /** Elevation (m) for each sampled point, same order/length as points. */
  elevations: readonly number[];
  rainfall: RainfallOutlook;
  distanceKm: number;
  durationMin: number;
  /** Full route geometry for rendering (not just the samples). */
  geometry: readonly LatLng[];
  hotspots?: readonly FloodHotspot[];
}

/**
 * Score one segment. Danger = how deep the dip is × how close a mapped
 * hotspot is × how much rain is in play. A dip with no rain scores low;
 * flat ground far from hotspots scores low even in heavy rain.
 */
export function scoreSegment(
  dipBelowMedianM: number,
  nearestHotspotKm: number,
  rainfallLoad: number // 0–100, from rainfallScore()
): number {
  const dip = clamp((dipBelowMedianM / 8) * 100); // 8m dip ≈ deep underpass
  const proximity = 100 * Math.exp(-nearestHotspotKm / 0.8);
  const staticVulnerability = Math.max(dip, 0.8 * proximity);
  // Rain gates the hazard: 0 rain → 15% residual (a mapped dip is never
  // "no risk" in monsoon season), full rain load → 100%.
  const rainGate = 0.15 + 0.85 * (rainfallLoad / 100);
  return clamp(staticVulnerability * rainGate);
}

export function scoreRoute(input: ScoredRouteInput, rainfallLoad: number): CommuteRisk {
  const { points, elevations } = input;
  const med = median(elevations);

  const segments: RouteSegmentRisk[] = [];
  for (let i = 0; i + 1 < points.length; i++) {
    const start = points[i]!;
    const end = points[i + 1]!;
    const midpoint: LatLng = {
      lat: (start.lat + end.lat) / 2,
      lng: (start.lng + end.lng) / 2,
    };
    const elevationM = Math.min(elevations[i] ?? med, elevations[i + 1] ?? med);
    const dipBelowMedianM = Math.max(0, med - elevationM);
    const near = nearestHotspot(midpoint, input.hotspots);
    const score = scoreSegment(dipBelowMedianM, near.distanceKm, rainfallLoad);
    segments.push({
      start,
      end,
      midpoint,
      elevationM,
      dipBelowMedianM,
      nearestHotspotKm: Number(near.distanceKm.toFixed(3)),
      nearestHotspotName: near.hotspot?.name ?? null,
      score: Math.round(score),
      level: toLevel(score),
    });
  }

  const worstSegment = segments.reduce<RouteSegmentRisk | null>(
    (worst, s) => (worst === null || s.score > worst.score ? s : worst),
    null
  );
  // Overall = blend of the single worst chokepoint (dominant term — one
  // flooded underpass blocks the commute) and the route-wide mean.
  const meanScore =
    segments.length > 0 ? segments.reduce((a, s) => a + s.score, 0) / segments.length : 0;
  const overallScore = clamp(0.7 * (worstSegment?.score ?? 0) + 0.3 * meanScore);

  return {
    distanceKm: Number(input.distanceKm.toFixed(2)),
    durationMin: Math.round(input.durationMin),
    segments,
    worstSegment,
    overallScore: Math.round(overallScore),
    overallLevel: toLevel(overallScore),
    geometry: [...input.geometry],
  };
}
