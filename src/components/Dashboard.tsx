"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { ErrorNote, GlassCard, RiskGauge, SectionTitle, Spinner, StatPill, RISK_COLOR } from "@/components/ui";
import type { LocationRisk } from "@/lib/services/risk";
import type { Profile } from "@/lib/types";

/** Live risk dashboard for the home location. */
export function Dashboard({
  profile,
  onRisk,
}: {
  profile: Profile;
  onRisk: (risk: LocationRisk) => void;
}) {
  const { t } = useI18n();
  const d = t.dashboard;
  const [data, setData] = useState<LocationRisk | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const requestInFlight = useRef(false);

  const load = useCallback(async () => {
    if (requestInFlight.current) return;
    requestInFlight.current = true;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/risk?lat=${profile.home.lat}&lng=${profile.home.lng}`);
      if (!res.ok) throw new Error(String(res.status));
      const json = (await res.json()) as LocationRisk;
      setData(json);
      onRisk(json);
    } catch {
      setError(t.errors.generic);
    } finally {
      requestInFlight.current = false;
      setLoading(false);
    }
  }, [profile.home.lat, profile.home.lng, onRisk, t.errors.generic]);

  useEffect(() => {
    const handle = window.setTimeout(() => void load(), 0);
    const interval = window.setInterval(() => void load(), 5 * 60 * 1000);
    return () => {
      window.clearTimeout(handle);
      window.clearInterval(interval);
    };
  }, [load]);

  if (loading && !data) {
    return (
      <GlassCard>
        <Spinner label={d.refresh + "…"} />
      </GlassCard>
    );
  }
  if (error || !data) {
    return (
      <GlassCard>
        <ErrorNote message={error ?? t.errors.generic} />
        <button
          type="button"
          onClick={() => void load()}
          className="mt-3 rounded-xl bg-rain/20 px-4 py-2 text-sm font-medium text-rain-soft hover:bg-rain/30"
        >
          {d.refresh}
        </button>
      </GlassCard>
    );
  }

  const { weather, terrain, flood, risk } = data;
  const phaseColors = { before: "#4aa8ff", during: "#fbbf24", after: "#34d39b" } as const;
  const maxHourly = Math.max(1, ...weather.hourly.map((h) => h.precipitationMm));

  const bar = (label: string, score: number) => (
    <div>
      <div className="flex justify-between text-xs text-ink-dim">
        <span>{label}</span>
        <span>{score}</span>
      </div>
      <div className="mt-1 h-2 rounded-full bg-white/8">
        <div
          className="h-2 rounded-full"
          style={{
            width: `${score}%`,
            background: `linear-gradient(90deg, #4aa8ff, ${RISK_COLOR[risk.level]})`,
            transition: "width 0.8s cubic-bezier(0.22,1,0.36,1)",
          }}
        />
      </div>
    </div>
  );

  return (
    <div className="space-y-4" aria-live="polite" aria-busy={loading}>
      {/* Phase banner */}
      <div
        className="glass animate-rise flex items-center gap-3 px-5 py-3 text-sm font-medium"
        style={{ borderColor: `${phaseColors[risk.phase]}44` }}
      >
        <span
          className="h-2 w-2 shrink-0 animate-pulse rounded-full"
          style={{ backgroundColor: phaseColors[risk.phase] }}
          aria-hidden
        />
        {d.phase[risk.phase]}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(180px,auto)_minmax(0,1fr)]">
        {/* Gauge */}
        <GlassCard className="animate-rise flex flex-col items-center justify-center" hover>
          <RiskGauge
            score={risk.composite}
            level={risk.level}
            levelLabel={d.levels[risk.level] ?? risk.level}
            caption={d.riskNow}
          />
        </GlassCard>

        {/* Breakdown + live facts */}
        <GlassCard className="animate-rise" hover>
          <div className="space-y-3">
            {bar(d.rainfall, risk.rainfallScore)}
            {bar(d.terrain, risk.terrainScore)}
            {bar(d.catchment, risk.floodSignalScore)}
          </div>
          <p className="mt-3 rounded-xl border border-white/8 bg-white/4 px-3 py-2 text-xs leading-relaxed text-ink-dim">
            {risk.rainfallScore < 5
              ? "Dry-weather safety gate: terrain remains monitored, but the composite stays low until meaningful rain is observed or forecast."
              : "Composite risk combines live rainfall load, local terrain vulnerability, and catchment discharge; it is calculated deterministically, not by AI."}
          </p>
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
            <StatPill label={d.temperature} value={`${weather.current.temperatureC}°C`} />
            <StatPill label={d.humidity} value={`${weather.current.humidityPct}%`} />
            <StatPill label={d.wind} value={`${weather.current.windKmh} km/h`} />
            <StatPill label={d.next24h} value={`${weather.outlook.next24hMm} mm`} />
            <StatPill
              label={d.relativeElevation}
              value={`${terrain.relativeElevationM > 0 ? "+" : ""}${terrain.relativeElevationM} m`}
            />
            <StatPill
              label={d.nearestHotspot}
              value={
                terrain.nearestHotspotName
                  ? `${terrain.nearestHotspotName.split("(")[0]?.trim()} · ${terrain.nearestHotspotKm} km`
                  : "—"
              }
            />
            <StatPill
              label={d.riverDischarge}
              value={`${flood.riverDischargeM3s} m³/s · ${flood.dischargeRatio}× ${d.ofMedian}`}
            />
            <StatPill label={d.next72h} value={`${weather.outlook.next72hMm} mm`} />
          </div>
        </GlassCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Hourly rain chart */}
        <GlassCard className="animate-rise" hover>
          <SectionTitle title={d.hourlyTitle} />
          <svg viewBox="0 0 480 120" className="w-full" role="img" aria-label={d.hourlyTitle}>
            {weather.hourly.map((h, i) => {
              const height = Math.max(2, (h.precipitationMm / maxHourly) * 88);
              const hour = new Date(h.time).getHours();
              return (
                <g key={h.time}>
                  <rect
                    x={i * 20 + 4}
                    y={100 - height}
                    width={12}
                    height={height}
                    rx={3}
                    fill={h.precipitationMm > 0 ? "#4aa8ff" : "rgba(255,255,255,0.12)"}
                    opacity={0.4 + 0.6 * (h.probabilityPct / 100)}
                  >
                    <title>{`${hour}:00 — ${h.precipitationMm}mm (${h.probabilityPct}%)`}</title>
                  </rect>
                  {i % 4 === 0 ? (
                    <text x={i * 20 + 10} y={114} textAnchor="middle" fontSize={9} fill="#93a5c4">
                      {hour}h
                    </text>
                  ) : null}
                </g>
              );
            })}
          </svg>
        </GlassCard>

        {/* Daily outlook */}
        <GlassCard className="animate-rise" hover>
          <SectionTitle title={d.dailyTitle} />
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
            {weather.daily.slice(1, 5).map((day) => (
              <div key={day.date} className="min-w-0 rounded-xl bg-white/5 px-3 py-3 text-center">
                <div className="text-xs text-ink-dim">
                  {new Date(day.date).toLocaleDateString(undefined, { weekday: "short" })}
                </div>
                <div className="mt-1 text-lg font-bold text-rain-soft">
                  {day.precipitationSumMm}
                  <span className="text-xs font-normal"> mm</span>
                </div>
                <div className="mt-1 text-[11px] text-ink-dim">
                  {Math.round(day.tMinC)}–{Math.round(day.tMaxC)}°C · {day.probabilityMaxPct}%
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
