import { z } from "zod";

/**
 * Shared domain types for Stormwise.
 *
 * Everything that crosses a boundary (HTTP, model output, browser storage)
 * is validated with the Zod schemas below — types are inferred from schemas
 * so the runtime contract and the compile-time contract can never drift.
 */

export const LatLngSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});
export type LatLng = z.infer<typeof LatLngSchema>;

export const RiskLevelSchema = z.enum(["low", "moderate", "high", "severe"]);
export type RiskLevel = z.infer<typeof RiskLevelSchema>;

/** Phase of a weather event, drives which guidance the app surfaces. */
export const MonsoonPhaseSchema = z.enum(["before", "during", "after"]);
export type MonsoonPhase = z.infer<typeof MonsoonPhaseSchema>;

export const LocaleSchema = z.enum(["en", "kn", "hi"]);
export type Locale = z.infer<typeof LocaleSchema>;

export const DwellingSchema = z.enum([
  "apartment-high",
  "apartment-ground",
  "independent-house",
  "basement-parking",
]);
export type Dwelling = z.infer<typeof DwellingSchema>;

export const CommuteModeSchema = z.enum(["two-wheeler", "car", "bus-metro", "walk", "wfh"]);
export type CommuteMode = z.infer<typeof CommuteModeSchema>;

/** Household profile. Stored locally and optionally synced for signed-in users. */
export const ProfileSchema = z.object({
  name: z.string().min(1).max(60),
  home: LatLngSchema,
  homeLabel: z.string().max(120),
  work: LatLngSchema.nullable(),
  workLabel: z.string().max(120).nullable(),
  commuteMode: CommuteModeSchema,
  dwelling: DwellingSchema,
  householdAdults: z.number().int().min(1).max(20),
  householdChildren: z.number().int().min(0).max(20),
  householdElderly: z.number().int().min(0).max(20),
  hasPets: z.boolean(),
  hasMedicalNeeds: z.boolean(),
  hasVehicleInBasement: z.boolean(),
  locale: LocaleSchema,
});
export type Profile = z.infer<typeof ProfileSchema>;

/** A named flood-prone location from published government/press records. */
export const FloodHotspotSchema = z.object({
  id: z.string(),
  name: z.string(),
  location: LatLngSchema,
  kind: z.enum(["underpass", "junction", "layout", "lake-adjacent", "drain-adjacent"]),
  /** Why this spot is on record — with the public source it came from. */
  note: z.string(),
});
export type FloodHotspot = z.infer<typeof FloodHotspotSchema>;

export const RainfallOutlookSchema = z.object({
  currentMmPerHour: z.number().min(0),
  next6hMm: z.number().min(0),
  next24hMm: z.number().min(0),
  next72hMm: z.number().min(0),
  /** Max hourly precipitation probability (%) over the next 24h. */
  probabilityMax24h: z.number().min(0).max(100),
});
export type RainfallOutlook = z.infer<typeof RainfallOutlookSchema>;

export const TerrainContextSchema = z.object({
  elevationM: z.number(),
  /** Elevation relative to the mean of the surrounding sample ring (negative = low-lying). */
  relativeElevationM: z.number(),
  nearestHotspotKm: z.number().min(0),
  nearestHotspotName: z.string().nullable(),
});
export type TerrainContext = z.infer<typeof TerrainContextSchema>;

export const FloodSignalSchema = z.object({
  /** Latest GloFAS river discharge for the enclosing catchment (m³/s). */
  riverDischargeM3s: z.number().min(0),
  /** Ratio of latest discharge to the trailing median — >1 means swollen. */
  dischargeRatio: z.number().min(0),
});
export type FloodSignal = z.infer<typeof FloodSignalSchema>;

export const RiskBreakdownSchema = z.object({
  rainfallScore: z.number().min(0).max(100),
  terrainScore: z.number().min(0).max(100),
  floodSignalScore: z.number().min(0).max(100),
  composite: z.number().min(0).max(100),
  level: RiskLevelSchema,
  phase: MonsoonPhaseSchema,
});
export type RiskBreakdown = z.infer<typeof RiskBreakdownSchema>;

export const RouteSegmentRiskSchema = z.object({
  start: LatLngSchema,
  end: LatLngSchema,
  midpoint: LatLngSchema,
  elevationM: z.number(),
  /** Depth below the route's median elevation (m); 0 when at/above median. */
  dipBelowMedianM: z.number().min(0),
  nearestHotspotKm: z.number().min(0),
  nearestHotspotName: z.string().nullable(),
  score: z.number().min(0).max(100),
  level: RiskLevelSchema,
});
export type RouteSegmentRisk = z.infer<typeof RouteSegmentRiskSchema>;

export const CommuteRiskSchema = z.object({
  distanceKm: z.number().min(0),
  durationMin: z.number().min(0),
  segments: z.array(RouteSegmentRiskSchema),
  worstSegment: RouteSegmentRiskSchema.nullable(),
  overallScore: z.number().min(0).max(100),
  overallLevel: RiskLevelSchema,
  geometry: z.array(LatLngSchema),
});
export type CommuteRisk = z.infer<typeof CommuteRiskSchema>;
