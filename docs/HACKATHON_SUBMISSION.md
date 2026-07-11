# Stormwise — copy-paste submission responses

Use the sections below directly in the hackathon form. Do not claim the production URL is ready until `scripts/verify-release.sh <url>` finishes green.

## Project name

Stormwise

## Tagline

Know what the storm means for you.

## One-line pitch

Stormwise turns live rain, terrain, catchment, satellite, and commute data into a personal flood action twin that tells each household what to do next.

## Short description (under 300 characters)

Stormwise combines real weather, elevation, river discharge, satellite precipitation, known flood hotspots, and actual road routes to explain personal flood risk and turn it into timely household actions—without using AI to invent or calculate the risk score.

## Full project description

Weather apps describe the sky. Disaster dashboards describe the city. Neither answers the resident’s urgent question: “What does this storm mean for my home, my family, and my commute?”

Stormwise closes that action gap. A resident enters a real home area, optional commute, dwelling type, and minimal household needs. Stormwise fetches live conditions, samples local terrain, measures route elevation dips, checks proximity to known flood-prone locations, and compares modeled catchment discharge with its recent median. A deterministic engine converts those traceable inputs into an explainable risk score. The interface shows the rainfall, terrain, and catchment contributions instead of presenting an opaque verdict.

The product’s wedge is a personal flood action twin: the same storm has different consequences for a high-floor apartment, a ground-floor home, a basement vehicle, an elderly family member, or a two-wheeler route through an underpass. Stormwise converts the shared hazard into the smallest useful next action for that specific household.

Gemini 3.5 Flash is used only as a grounded communication layer for schema-validated plans, checklists, and answers. It receives facts already fetched and computed by Stormwise; it never calculates the risk score. The core dashboard and route twin continue to work without an AI key.

The Bengaluru demo is intentionally deep rather than superficially global. Supporting a new city requires a calibrated city package—verified hotspots, hydrological context, emergency numbers, language review, and test fixtures—not merely changing a map center.

## Problem

Flood consequences are hyperlocal, but existing information is fragmented and generic. Residents must mentally combine a weather forecast, city warnings, maps, local knowledge, family constraints, and route exposure at exactly the moment cognitive load is highest. This delay creates unsafe commutes, late preparation, alert fatigue, and preventable property loss.

## Solution

Stormwise creates one explainable decision surface for home and commute. It continuously combines hazard, exposure, vulnerability, and event phase; shows why risk changed; highlights route low points and known hotspots; and surfaces visible web alerts when conditions escalate. No account is required, and the household profile remains on the user’s device.

## What is innovative

Most products stop at forecasting hazard. Stormwise models consequence and action:

**live hazard × personal exposure × household vulnerability × timing → next best action**

The commute is treated as a flood digital twin rather than a line on a map. Actual road geometry is split into elevation-scored segments and enriched with nearby known hotspots. This makes a weather event personally legible without pretending to offer parcel-level flood-depth certainty.

## Why it matters

Climate adaptation is ultimately a decision problem. A technically accurate forecast still fails if a resident cannot translate it into “move the vehicle now,” “delay the commute,” “avoid this underpass,” or “prepare medicines before the next six hours.” Stormwise measures success in protective actions and comprehension—not screen time.

## Why it is data-driven

- Open-Meteo supplies live current conditions, recent rain, hourly forecast, and elevation samples.
- Copernicus GloFAS supplies modeled river discharge used as a catchment-state proxy.
- OSRM on OpenStreetMap supplies the real road route, distance, duration, and geometry.
- NASA GPM IMERG through GIBS supplies observational precipitation imagery.
- Curated Bengaluru records supply known flood-prone underpasses, junctions, lake edges, and layouts.
- User-provided dwelling and household context determines vulnerability and action relevance.

Every HTTP boundary is validated. The composite risk is deterministic and unit-tested. Missing data produces an error state rather than an invented replacement.

## Real-data / no-mock statement

The production risk path contains no mocked weather, terrain, routing, satellite, or discharge observations. Automated browser tests call the real risk endpoint, and the release script independently checks the named upstream providers. Test fixtures exist only inside unit tests for deterministic boundary conditions and are never presented as live observations.

## Responsible AI

- AI does not calculate flood risk.
- Prompts receive only validated live facts and minimal user context.
- Model output must pass strict Zod schemas and is retried once on validation failure.
- Official evacuation orders and emergency authorities always take precedence.
- The product does not claim parcel-level inundation precision.
- Household data remains local to the user’s browser.
- Provider failures are visible rather than silently replaced.

## Technology

Next.js 16, React 19, TypeScript, Zod, MapLibre GL, Remotion foundation, Gemini 3.5 Flash, Open-Meteo, Copernicus GloFAS, OSRM/OpenStreetMap, NASA GPM IMERG/GIBS, Vitest, Playwright, GitHub, and Vercel.

## What we built

- Deterministic multi-signal flood-risk engine
- Live weather, terrain, catchment, routing, geocoding, and satellite integrations
- Elevation-scored commute digital twin
- Bengaluru flood-hotspot context layer
- English, Kannada, and Hindi local-first onboarding
- Device-local household profile and reset flow
- Five-minute live refresh, in-app escalation state, and optional browser notifications while open
- Schema-constrained Gemini plan, checklist, and chat APIs
- Standalone visual pitch at `/pitch`
- Unit, contract, production-build, desktop/mobile browser, persistence, touch-target, and WCAG verification
- Data-provenance, scope, verification, and jury-day documentation

## Repository

https://github.com/mssharatchandra/stormwise

## Production link

https://stormwisehelp.vercel.app

Confirm this returns HTTP 200 and passes the release script before pasting it into the final form.

## Three-minute demo script

1. Open `/pitch` and state the action gap: city-scale weather versus personal consequences.
2. Start the product with a real Bengaluru home and optional commute.
3. Show the live score and its rainfall, terrain, and catchment dimensions.
4. Open the route twin and point out real road geometry, elevation dips, known hotspots, and the NASA layer.
5. Explain how dwelling and household inputs change the action layer, not the observed hazard.
6. Enable browser alerts and explain the five-minute live refresh while the app is open.
7. Close with the city-package expansion model and the no-mock evidence chain.

## Impact metrics

- Time from onboarding to first live result
- Percentage of high-risk sessions resulting in a route or timing change
- Preparedness action completion rate
- Alert comprehension and false-alarm rate
- Local-language safety comprehension
- Seasonal retention and household return rate
- Provider failure rate and stale-data incidence

## Business model

Keep resident safety essentials free. Sustainable options include privacy-preserving resilience dashboards for employers, campuses, communities, and cities; premium multi-property monitoring; and licensed, calibrated city packages. Precise household vulnerability profiles should never be sold.

## Limitations

Stormwise is decision support, not an emergency authority. Elevation grids are not curb-level drainage models; GloFAS is a catchment proxy rather than an urban-drain sensor; public APIs have no guaranteed production SLA; NASA imagery has latency and spatial limits; and hotspot centroids require periodic local audit.

## Final submission checklist

- [ ] Rotate the Gemini key exposed during development and set the replacement only in Vercel.
- [ ] Disable Vercel Deployment Protection for Production.
- [ ] Confirm `https://stormwisehelp.vercel.app` returns HTTP 200.
- [ ] Run `scripts/verify-release.sh https://stormwisehelp.vercel.app` on the submitted commit.
- [ ] Manually verify notification permission in the jury browser.
- [ ] Capture one complete real-data demo recording as backup.
