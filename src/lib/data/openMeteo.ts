import { z } from "zod";
import { fetchJson } from "@/lib/data/http";
import { ACTIVE_CITY } from "@/lib/city";
import type { LatLng, RainfallOutlook } from "@/lib/types";

/**
 * Open-Meteo clients (https://open-meteo.com) — free, keyless, no mock data.
 * - Forecast API: current conditions + hourly precipitation, blended from
 *   national weather models (includes IMD-region coverage).
 * - Elevation API: Copernicus GLO-90 digital elevation model.
 */

const FORECAST_BASE = "https://api.open-meteo.com/v1/forecast";
const ELEVATION_BASE = "https://api.open-meteo.com/v1/elevation";

const ForecastResponseSchema = z.object({
  timezone: z.string(),
  current: z.object({
    time: z.string(),
    temperature_2m: z.number(),
    relative_humidity_2m: z.number(),
    precipitation: z.number(),
    weather_code: z.number(),
    wind_speed_10m: z.number(),
  }),
  hourly: z.object({
    time: z.array(z.string()),
    precipitation: z.array(z.number().nullable()),
    precipitation_probability: z.array(z.number().nullable()).optional(),
  }),
  daily: z.object({
    time: z.array(z.string()),
    precipitation_sum: z.array(z.number().nullable()),
    precipitation_probability_max: z.array(z.number().nullable()),
    weather_code: z.array(z.number().nullable()),
    temperature_2m_max: z.array(z.number().nullable()),
    temperature_2m_min: z.array(z.number().nullable()),
  }),
});
export type ForecastResponse = z.infer<typeof ForecastResponseSchema>;

export interface WeatherSnapshot {
  fetchedAt: string;
  current: {
    temperatureC: number;
    humidityPct: number;
    precipitationMmPerHour: number;
    weatherCode: number;
    windKmh: number;
  };
  /** Hour-aligned series for the next 24h (charts + Remotion briefing). */
  hourly: { time: string; precipitationMm: number; probabilityPct: number }[];
  daily: {
    date: string;
    precipitationSumMm: number;
    probabilityMaxPct: number;
    weatherCode: number;
    tMaxC: number;
    tMinC: number;
  }[];
  outlook: RainfallOutlook;
  /** Observed accumulation over the trailing 24h — drives phase detection. */
  recent24hMm: number;
}

const sum = (xs: (number | null)[]): number =>
  xs.reduce<number>((acc, x) => acc + (x ?? 0), 0);

/** Fetch and condense the forecast for a point into a WeatherSnapshot. */
export async function getWeatherSnapshot(point: LatLng): Promise<WeatherSnapshot> {
  const params = new URLSearchParams({
    latitude: point.lat.toFixed(4),
    longitude: point.lng.toFixed(4),
    current: "temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m",
    hourly: "precipitation,precipitation_probability",
    daily:
      "precipitation_sum,precipitation_probability_max,weather_code,temperature_2m_max,temperature_2m_min",
    past_days: "1",
    forecast_days: "4",
    timezone: ACTIVE_CITY.timezone,
  });
  const data = await fetchJson(`${FORECAST_BASE}?${params}`, ForecastResponseSchema, {
    // Forecasts update hourly upstream; 10 min keeps us fresh and polite.
    next: { revalidate: 600 },
  });

  const nowIso = data.current.time;
  const nowIdx = data.hourly.time.findIndex((t) => t >= nowIso);
  const idx = nowIdx === -1 ? data.hourly.time.length - 1 : nowIdx;

  const precip = data.hourly.precipitation;
  const prob = data.hourly.precipitation_probability ?? [];

  const window = (from: number, hours: number) => precip.slice(Math.max(0, from), from + hours);
  const next6hMm = sum(window(idx, 6));
  const next24hMm = sum(window(idx, 24));
  const next72hMm = sum(window(idx, 72));
  const recent24hMm = sum(precip.slice(Math.max(0, idx - 24), idx));
  const probabilityMax24h = Math.max(
    0,
    ...prob.slice(idx, idx + 24).map((p) => p ?? 0)
  );

  const hourly = data.hourly.time.slice(idx, idx + 24).map((time, i) => ({
    time,
    precipitationMm: precip[idx + i] ?? 0,
    probabilityPct: prob[idx + i] ?? 0,
  }));

  const daily = data.daily.time.map((date, i) => ({
    date,
    precipitationSumMm: data.daily.precipitation_sum[i] ?? 0,
    probabilityMaxPct: data.daily.precipitation_probability_max[i] ?? 0,
    weatherCode: data.daily.weather_code[i] ?? 0,
    tMaxC: data.daily.temperature_2m_max[i] ?? 0,
    tMinC: data.daily.temperature_2m_min[i] ?? 0,
  }));

  return {
    fetchedAt: new Date().toISOString(),
    current: {
      temperatureC: data.current.temperature_2m,
      humidityPct: data.current.relative_humidity_2m,
      precipitationMmPerHour: data.current.precipitation,
      weatherCode: data.current.weather_code,
      windKmh: data.current.wind_speed_10m,
    },
    hourly,
    daily,
    outlook: {
      currentMmPerHour: data.current.precipitation,
      next6hMm: Number(next6hMm.toFixed(1)),
      next24hMm: Number(next24hMm.toFixed(1)),
      next72hMm: Number(next72hMm.toFixed(1)),
      probabilityMax24h,
    },
    recent24hMm: Number(recent24hMm.toFixed(1)),
  };
}

const ElevationResponseSchema = z.object({ elevation: z.array(z.number()) });

/** Batch elevation lookup (Copernicus GLO-90 DEM). Max 100 points per call. */
export async function getElevations(points: readonly LatLng[]): Promise<number[]> {
  if (points.length === 0) return [];
  if (points.length > 100) throw new Error("getElevations: max 100 points per request");
  const params = new URLSearchParams({
    latitude: points.map((p) => p.lat.toFixed(5)).join(","),
    longitude: points.map((p) => p.lng.toFixed(5)).join(","),
  });
  const data = await fetchJson(`${ELEVATION_BASE}?${params}`, ElevationResponseSchema, {
    // Terrain does not change; cache aggressively.
    next: { revalidate: 86400 },
  });
  return data.elevation;
}

/**
 * Elevation of a point relative to its neighbourhood: sample a ring of 8
 * points ~1.2km out and compare against their mean. Negative = low-lying.
 */
export async function getRelativeElevation(
  point: LatLng
): Promise<{ elevationM: number; relativeElevationM: number }> {
  const ringKm = 1.2;
  const dLat = ringKm / 110.574;
  const dLng = ringKm / (111.32 * Math.cos((point.lat * Math.PI) / 180));
  const ring: LatLng[] = Array.from({ length: 8 }, (_, i) => {
    const angle = (i / 8) * 2 * Math.PI;
    return { lat: point.lat + dLat * Math.sin(angle), lng: point.lng + dLng * Math.cos(angle) };
  });
  const elevations = await getElevations([point, ...ring]);
  const center = elevations[0] ?? 0;
  const ringVals = elevations.slice(1);
  const ringMean =
    ringVals.length > 0 ? ringVals.reduce((a, b) => a + b, 0) / ringVals.length : center;
  return {
    elevationM: center,
    relativeElevationM: Number((center - ringMean).toFixed(1)),
  };
}
