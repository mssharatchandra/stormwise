import type { LocationRisk } from "@/lib/services/risk";
import type { CommuteRisk, Locale, Profile } from "@/lib/types";
import { ACTIVE_CITY } from "@/lib/city";

/**
 * Prompt builders. Every prompt is grounded in *live* numbers from the risk
 * service — the model personalises and explains; it never invents weather.
 */

const LANGUAGE_NAME: Record<Locale, string> = {
  en: "English",
  kn: "Kannada (ಕನ್ನಡ)",
  hi: "Hindi (हिन्दी)",
};

function describeHousehold(p: Profile): string {
  const parts = [
    `${p.householdAdults} adult(s)`,
    p.householdChildren > 0 ? `${p.householdChildren} child(ren)` : null,
    p.householdElderly > 0 ? `${p.householdElderly} elderly member(s)` : null,
    p.hasPets ? "pets" : null,
    p.hasMedicalNeeds ? "a member with ongoing medical needs" : null,
    p.hasVehicleInBasement ? "a vehicle parked in a basement" : null,
  ].filter(Boolean);
  return parts.join(", ");
}

function describeLiveConditions(lr: LocationRisk): string {
  const { weather, terrain, flood, risk } = lr;
  return [
    `LIVE DATA for their home location in ${ACTIVE_CITY.name} (fetched ${weather.fetchedAt}):`,
    `- Rain now: ${weather.outlook.currentMmPerHour} mm/h; next 6h: ${weather.outlook.next6hMm} mm; next 24h: ${weather.outlook.next24hMm} mm; next 72h: ${weather.outlook.next72hMm} mm (max probability ${weather.outlook.probabilityMax24h}%).`,
    `- Rain in the last 24h: ${weather.recent24hMm} mm. Temperature ${weather.current.temperatureC}°C, wind ${weather.current.windKmh} km/h.`,
    `- Terrain: elevation ${terrain.elevationM} m, ${terrain.relativeElevationM} m relative to the surrounding km (negative = low-lying). Nearest known flood hotspot: ${terrain.nearestHotspotName ?? "none nearby"} at ${terrain.nearestHotspotKm} km.`,
    `- Catchment: river discharge ${flood.riverDischargeM3s} m³/s, ${flood.dischargeRatio}× the 90-day median (GloFAS).`,
    `- Computed flood risk: ${risk.level.toUpperCase()} (${risk.composite}/100), phase: ${risk.phase}.`,
  ].join("\n");
}

const GROUNDING_RULES = `Rules:
- Ground every recommendation in the live numbers above; cite the number when it drives the advice.
- Do not invent weather facts, road closures, or official announcements.
- Be specific to this household and location, not generic monsoon advice.
- Keep a calm, practical, neighbourly tone — you are "Mitra", a knowledgeable friend, not an alarm siren.`;

export function buildPlanPrompt(
  profile: Profile,
  lr: LocationRisk,
  commute: CommuteRisk | null
): string {
  const commuteBlock = commute
    ? `Their usual commute (${profile.commuteMode}) is ${commute.distanceKm} km (~${commute.durationMin} min). Route risk: ${commute.overallLevel.toUpperCase()} (${commute.overallScore}/100). Worst point: ${commute.worstSegment?.nearestHotspotName ?? "an unmapped dip"} — a segment ${commute.worstSegment?.dipBelowMedianM ?? 0} m below the route's median elevation, ${commute.worstSegment?.nearestHotspotKm ?? "?"} km from the nearest mapped hotspot.`
    : `They have no regular commute configured (mode: ${profile.commuteMode}).`;

  return `You are Mitra, the AI monsoon-preparedness director for ${ACTIVE_CITY.name}.

USER: ${profile.name}, living near "${profile.homeLabel}" in a ${profile.dwelling.replace("-", " ")}, household of ${describeHousehold(profile)}.

${describeLiveConditions(lr)}

${commuteBlock}

${GROUNDING_RULES}

Write a personalised 72-hour monsoon preparedness plan in ${LANGUAGE_NAME[profile.locale]}.
Return JSON only, matching exactly:
{
  "headline": "one-line situation headline",
  "summary": "2-3 sentence plain-language situation summary citing the live numbers",
  "actions": [{ "title": "...", "detail": "...", "priority": "critical|important|good-to-have", "window": "now|next-24h|next-72h|during-event|after-event" }],
  "householdNotes": ["callouts specific to children/elderly/pets/medical/vehicle in THIS household"],
  "commuteAdvice": "specific advice for their commute and its worst chokepoint"
}
Between 5 and 12 actions. JSON only, no markdown.`;
}

export function buildChecklistPrompt(profile: Profile, lr: LocationRisk): string {
  return `You are Mitra, the AI monsoon-preparedness director for ${ACTIVE_CITY.name}.

USER: household of ${describeHousehold(profile)} in a ${profile.dwelling.replace("-", " ")} near "${profile.homeLabel}".

${describeLiveConditions(lr)}

${GROUNDING_RULES}

Create an emergency kit & readiness checklist tailored to THIS household in ${LANGUAGE_NAME[profile.locale]}.
Include vehicle items only if they have a vehicle; child/elderly/pet/medical items only when relevant.
Return JSON only, matching exactly:
{ "items": [{ "id": "kebab-case-id", "label": "...", "category": "water-food|power-light|documents|medical|home|vehicle|family", "whyItMatters": "one sentence" }] }
Between 8 and 18 items. JSON only, no markdown.`;
}

export function buildChatPrompt(
  profile: Profile,
  lr: LocationRisk,
  history: { role: "user" | "assistant"; text: string }[],
  question: string
): string {
  const transcript = history
    .slice(-8)
    .map((m) => `${m.role === "user" ? "User" : "Mitra"}: ${m.text}`)
    .join("\n");
  return `You are Mitra, a monsoon-safety assistant for ${ACTIVE_CITY.name}. Answer in ${LANGUAGE_NAME[profile.locale]}.

USER PROFILE: ${profile.name}, ${profile.dwelling.replace("-", " ")} near "${profile.homeLabel}", household of ${describeHousehold(profile)}, commutes by ${profile.commuteMode}.

${describeLiveConditions(lr)}

Emergency numbers you may share: ${ACTIVE_CITY.helplines.map((h) => `${h.label}: ${h.number}`).join("; ")}.

${GROUNDING_RULES}
- If the user asks something requiring information you don't have (live traffic, official evacuation orders), say so and point to the right helpline.

Conversation so far:
${transcript || "(none)"}

User: ${question}

Return JSON only: { "reply": "your answer" }`;
}
