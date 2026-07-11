import { z } from "zod";
import { fetchJson } from "@/lib/data/http";
import { median } from "@/lib/risk/route";
import type { FloodSignal, LatLng } from "@/lib/types";

/**
 * GloFAS river discharge via the Open-Meteo Flood API
 * (https://open-meteo.com/en/docs/flood-api) — Copernicus Global Flood
 * Awareness System, 5km resolution, keyless.
 *
 * We compute the flood signal as today's discharge over the trailing
 * 90-day median: a catchment running at 2–3× its normal flow has no spare
 * drainage capacity, which amplifies local waterlogging.
 */

const FLOOD_BASE = "https://flood-api.open-meteo.com/v1/flood";

const FloodResponseSchema = z.object({
  daily: z.object({
    time: z.array(z.string()),
    river_discharge: z.array(z.number().nullable()),
  }),
});

export async function getFloodSignal(point: LatLng): Promise<FloodSignal> {
  const params = new URLSearchParams({
    latitude: point.lat.toFixed(4),
    longitude: point.lng.toFixed(4),
    daily: "river_discharge",
    past_days: "92",
    forecast_days: "1",
  });
  const data = await fetchJson(`${FLOOD_BASE}?${params}`, FloodResponseSchema, {
    // GloFAS updates daily.
    next: { revalidate: 21600 },
  });

  const series = data.daily.river_discharge.filter((v): v is number => v !== null);
  const latest = series[series.length - 1] ?? 0;
  const trailingMedian = median(series.slice(0, -1));
  const dischargeRatio =
    trailingMedian > 0 ? Number((latest / trailingMedian).toFixed(2)) : latest > 0 ? 2 : 0;

  return { riverDischargeM3s: latest, dischargeRatio };
}
