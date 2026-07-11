# Product scope

## Locked promise

For a resident of a flood-prone city, Stormwise continuously translates real conditions around home and commute into personalized, timely, explainable actions before, during, and after intense rain.

## Primary user

The demo’s primary user is a Bengaluru resident responsible for a household and a recurring commute. They may have children, elderly family, pets, medical needs, a ground-floor dwelling, or a basement vehicle. They are not a hydrologist and should not need to interpret raw meteorological layers.

## Power use cases

1. **Morning decision:** leave now, delay, change route/mode, or work remotely.
2. **Household preparation:** a ranked 72-hour plan adapted to dwelling and household needs.
3. **Route exposure:** identify low dips, underpasses, and nearby known flood hotspots along the actual road route.
4. **Escalation:** notify only when risk meaningfully rises into high/severe, avoiding alert fatigue.
5. **During-event guidance:** prioritize safety, power, mobility, medicines, pets, and official help.
6. **Recovery:** re-entry, electrical safety, insurance/evidence capture, water contamination, and restocking.
7. **Multilingual access:** English, Kannada, and Hindi UI and generated guidance.
8. **Cross-device continuity:** Google-authenticated private profile sync without forcing sign-up before first value.

## Demo boundary

Bengaluru is the only calibrated city in v1. Global architecture means adding a city package—bounds, timezone, helplines, verified hotspots/drainage data, calibration fixtures, and language content—not merely changing a map center.

## Explicit non-goals for v1

- Replacing government warnings or emergency services
- Claiming building- or parcel-level flood-depth precision
- Crowdsourced incident reports without moderation and abuse controls
- Autonomous evacuation decisions
- Insurance underwriting or medical diagnosis
- Global launch before city-by-city calibration and field validation

## Product principles

- Action over dashboards
- Explain every risk score dimension
- Ask for the minimum profile needed for a better decision
- Guest-first activation, account-backed continuity
- Never fabricate unavailable measurements
- Degrade visibly when a provider is unavailable
- Treat accessibility, low bandwidth, and local language as core behavior

## Delivery slices

### Implemented foundation

Risk engine, real-data adapters, commute twin, multilingual onboarding, Google auth, profile sync, AI APIs, push backend, and automated quality gates.

### Next jury-ready slice

Render plan/checklist/chat panels; notification permission UI; Remotion briefing; source/evidence drawer; loading/error/retry states; complete authenticated E2E using a dedicated Firebase test tenant.

### Post-demo hardening

Provider caching and budgets, city calibration pipeline, anonymous aggregate telemetry with consent, accessibility audit, security review, disaster-management partner validation, and operational runbooks.
