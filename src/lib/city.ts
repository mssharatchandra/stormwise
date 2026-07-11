import type { LatLng } from "@/lib/types";

/**
 * City configuration. Stormwise is architected for any flood-prone city —
 * the demo ships locked to Bengaluru because the risk dataset (flood
 * hotspots, drainage context) is curated per city. Adding a city means
 * adding one config + one hotspot dataset; no code changes.
 */
export interface CityConfig {
  id: string;
  name: string;
  center: LatLng;
  /** Map bounds [west, south, east, north] used to clamp geocoding/pins. */
  bounds: [number, number, number, number];
  /** Default zoom for the city map. */
  zoom: number;
  /** IANA timezone, forwarded to weather APIs so "today" means local today. */
  timezone: string;
  /** Emergency contacts published by the city's civic bodies. */
  helplines: { label: string; number: string }[];
}

export const BENGALURU: CityConfig = {
  id: "bengaluru",
  name: "Bengaluru",
  center: { lat: 12.9716, lng: 77.5946 },
  bounds: [77.35, 12.75, 77.85, 13.2],
  zoom: 11,
  timezone: "Asia/Kolkata",
  helplines: [
    // Published civic emergency numbers for Bengaluru (BBMP/Karnataka SEOC).
    { label: "BBMP Control Room", number: "1533" },
    { label: "Karnataka State Emergency (SEOC)", number: "1070" },
    { label: "District Disaster Helpline", number: "1077" },
    { label: "Fire & Emergency", number: "101" },
    { label: "Ambulance", number: "108" },
    { label: "BESCOM (power)", number: "1912" },
  ],
};

export const ACTIVE_CITY: CityConfig = BENGALURU;
