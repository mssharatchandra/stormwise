import type {
  FloodSignal,
  MonsoonPhase,
  RainfallOutlook,
  RiskBreakdown,
  RiskLevel,
  TerrainContext,
} from "@/lib/types";

/**
 * Stormwise risk engine.
 *
 * Pure, deterministic functions: same inputs ⇒ same outputs. No I/O, no
 * clock reads. All thresholds are drawn from published standards so every
 * number in the UI is defensible:
 *
 * - Rainfall categories follow the India Meteorological Department (IMD)
 *   24-hour classification: heavy ≥ 64.5mm, very heavy ≥ 115.6mm,
 *   extremely heavy ≥ 204.5mm. Hourly intensity ≥ 15mm/h is treated as an
 *   active cloudburst-grade spell for an urban catchment.
 * - Terrain vulnerability follows the standard urban-flood observation that
 *   low-lying pockets and mapped hotspots flood first (BBMP/KSNDMC lists).
 * - Flood signal uses GloFAS river discharge relative to its trailing
 *   median — a swollen catchment drains slower, amplifying local risk.
 */

/** Component weights; must sum to 1. Rainfall dominates: no rain, no flood. */
export const WEIGHTS = { rainfall: 0.5, terrain: 0.3, floodSignal: 0.2 } as const;

const clamp = (v: number, lo = 0, hi = 100): number => Math.min(hi, Math.max(lo, v));

/**
 * Piecewise-linear interpolation over [x, score] breakpoints.
 * Breakpoints must be sorted by x ascending.
 */
function interpolate(x: number, points: readonly (readonly [number, number])[]): number {
  const first = points[0];
  if (!first) return 0;
  if (x <= first[0]) return first[1];
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1]!;
    const cur = points[i]!;
    if (x <= cur[0]) {
      const t = (x - prev[0]) / (cur[0] - prev[0]);
      return prev[1] + t * (cur[1] - prev[1]);
    }
  }
  return points[points.length - 1]![1];
}

/**
 * Rainfall load score (0–100).
 * Blends near-term intensity (what is falling now / next 6h — what floods
 * underpasses) with accumulation (24h/72h totals — what saturates lakes and
 * drains), scaled by forecast confidence.
 */
export function rainfallScore(r: RainfallOutlook): number {
  // Hourly intensity: 5mm/h noticeable, 15mm/h cloudburst-grade, 30mm/h extreme.
  const intensity = interpolate(r.currentMmPerHour, [
    [0, 0],
    [2, 10],
    [5, 30],
    [15, 75],
    [30, 100],
  ]);
  const burst6h = interpolate(r.next6hMm, [
    [0, 0],
    [10, 20],
    [25, 50],
    [50, 85],
    [80, 100],
  ]);
  // IMD 24h categories: 64.5 heavy / 115.6 very heavy / 204.5 extremely heavy.
  const accum24h = interpolate(r.next24hMm, [
    [0, 0],
    [15.5, 15],
    [64.5, 55],
    [115.6, 80],
    [204.5, 100],
  ]);
  const accum72h = interpolate(r.next72hMm, [
    [0, 0],
    [50, 25],
    [120, 55],
    [250, 90],
    [350, 100],
  ]);

  const raw =
    0.35 * Math.max(intensity, burst6h) + 0.4 * accum24h + 0.25 * accum72h;
  // Low forecast probability tempers the outlook-driven part, never the
  // observed intensity: rain already falling is a fact, not a forecast.
  const confidence = 0.5 + 0.5 * (r.probabilityMax24h / 100);
  return clamp(Math.max(intensity, raw * confidence));
}

/**
 * Terrain vulnerability score (0–100).
 * Low-lying relative elevation and proximity to a mapped flood hotspot both
 * raise vulnerability. Proximity decays exponentially (~800m e-folding):
 * being on the hotspot is decisive, 2km away is background.
 */
export function terrainScore(t: TerrainContext): number {
  // relativeElevation: -6m (deep pocket) → 100 ... +6m (local high ground) → 0.
  const lowLying = interpolate(t.relativeElevationM, [
    [-6, 100],
    [-2, 70],
    [0, 40],
    [2, 15],
    [6, 0],
  ]);
  const hotspotProximity = 100 * Math.exp(-t.nearestHotspotKm / 0.8);
  return clamp(0.55 * lowLying + 0.45 * hotspotProximity);
}

/**
 * Catchment flood signal score (0–100) from GloFAS river discharge.
 * Ratio of 1 = normal flow; ≥2.5 = strongly swollen catchment.
 */
export function floodSignalScore(f: FloodSignal): number {
  return clamp(
    interpolate(f.dischargeRatio, [
      [0, 0],
      [1, 15],
      [1.5, 45],
      [2, 70],
      [2.5, 90],
      [3.5, 100],
    ])
  );
}

export function toLevel(score: number): RiskLevel {
  if (score >= 75) return "severe";
  if (score >= 50) return "high";
  if (score >= 25) return "moderate";
  return "low";
}

/**
 * Phase of the event, derived from observation vs outlook:
 * - during: meaningful rain is falling now
 * - before: dry-ish now but a significant spell is forecast
 * - after:  recent accumulation with a quiet outlook (recovery mode)
 */
export function detectPhase(r: RainfallOutlook, recent24hMm: number): MonsoonPhase {
  if (r.currentMmPerHour >= 1) return "during";
  if (recent24hMm >= 20 && r.next24hMm < 10) return "after";
  return "before";
}

export function computeRisk(
  rainfall: RainfallOutlook,
  terrain: TerrainContext,
  flood: FloodSignal,
  recent24hMm: number
): RiskBreakdown {
  const rs = rainfallScore(rainfall);
  const ts = terrainScore(terrain);
  const fs = floodSignalScore(flood);

  // Terrain and catchment state are multipliers on rain, not independent
  // hazards: a dry hotspot is safe. Gate them by how much rain is in play.
  const rainGate = Math.min(1, rs / 40);
  const composite = clamp(
    WEIGHTS.rainfall * rs + rainGate * (WEIGHTS.terrain * ts + WEIGHTS.floodSignal * fs)
  );

  return {
    rainfallScore: Math.round(rs),
    terrainScore: Math.round(ts),
    floodSignalScore: Math.round(fs),
    composite: Math.round(composite),
    level: toLevel(composite),
    phase: detectPhase(rainfall, recent24hMm),
  };
}
