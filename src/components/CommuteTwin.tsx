"use client";

import { useEffect, useRef, useState } from "react";
import maplibregl, { Map as MLMap } from "maplibre-gl";
import { useI18n } from "@/lib/i18n";
import { ErrorNote, GlassCard, RiskBadge, SectionTitle, Spinner, StatPill, RISK_COLOR } from "@/components/ui";
import { compactProfileLabel } from "@/lib/store/profile";
import { BENGALURU_HOTSPOTS } from "@/lib/risk/hotspots";
import { ACTIVE_CITY } from "@/lib/city";
import type { CommuteRisk, Profile } from "@/lib/types";

/**
 * The commute flood digital twin: a MapLibre map with
 * - CARTO dark basemap (OSM data),
 * - live NASA GPM IMERG satellite precipitation overlay (GIBS WMTS),
 * - the BBMP/KSNDMC flood-hotspot layer,
 * - the user's real OSRM route coloured by per-segment flood physics.
 */

const BASEMAP_TILES = "https://basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png";
const GIBS_IMERG =
  "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/IMERG_Precipitation_Rate/default/default/GoogleMapsCompatible_Level6/{z}/{y}/{x}.png";

interface CommuteResponse {
  commute: CommuteRisk;
  rainfallLoad: number;
}

export function CommuteTwin({ profile }: { profile: Profile }) {
  const { t } = useI18n();
  const c = t.commute;
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const [data, setData] = useState<CommuteResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [satellite, setSatellite] = useState(true);

  // Fetch commute risk when a work location exists.
  useEffect(() => {
    if (!profile.work) return;
    const controller = new AbortController();
    (async () => {
      try {
        const q = new URLSearchParams({
          fromLat: String(profile.home.lat),
          fromLng: String(profile.home.lng),
          toLat: String(profile.work!.lat),
          toLng: String(profile.work!.lng),
        });
        const res = await fetch(`/api/commute?${q}`, { signal: controller.signal });
        if (!res.ok) throw new Error(String(res.status));
        setData((await res.json()) as CommuteResponse);
      } catch (err) {
        if (!(err instanceof DOMException && err.name === "AbortError")) {
          setError(t.errors.generic);
        }
      }
    })();
    return () => controller.abort();
  }, [profile.home.lat, profile.home.lng, profile.work, t.errors.generic]);

  // Initialise the map once.
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: {
        version: 8,
        sources: {
          basemap: {
            type: "raster",
            tiles: [BASEMAP_TILES],
            tileSize: 256,
            attribution: "© OpenStreetMap contributors © CARTO · NASA GIBS",
          },
          "nasa-imerg": {
            type: "raster",
            tiles: [GIBS_IMERG],
            tileSize: 256,
            maxzoom: 6,
          },
        },
        layers: [
          { id: "basemap", type: "raster", source: "basemap" },
          {
            id: "nasa-imerg",
            type: "raster",
            source: "nasa-imerg",
            paint: { "raster-opacity": 0.55 },
          },
        ],
      },
      center: [ACTIVE_CITY.center.lng, ACTIVE_CITY.center.lat],
      zoom: ACTIVE_CITY.zoom,
      attributionControl: { compact: true },
    });
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

    map.on("load", () => {
      // Flood hotspot layer (static, real, cited in the dataset file).
      map.addSource("hotspots", {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features: BENGALURU_HOTSPOTS.map((h) => ({
            type: "Feature" as const,
            geometry: { type: "Point" as const, coordinates: [h.location.lng, h.location.lat] },
            properties: { name: h.name, note: h.note, kind: h.kind },
          })),
        },
      });
      map.addLayer({
        id: "hotspots-glow",
        type: "circle",
        source: "hotspots",
        paint: {
          "circle-radius": 14,
          "circle-color": "#fb7185",
          "circle-opacity": 0.12,
        },
      });
      map.addLayer({
        id: "hotspots",
        type: "circle",
        source: "hotspots",
        paint: {
          "circle-radius": 5,
          "circle-color": "#fb7185",
          "circle-opacity": 0.85,
          "circle-stroke-width": 1.5,
          "circle-stroke-color": "rgba(255,255,255,0.6)",
        },
      });
      map.on("click", "hotspots", (e) => {
        const f = e.features?.[0];
        if (!f) return;
        const props = f.properties as { name: string; note: string };
        new maplibregl.Popup({ closeButton: false })
          .setLngLat(e.lngLat)
          .setHTML(
            `<strong>${props.name}</strong><br/><span style="font-size:12px;color:#93a5c4">${props.note}</span>`
          )
          .addTo(map);
      });
      map.on("mouseenter", "hotspots", () => (map.getCanvas().style.cursor = "pointer"));
      map.on("mouseleave", "hotspots", () => (map.getCanvas().style.cursor = ""));
    });

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Toggle the satellite layer.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;
    map.setLayoutProperty("nasa-imerg", "visibility", satellite ? "visible" : "none");
  }, [satellite]);

  // Draw the scored route once data arrives.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !data) return;

    const draw = () => {
      const { commute } = data;
      if (map.getSource("route")) return;

      map.addSource("route", {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features: commute.segments.map((s) => ({
            type: "Feature" as const,
            geometry: {
              type: "LineString" as const,
              coordinates: [
                [s.start.lng, s.start.lat],
                [s.end.lng, s.end.lat],
              ],
            },
            properties: { color: RISK_COLOR[s.level], score: s.score },
          })),
        },
      });
      map.addLayer({
        id: "route-casing",
        type: "line",
        source: "route",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": "rgba(255,255,255,0.35)", "line-width": 9 },
      });
      map.addLayer({
        id: "route",
        type: "line",
        source: "route",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": ["get", "color"], "line-width": 5 },
      });

      // Home & work markers.
      const marker = (lng: number, lat: number, label: string, color: string) =>
        new maplibregl.Marker({ color })
          .setLngLat([lng, lat])
          .setPopup(new maplibregl.Popup({ closeButton: false }).setText(label))
          .addTo(map);
      marker(profile.home.lng, profile.home.lat, compactProfileLabel(profile.homeLabel), "#4aa8ff");
      if (profile.work) marker(profile.work.lng, profile.work.lat, compactProfileLabel(profile.workLabel ?? ""), "#34d39b");

      // Worst chokepoint pulse.
      if (commute.worstSegment) {
        const w = commute.worstSegment;
        new maplibregl.Popup({ closeButton: false, closeOnClick: false })
          .setLngLat([w.midpoint.lng, w.midpoint.lat])
          .setHTML(
            `<strong>⚠️ ${c.worstPoint}</strong><br/><span style="font-size:12px;color:#93a5c4">${
              w.nearestHotspotName ?? ""
            } · −${w.dipBelowMedianM.toFixed(1)}m · ${w.score}/100</span>`
          )
          .addTo(map);
      }

      // Fit to route.
      const lats = commute.geometry.map((p) => p.lat);
      const lngs = commute.geometry.map((p) => p.lng);
      map.fitBounds(
        [
          [Math.min(...lngs), Math.min(...lats)],
          [Math.max(...lngs), Math.max(...lats)],
        ],
        { padding: 60, duration: 900 }
      );
    };

    if (map.isStyleLoaded()) draw();
    else map.once("load", draw);
  }, [data, profile, c.worstPoint]);

  return (
    <GlassCard className="animate-rise" hover>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionTitle title={c.title} subtitle={c.subtitle} />
        <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 text-xs leading-snug text-ink-dim">
          <input
            type="checkbox"
            checked={satellite}
            onChange={(e) => setSatellite(e.target.checked)}
            className="h-3.5 w-3.5 accent-[#4aa8ff]"
          />
          {c.satellite}
        </label>
      </div>

      {!profile.work ? <p className="mb-3 text-sm text-warn">{c.noWork}</p> : null}
      {error ? <ErrorNote message={error} /> : null}
      {profile.work && !data && !error ? (
        <div className="mb-3">
          <Spinner label={c.loading} />
        </div>
      ) : null}

      {data ? (
        <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <StatPill label={c.distance} value={`${data.commute.distanceKm} km`} />
          <StatPill label={c.duration} value={`${data.commute.durationMin} min`} />
          <div className="min-w-0 rounded-xl bg-white/5 px-3 py-2">
            <div className="text-[11px] uppercase tracking-wide text-ink-dim">{c.worstPoint}</div>
            <div className="mt-0.5 text-sm font-semibold leading-snug break-words">
              {compactProfileLabel(data.commute.worstSegment?.nearestHotspotName ?? "—")}
            </div>
          </div>
          <div className="min-w-0 rounded-xl bg-white/5 px-3 py-2">
            <RiskBadge
              level={data.commute.overallLevel}
              label={`${t.dashboard.levels[data.commute.overallLevel]} · ${data.commute.overallScore}/100`}
            />
          </div>
        </div>
      ) : null}

      <div
        ref={containerRef}
        className="h-[420px] w-full overflow-hidden rounded-xl border border-glass-border"
        role="region"
        aria-label={c.title}
      />
      <p className="mt-2 text-[11px] text-ink-dim">
        {c.hotspots}: BBMP/KSNDMC records · {c.satellite}: NASA GPM IMERG via GIBS
      </p>
    </GlassCard>
  );
}
