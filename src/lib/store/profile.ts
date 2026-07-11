"use client";

import { ProfileSchema, type Profile } from "@/lib/types";

/**
 * Local-first profile persistence. Household data stays in this browser and
 * is sent only in-memory to endpoints that generate the requested guidance.
 */

const STORAGE_KEY = "stormwise:profile";
const LEGACY_STORAGE_KEY = "monsoon-mitra:profile";

export function loadProfile(): Profile | null {
  if (typeof window === "undefined") return null;
  const raw =
    window.localStorage.getItem(STORAGE_KEY) ??
    window.localStorage.getItem(LEGACY_STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = ProfileSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return null;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed.data));
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    return parsed.data;
  } catch {
    return null;
  }
}

export function saveProfile(profile: Profile): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ProfileSchema.parse(profile)));
}

export function clearProfile(): void {
  window.localStorage.removeItem(STORAGE_KEY);
  window.localStorage.removeItem(LEGACY_STORAGE_KEY);
}
