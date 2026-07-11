"use client";

import type { ReactNode } from "react";
import type { RiskLevel } from "@/lib/types";

/** Shared UI primitives — glass surfaces, risk colours, section headers. */

export function GlassCard({
  children,
  className = "",
  hover = false,
}: {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}) {
  return (
    <section className={`glass min-w-0 ${hover ? "glass-hover" : ""} p-5 sm:p-6 ${className}`}>
      {children}
    </section>
  );
}

export function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="mb-4">
      <h2 className="text-lg font-semibold tracking-tight leading-tight break-words">{title}</h2>
      {subtitle ? <p className="mt-1 text-sm leading-relaxed break-words text-ink-dim">{subtitle}</p> : null}
    </header>
  );
}

export const RISK_COLOR: Record<RiskLevel, string> = {
  low: "#34d39b",
  moderate: "#fbbf24",
  high: "#fb923c",
  severe: "#ef4444",
};

export function RiskBadge({ level, label }: { level: RiskLevel; label: string }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide"
      style={{ backgroundColor: `${RISK_COLOR[level]}22`, color: RISK_COLOR[level] }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: RISK_COLOR[level] }}
        aria-hidden
      />
      {label}
    </span>
  );
}

export function Spinner({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 text-sm text-ink-dim" role="status">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-rain border-t-transparent" />
      {label}
    </div>
  );
}

export function ErrorNote({ message }: { message: string }) {
  return (
    <p className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
      {message}
    </p>
  );
}

/** Animated circular gauge for the composite risk score. */
export function RiskGauge({
  score,
  level,
  levelLabel,
  caption,
}: {
  score: number;
  level: RiskLevel;
  levelLabel: string;
  caption: string;
}) {
  const r = 52;
  const circumference = 2 * Math.PI * r;
  const filled = (score / 100) * circumference;
  const color = RISK_COLOR[level];
  return (
    <figure className="flex flex-col items-center" aria-label={`${caption}: ${score}/100`}>
      <svg viewBox="0 0 128 128" className="h-36 w-36" role="img">
        <circle cx="64" cy="64" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="10" />
        <circle
          cx="64"
          cy="64"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${filled} ${circumference - filled}`}
          transform="rotate(-90 64 64)"
          style={{ transition: "stroke-dasharray 0.8s cubic-bezier(0.22,1,0.36,1)" }}
        />
        <text x="64" y="60" textAnchor="middle" fill="#eaf2ff" fontSize="28" fontWeight="700">
          {score}
        </text>
        <text x="64" y="80" textAnchor="middle" fill="#93a5c4" fontSize="11">
          / 100
        </text>
      </svg>
      <figcaption className="mt-1 flex flex-col items-center gap-1">
        <RiskBadge level={level} label={levelLabel} />
        <span className="text-xs text-ink-dim">{caption}</span>
      </figcaption>
    </figure>
  );
}

export function StatPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-xl bg-white/5 px-3 py-2">
      <div className="text-[11px] uppercase tracking-wide text-ink-dim">{label}</div>
      <div className="mt-0.5 text-sm font-semibold leading-snug break-words">{value}</div>
    </div>
  );
}
