import { z } from "zod";
import { fetchJson } from "@/lib/data/http";
import type { LatLng } from "@/lib/types";

/**
 * Real road routing via the public OSRM demo server
 * (https://router.project-osrm.org) — OpenStreetMap road network, keyless.
 * Suitable for demo traffic; swap OSRM_BASE_URL to a self-hosted instance
 * for production volume.
 */

const OSRM_BASE = process.env.OSRM_BASE_URL ?? "https://router.project-osrm.org";

const OsrmResponseSchema = z.object({
  code: z.string(),
  routes: z
    .array(
      z.object({
        distance: z.number(), // metres
        duration: z.number(), // seconds
        geometry: z.object({
          coordinates: z.array(z.tuple([z.number(), z.number()]).rest(z.number())),
        }),
      })
    )
    .min(1),
});

export interface RoadRoute {
  distanceKm: number;
  durationMin: number;
  geometry: LatLng[];
}

export async function getRoute(from: LatLng, to: LatLng): Promise<RoadRoute> {
  const coords = `${from.lng},${from.lat};${to.lng},${to.lat}`;
  const url = `${OSRM_BASE}/route/v1/driving/${coords}?overview=full&geometries=geojson`;
  const data = await fetchJson(url, OsrmResponseSchema, {
    // Road geometry is stable; cache for an hour per od-pair.
    next: { revalidate: 3600 },
  });
  const route = data.routes[0]!;
  return {
    distanceKm: route.distance / 1000,
    durationMin: route.duration / 60,
    geometry: route.geometry.coordinates.map(([lng, lat]) => ({ lat, lng })),
  };
}
