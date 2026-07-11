# Hackathon submission brief

This file is the source of truth for submission-form answers. Replace bracketed fields only with verified facts before submission.

## Product name

**Stormwise** — broad enough to expand beyond monsoons and Bengaluru, but immediately communicates a wiser decision layer for severe weather.

## One-line pitch

Stormwise turns live rain, terrain, catchment, satellite, and commute data into a personal flood digital twin and tells each household what to do next.

## Problem

Residents receive city-scale forecasts and generic alerts, yet flood consequences are intensely local. A short route through a low underpass, a basement vehicle, an elderly family member, or a ground-floor home changes the right decision. People are forced to mentally combine many dashboards at the exact moment cognitive load is highest.

## Solution

Stormwise combines deterministic risk computation with a personalized action layer. It watches the resident’s home and real commute, explains why risk changed, creates phase-specific preparation, and sends escalation-aware notifications. The language model communicates validated facts; it does not invent or calculate hazard measurements.

## Innovation

The innovation is not another weather map. It is the **household action twin**: hazard × exposure × vulnerability × phase, continuously translated into the smallest safe next action. Route elevation dips and known hotspots make the risk personal; household context makes the response operational.

## Why now

High-quality open weather, elevation, routing, Earth-observation, and flood APIs are finally composable at consumer-product latency. Modern schema-constrained language models can translate those facts into local-language guidance while deterministic code retains control of the actual score.

## Users and demo geography

Initial user: Bengaluru residents responsible for a household and commute. The architecture can serve other cities, but expansion is gated by local data calibration and verified emergency context.

## Real technology/data used

Next.js 16, React 19, TypeScript, Zod, MapLibre GL, Remotion foundation, Firebase Authentication/Firestore/Cloud Messaging, Gemini, Open-Meteo, Copernicus GloFAS, OSRM/OpenStreetMap, NASA GPM IMERG/GIBS, Vitest, and Playwright.

## What was built during the hackathon

[List only work actually completed inside the competition window. Link commits or a tagged release.]

## Current working link

[Production Vercel URL]

## Repository

[GitHub URL]

## Demo script (3 minutes)

1. Start as a guest and choose a real Bengaluru home and commute.
2. Show the live risk score and explain the three deterministic dimensions.
3. Open the commute twin: actual road geometry, low dips, known hotspots, satellite layer.
4. Explain how dwelling/household changes the generated action plan.
5. Sign in with Google and show cross-device profile continuity.
6. Demonstrate or show captured evidence of a real FCM escalation alert.
7. End on the expansion model: city packages and explainable decision support.

## Impact and success metrics

- Activation: household reaches first risk result
- Time to first value
- Action-plan completion rate
- Alert open-to-action rate
- Route-change/commute-delay decision rate during high risk
- False-alarm and duplicate-alert rate
- Retention through a monsoon season
- Safety comprehension in local-language testing

Do not optimize engagement at the expense of safety. Alert precision, comprehension, and completed protective actions are the north-star outcomes.

## Business/sustainability

Keep resident basics free. Potential sustainability paths: city/employer/community resilience dashboards using privacy-preserving aggregates; premium multi-property/operations monitoring; and licensed calibrated city packages. Never sell precise household vulnerability profiles.

## Responsible AI and safety

- Deterministic code owns risk scoring.
- Model responses receive live facts and strict schemas.
- Official orders override Stormwise guidance.
- No parcel-level certainty claims.
- Minimal personal data; private server-side profile documents.
- Provider failures are visible.
- Expansion requires local calibration and language review.

## Open questions before submission

- [ ] Confirm competition eligibility and open-source/license requirements.
- [ ] Record exact hackathon build dates and contributors.
- [ ] Add production URL and repository URL.
- [ ] Confirm which APIs/credits must be disclosed.
- [ ] Capture a real notification-delivery artifact.
- [ ] Complete accessibility and mobile manual matrix.
- [ ] Add a 90-second backup video and architecture image.
- [ ] Re-run every release gate on the exact submitted commit.
