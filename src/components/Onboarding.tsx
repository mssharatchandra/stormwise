"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { GlassCard } from "@/components/ui";
import { LocationSearch } from "@/components/LocationSearch";
import { normalizeProfile } from "@/lib/store/profile";
import { CommuteModeSchema, DwellingSchema, type LatLng, type Profile } from "@/lib/types";

/**
 * 60-second onboarding. One screen, no account — time-to-value is the
 * activation lever for AI products, so the only mandatory inputs are a name
 * and a home area.
 */
export function Onboarding({
  onComplete,
  initialProfile,
  onCancel,
}: {
  onComplete: (profile: Profile) => void;
  initialProfile?: Profile;
  onCancel?: () => void;
}) {
  const { t, locale } = useI18n();
  const o = t.onboarding;

  const [name, setName] = useState(initialProfile?.name ?? "");
  const [home, setHome] = useState<{ label: string; location: LatLng } | null>(
    initialProfile ? { label: initialProfile.homeLabel, location: initialProfile.home } : null
  );
  const [work, setWork] = useState<{ label: string; location: LatLng } | null>(
    initialProfile?.work
      ? { label: initialProfile.workLabel ?? "", location: initialProfile.work }
      : null
  );
  const [noCommute, setNoCommute] = useState(initialProfile?.commuteMode === "wfh");
  const [dwelling, setDwelling] = useState<Profile["dwelling"]>(
    initialProfile?.dwelling ?? "apartment-high"
  );
  const [commuteMode, setCommuteMode] = useState<Profile["commuteMode"]>(
    initialProfile?.commuteMode && initialProfile.commuteMode !== "wfh"
      ? initialProfile.commuteMode
      : "two-wheeler"
  );
  const [adults, setAdults] = useState(initialProfile?.householdAdults ?? 2);
  const [children, setChildren] = useState(initialProfile?.householdChildren ?? 0);
  const [elderly, setElderly] = useState(initialProfile?.householdElderly ?? 0);
  const [pets, setPets] = useState(initialProfile?.hasPets ?? false);
  const [medical, setMedical] = useState(initialProfile?.hasMedicalNeeds ?? false);
  const [basementVehicle, setBasementVehicle] = useState(
    initialProfile?.hasVehicleInBasement ?? false
  );

  const ready = name.trim().length > 0 && home !== null;

  function submit() {
    if (!ready || !home) return;
    onComplete(normalizeProfile({
      name: name.trim(),
      home: home.location,
      homeLabel: home.label,
      work: noCommute ? null : (work?.location ?? null),
      workLabel: noCommute ? null : (work?.label ?? null),
      commuteMode: noCommute ? "wfh" : commuteMode,
      dwelling,
      householdAdults: adults,
      householdChildren: children,
      householdElderly: elderly,
      hasPets: pets,
      hasMedicalNeeds: medical,
      hasVehicleInBasement: basementVehicle,
      locale,
    }));
  }

  const counter = (
    label: string,
    value: number,
    setValue: (n: number) => void,
    min: number
  ) => (
    <div
      className="grid min-h-16 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl bg-white/5 px-3 py-2"
      data-counter-row
    >
      <span className="min-w-0 text-sm leading-snug break-words" data-counter-label>
        {label}
      </span>
      <div className="flex shrink-0 items-center gap-2" data-counter-controls>
        <button
          type="button"
          aria-label={`${label} -`}
          onClick={() => setValue(Math.max(min, value - 1))}
          className="h-12 w-12 rounded-full bg-white/10 text-base font-bold hover:bg-white/20"
        >
          −
        </button>
        <span className="w-5 text-center text-sm font-semibold">{value}</span>
        <button
          type="button"
          aria-label={`${label} +`}
          onClick={() => setValue(Math.min(20, value + 1))}
          className="h-12 w-12 rounded-full bg-white/10 text-base font-bold hover:bg-white/20"
        >
          +
        </button>
      </div>
    </div>
  );

  const toggle = (label: string, value: boolean, setValue: (b: boolean) => void) => (
    <label className="flex cursor-pointer items-center justify-between rounded-xl bg-white/5 px-3 py-2 text-sm">
      {label}
      <input
        type="checkbox"
        checked={value}
        onChange={(e) => setValue(e.target.checked)}
        className="h-4 w-4 accent-[#4aa8ff]"
      />
    </label>
  );

  return (
    <div className="mx-auto w-full max-w-xl animate-rise">
      <GlassCard className="glass-strong">
        <div className="mb-5 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-rain-soft">
          <span className="h-2 w-2 rounded-full bg-leaf" aria-hidden />
          {initialProfile ? "Update household" : "Private · about 60 seconds"}
        </div>
        <h1 className="text-2xl font-bold tracking-tight leading-tight">
          {initialProfile ? "Keep your household twin accurate." : o.title}
        </h1>
        <p className="mt-2 text-sm text-ink-dim">{o.subtitle}</p>

        <div className="mt-6 space-y-5">
          <div>
            <label htmlFor="ob-name" className="mb-1.5 block text-sm font-medium">
              {o.nameLabel}
            </label>
            <input
              id="ob-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={o.namePlaceholder}
              className="w-full rounded-xl border border-glass-border bg-white/5 px-4 py-3 text-sm placeholder:text-ink-dim/70"
            />
          </div>

          <div>
            <label htmlFor="ob-home" className="mb-1.5 block text-sm font-medium">
              {o.homeLabel}
            </label>
            <LocationSearch
              id="ob-home"
              placeholder={o.homePlaceholder}
              searchingLabel={o.searching}
              onSelect={setHome}
              initialLabel={initialProfile?.homeLabel}
            />
          </div>

          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="ob-work" className="block text-sm font-medium">
                {o.workLabel}
              </label>
              <label className="flex min-h-8 items-center gap-1.5 text-xs text-ink-dim">
                <input
                  type="checkbox"
                  checked={noCommute}
                  onChange={(e) => setNoCommute(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[#4aa8ff]"
                />
                {o.workSkip}
              </label>
            </div>
            {!noCommute ? (
              <LocationSearch
                id="ob-work"
                placeholder={o.workPlaceholder}
                searchingLabel={o.searching}
                onSelect={setWork}
                initialLabel={initialProfile?.workLabel ?? ""}
              />
            ) : null}
          </div>

          {!noCommute ? (
            <div>
              <span className="mb-1.5 block text-sm font-medium">{o.commuteLabel}</span>
              <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap" role="radiogroup" aria-label={o.commuteLabel}>
                {CommuteModeSchema.options
                  .filter((m) => m !== "wfh")
                  .map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      role="radio"
                      aria-checked={commuteMode === mode}
                      onClick={() => setCommuteMode(mode)}
                      className={`min-h-12 rounded-full px-4 py-2 text-sm transition ${
                        commuteMode === mode
                          ? "bg-rain/25 text-rain-soft ring-1 ring-rain/50"
                          : "bg-white/5 text-ink-dim hover:bg-white/10"
                      }`}
                    >
                      {o.commutes[mode]}
                    </button>
                  ))}
              </div>
            </div>
          ) : null}

          <div>
            <span className="mb-1.5 block text-sm font-medium">{o.dwellingLabel}</span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" role="radiogroup" aria-label={o.dwellingLabel}>
              {DwellingSchema.options.map((d) => (
                <button
                  key={d}
                  type="button"
                  role="radio"
                  aria-checked={dwelling === d}
                  onClick={() => setDwelling(d)}
                  className={`min-h-12 rounded-xl px-3.5 py-2.5 text-left text-sm transition ${
                    dwelling === d
                      ? "bg-rain/25 text-rain-soft ring-1 ring-rain/50"
                      : "bg-white/5 text-ink-dim hover:bg-white/10"
                  }`}
                >
                  {o.dwellings[d]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-sm font-medium">{o.householdLabel}</span>
            <div className="grid grid-cols-1 gap-2">
              {counter(o.adults, adults, setAdults, 1)}
              {counter(o.children, children, setChildren, 0)}
              {counter(o.elderly, elderly, setElderly, 0)}
            </div>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {toggle(o.pets, pets, setPets)}
              {toggle(o.medical, medical, setMedical)}
              {toggle(o.basementVehicle, basementVehicle, setBasementVehicle)}
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            {onCancel ? (
              <button
                type="button"
                onClick={onCancel}
                className="min-h-12 flex-1 rounded-xl border border-glass-border bg-white/5 px-4 text-sm font-semibold hover:bg-white/10"
              >
                Cancel
              </button>
            ) : null}
            <button
              type="button"
              disabled={!ready}
              onClick={submit}
              className="min-h-12 flex-[2] rounded-xl bg-rain px-4 text-sm font-semibold text-sky-deep transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {initialProfile ? "Save household changes" : o.start}
            </button>
          </div>
          <p className="text-center text-xs text-ink-dim">{o.privacyNote}</p>
        </div>
      </GlassCard>
    </div>
  );
}
