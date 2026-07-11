import { getWeatherSnapshot, getRelativeElevation, getElevations } from "@/lib/data/openMeteo";
import type { WeatherSnapshot } from "@/lib/data/openMeteo";
import { getFloodSignal } from "@/lib/data/flood";
import { getRoute } from "@/lib/data/routing";
import { computeRisk, rainfallScore } from "@/lib/risk/engine";
import { nearestHotspot } from "@/lib/risk/hotspots";
import { samplePolyline, scoreRoute } from "@/lib/risk/route";
import type { CommuteRisk, LatLng, RiskBreakdown, TerrainContext, FloodSignal } from "@/lib/types";

/**
 * Orchestration layer: fans out to the independent real-data sources in
 * parallel, then feeds the pure risk engine. This is the only place where
 * I/O and scoring meet — the engine itself stays deterministic and testable.
 */

export interface LocationRisk {
  weather: WeatherSnapshot;
  terrain: TerrainContext;
  flood: FloodSignal;
  risk: RiskBreakdown;
}

export async function getLocationRisk(point: LatLng): Promise<LocationRisk> {
  const [weather, relElev, flood] = await Promise.all([
    getWeatherSnapshot(point),
    getRelativeElevation(point),
    getFloodSignal(point),
  ]);
  const near = nearestHotspot(point);
  const terrain: TerrainContext = {
    elevationM: relElev.elevationM,
    relativeElevationM: relElev.relativeElevationM,
    nearestHotspotKm: Number(near.distanceKm.toFixed(3)),
    nearestHotspotName: near.hotspot?.name ?? null,
  };
  const risk = computeRisk(weather.outlook, terrain, flood, weather.recent24hMm);
  return { weather, terrain, flood, risk };
}

export interface CommuteAssessment {
  commute: CommuteRisk;
  /** Rainfall load (0–100) at the route midpoint used for gating. */
  rainfallLoad: number;
}

export async function getCommuteRisk(from: LatLng, to: LatLng): Promise<CommuteAssessment> {
  const route = await getRoute(from, to);
  const points = samplePolyline(route.geometry, 60);
  const mid = points[Math.floor(points.length / 2)] ?? from;

  const [elevations, weather] = await Promise.all([
    getElevations(points),
    getWeatherSnapshot(mid),
  ]);
  const rainfallLoad = rainfallScore(weather.outlook);

  const commute = scoreRoute(
    {
      points,
      elevations,
      rainfall: weather.outlook,
      distanceKm: route.distanceKm,
      durationMin: route.durationMin,
      geometry: route.geometry,
    },
    rainfallLoad
  );
  return { commute, rainfallLoad: Math.round(rainfallLoad) };
}
