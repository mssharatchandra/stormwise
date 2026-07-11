"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { AuthButton } from "@/components/AuthButton";
import { Dashboard } from "@/components/Dashboard";
import { Onboarding } from "@/components/Onboarding";
import { useAuth } from "@/components/AuthProvider";
import { useI18n } from "@/lib/i18n";
import { clearProfile, loadProfile, saveProfile } from "@/lib/store/profile";
import type { LocationRisk } from "@/lib/services/risk";
import { LocaleSchema, ProfileSchema, type Profile } from "@/lib/types";

const CommuteTwin = dynamic(
  () => import("@/components/CommuteTwin").then((module) => module.CommuteTwin),
  { ssr: false }
);

async function fetchCloudProfile(): Promise<Profile | null> {
  const response = await fetch("/api/profile", { cache: "no-store" });
  if (!response.ok) return null;
  const payload: unknown = await response.json();
  const parsed = ProfileSchema.nullable().safeParse(
    (payload as { profile?: unknown }).profile ?? null
  );
  return parsed.success ? parsed.data : null;
}

async function syncCloudProfile(profile: Profile): Promise<void> {
  await fetch("/api/profile", {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(profile),
  });
}

export function StormwiseApp() {
  const { user } = useAuth();
  const { locale, setLocale, t } = useI18n();
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined);
  const [risk, setRisk] = useState<LocationRisk | null>(null);

  useEffect(() => {
    let active = true;
    const local = loadProfile();

    if (!user) {
      queueMicrotask(() => {
        if (active) setProfile(local);
      });
      return () => {
        active = false;
      };
    }

    void (async () => {
      const cloud = await fetchCloudProfile();
      if (!active) return;
      if (cloud) {
        saveProfile(cloud);
        setLocale(cloud.locale);
        setProfile(cloud);
      } else {
        setProfile(local);
        if (local) await syncCloudProfile(local);
      }
    })();

    return () => {
      active = false;
    };
  }, [user, setLocale]);

  const completeOnboarding = useCallback(
    (next: Profile) => {
      saveProfile(next);
      setProfile(next);
      if (user) void syncCloudProfile(next);
    },
    [user]
  );

  const editProfile = useCallback(() => {
    clearProfile();
    setProfile(null);
  }, []);

  if (profile === undefined) {
    return (
      <main className="grid min-h-dvh place-items-center" aria-label="Loading Stormwise">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-rain border-t-transparent" />
      </main>
    );
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/8 bg-sky-deep/75 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-rain to-leaf text-lg shadow-lg shadow-rain/20">
              <span aria-hidden>◒</span>
            </div>
            <div>
              <div className="font-semibold tracking-tight">Stormwise</div>
              <div className="hidden text-[11px] text-ink-dim sm:block">{t.tagline}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor="locale">Language</label>
            <select
              id="locale"
              value={locale}
              onChange={(event) => {
                const next = LocaleSchema.parse(event.target.value);
                setLocale(next);
              }}
              className="rounded-full border border-glass-border bg-white/5 px-2.5 py-2 text-xs"
            >
              <option value="en">EN</option>
              <option value="kn">ಕನ್ನಡ</option>
              <option value="hi">हिंदी</option>
            </select>
            <AuthButton />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-10">
        {!profile ? (
          <Onboarding onComplete={completeOnboarding} />
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rain-soft">
                  Bengaluru live intelligence
                </p>
                <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
                  Stay ahead of the water, {profile.name}.
                </h1>
                <p className="mt-1 text-sm text-ink-dim">
                  {user ? "Your household profile is securely synced." : "Sign in to sync this profile across devices."}
                </p>
              </div>
              <button
                type="button"
                onClick={editProfile}
                className="rounded-full border border-glass-border bg-white/5 px-4 py-2 text-xs font-semibold hover:bg-white/10"
              >
                {t.dashboard.editProfile}
              </button>
            </div>

            <Dashboard profile={profile} onRisk={setRisk} />
            <CommuteTwin profile={profile} />

            <footer className="flex flex-wrap items-center justify-between gap-2 py-4 text-[11px] text-ink-dim">
              <span>Open-Meteo · OpenStreetMap/OSRM · NASA GPM IMERG · Copernicus GloFAS</span>
              <span>{risk ? `Updated ${new Date(risk.weather.fetchedAt).toLocaleTimeString()}` : "Live sources"}</span>
            </footer>
          </div>
        )}
      </main>
    </>
  );
}
