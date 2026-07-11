"use client";

import { useEffect, useState } from "react";
import { GlassCard, RiskBadge } from "@/components/ui";
import type { LocationRisk } from "@/lib/services/risk";
import type { RiskLevel } from "@/lib/types";

const ENABLED_KEY = "stormwise:web-alerts";
const LAST_LEVEL_KEY = "stormwise:last-notified-level";

function canNotify(): boolean {
  return typeof window !== "undefined" && "Notification" in window;
}

export function AlertCenter({ risk }: { risk: LocationRisk | null }) {
  const [enabled, setEnabled] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    queueMicrotask(() => setEnabled(window.localStorage.getItem(ENABLED_KEY) === "true"));
  }, []);

  useEffect(() => {
    if (!enabled || !risk || !canNotify() || Notification.permission !== "granted") return;
    const level = risk.risk.level;
    if (level !== "high" && level !== "severe") return;
    if (window.localStorage.getItem(LAST_LEVEL_KEY) === level) return;

    const title = level === "severe" ? "Severe flood risk near home" : "High flood risk near home";
    new Notification(title, {
      body: `Stormwise risk is ${risk.risk.composite}/100. ${risk.weather.outlook.next24hMm} mm rain is forecast in the next 24 hours.`,
      icon: "/favicon.ico",
    });
    window.localStorage.setItem(LAST_LEVEL_KEY, level);
  }, [enabled, risk]);

  async function enableAlerts() {
    if (!canNotify()) {
      setMessage("Browser notifications are not supported here. In-app alerts will remain visible.");
      return;
    }
    const permission = await Notification.requestPermission();
    const next = permission === "granted";
    setEnabled(next);
    window.localStorage.setItem(ENABLED_KEY, String(next));
    setMessage(next ? "Browser alerts enabled while Stormwise is open." : "Permission was not granted. In-app alerts remain active.");
  }

  const level: RiskLevel = risk?.risk.level ?? "low";
  const urgent = level === "high" || level === "severe";

  return (
    <GlassCard className={urgent ? "border-danger/40 bg-danger/10" : ""}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold">Live web alerts</h2>
            <RiskBadge level={level} label={urgent ? `${level} attention` : "monitoring"} />
          </div>
          <p className="mt-1 max-w-2xl text-sm text-ink-dim">
            {urgent
              ? "Conditions have escalated. Review the live risk and avoid exposed low points."
              : "Stormwise refreshes live conditions every five minutes while this page is open."}
          </p>
          {message ? <p className="mt-2 text-xs text-rain-soft" role="status">{message}</p> : null}
        </div>
        <button
          type="button"
          onClick={() => void enableAlerts()}
          className="min-h-11 rounded-full bg-rain px-4 py-2.5 text-xs font-semibold text-sky-deep hover:brightness-110"
        >
          {enabled ? "Alerts enabled" : "Enable browser alerts"}
        </button>
      </div>
    </GlassCard>
  );
}
