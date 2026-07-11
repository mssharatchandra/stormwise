import { z } from "zod";
import { fetchJson } from "@/lib/data/http";
import { ACTIVE_CITY } from "@/lib/city";
import type { LatLng } from "@/lib/types";

/**
 * Address search via OSM Nominatim (https://nominatim.org) — real geocoding,
 * keyless, bounded to the active city's viewbox. Nominatim usage policy
 * requires an identifying User-Agent and ≤1 req/s; searches are user-typed
 * (debounced client-side) and cached server-side, which keeps us well under.
 */

const NOMINATIM_BASE = "https://nominatim.openstreetmap.org/search";

const NominatimSchema = z.array(
  z.object({
    display_name: z.string(),
    lat: z.string(),
    lon: z.string(),
  })
);

export interface GeocodeResult {
  label: string;
  location: LatLng;
}

export async function geocode(query: string): Promise<GeocodeResult[]> {
  const [west, south, east, north] = ACTIVE_CITY.bounds;
  const params = new URLSearchParams({
    q: query,
    format: "jsonv2",
    limit: "5",
    viewbox: `${west},${north},${east},${south}`,
    bounded: "1",
  });
  const data = await fetchJson(`${NOMINATIM_BASE}?${params}`, NominatimSchema, {
    headers: { "User-Agent": "Stormwise/0.1 (flood preparedness demo)" },
    next: { revalidate: 86400 },
  });
  return data.map((r) => ({
    label: r.display_name,
    location: { lat: Number(r.lat), lng: Number(r.lon) },
  }));
}
