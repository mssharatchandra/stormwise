"use client";

import { ProfileSchema, type Profile } from "@/lib/types";

/**
 * Local-first profile persistence. Household data stays in this browser and
 * is sent only in-memory to endpoints that generate the requested guidance.
 */

const STORAGE_KEY = "stormwise:profile";
const LEGACY_STORAGE_KEY = "monsoon-mitra:profile";
const MAX_PROFILE_LABEL_LENGTH = 120;

export function compactProfileLabel(label: string | null | undefined): string {
  const clean = (label ?? "").replace(/\s+/g, " ").trim();
  if (clean.length <= MAX_PROFILE_LABEL_LENGTH) return clean;

  const parts = clean
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  const compact = parts.slice(0, 4).join(", ");
  const candidate = compact.length >= 12 ? compact : clean;

  return candidate.length > MAX_PROFILE_LABEL_LENGTH
    ? `${candidate.slice(0, MAX_PROFILE_LABEL_LENGTH - 1).trimEnd()}…`
    : candidate;
}

export function normalizeProfile(profile: Profile): Profile {
  return {
    ...profile,
    name: String(profile.name ?? "").replace(/\s+/g, " ").trim().slice(0, 60),
    homeLabel: compactProfileLabel(profile.homeLabel),
    workLabel: profile.workLabel ? compactProfileLabel(profile.workLabel) : null,
  };
}

export function loadProfile(): Profile | null {
  if (typeof window === "undefined") return null;
  const raw =
    window.localStorage.getItem(STORAGE_KEY) ??
    window.localStorage.getItem(LEGACY_STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = ProfileSchema.safeParse(normalizeProfile(JSON.parse(raw) as Profile));
    if (!parsed.success) return null;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed.data));
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    return parsed.data;
  } catch {
    return null;
  }
}

export function saveProfile(profile: Profile): void {
  const parsed = ProfileSchema.safeParse(normalizeProfile(profile));
  if (!parsed.success) {
    throw new Error("Invalid household profile");
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed.data));
}

export function clearProfile(): void {
  window.localStorage.removeItem(STORAGE_KEY);
  window.localStorage.removeItem(LEGACY_STORAGE_KEY);
}
