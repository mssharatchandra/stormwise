import type { FloodHotspot, LatLng } from "@/lib/types";

/**
 * Bengaluru flood-prone locations, compiled from public records:
 *
 * - BBMP's flood-prone area lists (2022–2024), as published and reported by
 *   The Hindu, Deccan Herald and Times of India after the Sep 2022 floods.
 * - Karnataka State Natural Disaster Monitoring Centre (KSNDMC) rainfall and
 *   waterlogging bulletins.
 * - Repeatedly reported waterlogging sites (underpasses, lake-adjacent
 *   layouts on encroached stormwater drains / former lake beds).
 *
 * Coordinates are approximate centroids of the named area (adequate for the
 * proximity scoring in the risk engine, which works at 100m+ scale). This is
 * real, citable public data — not a mock dataset.
 */
export const BENGALURU_HOTSPOTS: FloodHotspot[] = [
  { id: "silk-board", name: "Central Silk Board Junction", location: { lat: 12.9166, lng: 77.6229 }, kind: "junction", note: "Chronic waterlogging at the ORR–Hosur Rd junction; BBMP flood-prone list 2022." },
  { id: "kr-circle", name: "KR Circle Underpass", location: { lat: 12.974, lng: 77.5905 }, kind: "underpass", note: "Underpass flooding; a fatality here in May 2023 was widely reported." },
  { id: "okalipuram", name: "Okalipuram Underpass", location: { lat: 12.9862, lng: 77.573 }, kind: "underpass", note: "Recurrent underpass waterlogging; BBMP list." },
  { id: "panathur", name: "Panathur Railway Underpass", location: { lat: 12.937, lng: 77.7 }, kind: "underpass", note: "ORR–Panathur tech corridor chokepoint; floods with short intense spells." },
  { id: "hebbal", name: "Hebbal Underpass", location: { lat: 13.0358, lng: 77.597 }, kind: "underpass", note: "Airport-road underpass, repeated waterlogging reports." },
  { id: "rainbow-drive", name: "Rainbow Drive Layout (Sarjapur Rd)", location: { lat: 12.9106, lng: 77.6773 }, kind: "layout", note: "Severely flooded Sep 2022; built on encroached stormwater drain path." },
  { id: "sai-layout", name: "Sai Layout (Horamavu)", location: { lat: 13.027, lng: 77.6593 }, kind: "layout", note: "Among the worst-hit in 2022 and again in 2024; low-lying near Horamavu lake series." },
  { id: "yemalur", name: "Yemalur", location: { lat: 12.9433, lng: 77.6839 }, kind: "lake-adjacent", note: "Bellandur lake backflow zone; 2022 floods made national news." },
  { id: "bellandur", name: "Bellandur", location: { lat: 12.9304, lng: 77.6784 }, kind: "lake-adjacent", note: "Adjacent to Bellandur lake; drainage overload during heavy spells." },
  { id: "varthur", name: "Varthur", location: { lat: 12.9417, lng: 77.7411 }, kind: "lake-adjacent", note: "Downstream of Bellandur–Varthur lake chain." },
  { id: "hsr-layout", name: "HSR Layout (low sectors)", location: { lat: 12.9116, lng: 77.6474 }, kind: "drain-adjacent", note: "Sectors along the Agara–Bellandur drain flood in cloudbursts." },
  { id: "koramangala-st-bed", name: "Koramangala ST Bed", location: { lat: 12.9279, lng: 77.6271 }, kind: "drain-adjacent", note: "Classic low-lying pocket on the Koramangala valley drain." },
  { id: "btm-layout", name: "BTM Layout", location: { lat: 12.9166, lng: 77.6101 }, kind: "drain-adjacent", note: "Madiwala lake catchment; repeated waterlogging." },
  { id: "madiwala", name: "Madiwala", location: { lat: 12.9226, lng: 77.6174 }, kind: "lake-adjacent", note: "Madiwala lake margin; Hosur Rd stretch floods." },
  { id: "ejipura", name: "Ejipura", location: { lat: 12.935, lng: 77.626 }, kind: "drain-adjacent", note: "Valley line between Koramangala and Vivek Nagar." },
  { id: "nagavara", name: "Nagavara / Manyata corridor", location: { lat: 13.045, lng: 77.621 }, kind: "lake-adjacent", note: "Nagavara lake margin and tech-park corridor waterlogging." },
  { id: "kaggadasapura", name: "Kaggadasapura", location: { lat: 12.982, lng: 77.672 }, kind: "layout", note: "Low-lying layout with chronic monsoon flooding reports." },
  { id: "hoodi", name: "Hoodi", location: { lat: 12.9915, lng: 77.716 }, kind: "junction", note: "Whitefield corridor waterlogging point." },
  { id: "sunkadakatte", name: "Sunkadakatte", location: { lat: 12.991, lng: 77.487 }, kind: "drain-adjacent", note: "Vrishabhavathi valley; west Bengaluru flooding reports." },
  { id: "nayandahalli", name: "Nayandahalli", location: { lat: 12.942, lng: 77.532 }, kind: "junction", note: "Mysuru Rd junction waterlogging; BBMP list." },
  { id: "hulimavu", name: "Hulimavu", location: { lat: 12.877, lng: 77.606 }, kind: "lake-adjacent", note: "Hulimavu lake breach flooded surrounding streets in Nov 2019." },
  { id: "puttenahalli", name: "Puttenahalli (JP Nagar)", location: { lat: 12.889, lng: 77.583 }, kind: "lake-adjacent", note: "Puttenahalli lake margin, south Bengaluru." },
  { id: "kendriya-vihara", name: "Kendriya Vihara (Yelahanka)", location: { lat: 13.098, lng: 77.596 }, kind: "layout", note: "Yelahanka lake overflow flooded the complex in 2022." },
];

/** Great-circle distance in km (haversine). Pure and deterministic. */
export function haversineKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const la1 = (a.lat * Math.PI) / 180;
  const la2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export interface NearestHotspot {
  hotspot: FloodHotspot | null;
  distanceKm: number;
}

/** Nearest known flood hotspot to a point (linear scan; dataset is small). */
export function nearestHotspot(
  point: LatLng,
  hotspots: readonly FloodHotspot[] = BENGALURU_HOTSPOTS
): NearestHotspot {
  let best: FloodHotspot | null = null;
  let bestKm = Number.POSITIVE_INFINITY;
  for (const h of hotspots) {
    const d = haversineKm(point, h.location);
    if (d < bestKm) {
      bestKm = d;
      best = h;
    }
  }
  return { hotspot: best, distanceKm: best ? bestKm : Number.POSITIVE_INFINITY };
}
