"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { AlertCenter } from "@/components/AlertCenter";
import { Dashboard } from "@/components/Dashboard";
import { Onboarding } from "@/components/Onboarding";
import { useI18n } from "@/lib/i18n";
import { clearProfile, loadProfile, saveProfile } from "@/lib/store/profile";
import type { LocationRisk } from "@/lib/services/risk";
import { LocaleSchema, type Profile } from "@/lib/types";

const CommuteTwin = dynamic(
  () => import("@/components/CommuteTwin").then((module) => module.CommuteTwin),
  { ssr: false }
);

export function StormwiseApp() {
  const { locale, setLocale, t } = useI18n();
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined);
  const [risk, setRisk] = useState<LocationRisk | null>(null);
  const [editing, setEditing] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    let active = true;
    const local = loadProfile();
    queueMicrotask(() => {
      if (active) {
        if (local) setLocale(local.locale);
        setProfile(local);
      }
    });

    return () => {
      active = false;
    };
  }, [setLocale]);

  const completeOnboarding = useCallback((next: Profile) => {
    saveProfile(next);
    setProfile(next);
    setEditing(false);
  }, []);

  const resetProfile = useCallback(() => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    clearProfile();
    setProfile(null);
    setEditing(false);
    setConfirmReset(false);
    setRisk(null);
  }, [confirmReset]);

  if (profile === undefined) {
    return (
      <main className="grid min-h-dvh place-items-center" aria-label="Loading Stormwise">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-rain border-t-transparent" />
      </main>
    );
  }

  return (
    <>
      <a
        href="#main-content"
        className="sr-only z-50 rounded-lg bg-rain px-4 py-3 font-semibold text-sky-deep focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to main content
      </a>
      <header className="sticky top-0 z-40 border-b border-white/8 bg-sky-deep/75 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-rain to-leaf text-lg shadow-lg shadow-rain/20">
              <span aria-hidden>◒</span>
            </div>
            <div className="min-w-0">
              <div className="font-semibold tracking-tight">Stormwise</div>
              <div className="hidden text-[11px] text-ink-dim sm:block">{t.tagline}</div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <label className="sr-only" htmlFor="locale">Language</label>
            <select
              id="locale"
              value={locale}
              onChange={(event) => {
                const next = LocaleSchema.parse(event.target.value);
                setLocale(next);
              }}
              className="min-h-11 max-w-24 rounded-full border border-glass-border bg-sky-mid px-3 py-2 text-xs text-ink"
            >
              <option value="en">EN</option>
              <option value="kn">ಕನ್ನಡ</option>
              <option value="hi">हिंदी</option>
            </select>
            <a
              href="/pitch"
              className="hidden min-h-11 items-center rounded-full border border-glass-border bg-white/5 px-3 py-2 text-xs font-semibold hover:bg-white/10 sm:inline-flex"
            >
              Why Stormwise
            </a>
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-10">
        {!profile || editing ? (
          <Onboarding
            onComplete={completeOnboarding}
            initialProfile={profile ?? undefined}
            onCancel={profile ? () => setEditing(false) : undefined}
          />
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rain-soft">
                  Bengaluru live intelligence
                </p>
                <h1 className="mt-1 text-2xl font-semibold tracking-tight leading-tight break-words sm:text-3xl">
                  Stay ahead of the water, {profile.name}.
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-ink-dim">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-leaf/10 px-2.5 py-1 text-leaf">
                    <span className="h-1.5 w-1.5 rounded-full bg-leaf" aria-hidden />
                    Saved on this device
                  </span>
                  <span className="max-w-full break-words">No account required · {profile.homeLabel.split(",")[0]}</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="min-h-11 rounded-full border border-glass-border bg-white/5 px-4 text-xs font-semibold hover:bg-white/10"
                >
                  {t.dashboard.editProfile}
                </button>
                <button
                  type="button"
                  onClick={resetProfile}
                  onBlur={() => setConfirmReset(false)}
                  className={`min-h-11 rounded-full border px-4 text-xs font-semibold ${
                    confirmReset
                      ? "border-danger/50 bg-danger/15 text-danger"
                      : "border-glass-border bg-white/5 text-ink-dim hover:bg-white/10"
                  }`}
                >
                  {confirmReset ? "Confirm reset" : "Reset"}
                </button>
              </div>
            </div>

            <Dashboard profile={profile} onRisk={setRisk} />
            <AlertCenter risk={risk} />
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
