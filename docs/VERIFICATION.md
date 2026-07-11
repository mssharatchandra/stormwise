# Stormwise release verification

This is an executable release contract, evidence ledger, and jury-day runbook. A green local build is necessary but not sufficient: the public production URL must also pass.

## One-command gate

```bash
scripts/verify-release.sh https://stormwisehelp.vercel.app
```

Without a URL, the script verifies the repository and direct upstream providers. With a URL, it additionally requires a public HTTP 200 root, pitch page, live production risk contract, and configured Gemini route.

## Automated pyramid

### Unit and contract layer

- Risk score monotonicity, dry-weather gating, thresholds, and phase transitions
- Terrain vulnerability and hotspot-distance boundaries
- Route dip detection, segment scoring, and invalid coordinates
- Zod validation at HTTP and model-output boundaries

Target: all deterministic safety logic; zero flaky network calls in unit tests.

### Integration layer

- Open-Meteo forecast returns 24 hourly values for Bengaluru
- Open-Meteo elevation returns a positive terrain sample
- OSRM returns a real drivable route
- NASA GIBS serves the configured IMERG tile
- `/api/risk` joins weather, elevation, flood signal, and deterministic score
- `/api/commute` returns real route geometry and scored segments
- `/api/geocode` returns city-bounded real locations
- Invalid coordinates return 400 instead of a fabricated response

### Browser layer

Run in desktop Chromium and a Pixel 7 viewport:

- Local-first onboarding renders with no account dependency
- Pitch page renders the problem and evidence chain
- A saved household reaches the live dashboard
- Live web-alert controls are visible
- Live Bengaluru risk contract returns current data
- Invalid risk input is rejected
- Profile survives consecutive reloads; edit/cancel preserves the saved value
- No horizontal overflow at desktop or Pixel 7 viewport
- Visible buttons meet the 44×44 CSS-pixel target
- Automated WCAG 2.1 AA scan has no serious or critical violations

### Build and static analysis

- ESLint passes
- Strict TypeScript build passes
- Next.js production routes compile
- Root route has no database, auth provider, or Firebase initialization dependency
- Gemini client initializes lazily and stays server-only

## Security and privacy checks

- No secret is committed: `git grep` must not find real API keys or service-account material.
- Gemini key exists only as `GEMINI_API_KEY` in Vercel, never `NEXT_PUBLIC_*`.
- Household profile stays in browser localStorage and can be reset.
- Profile and live data bodies are schema-validated before use.
- Model output must pass Zod before reaching the user.
- The exposed development Gemini key must be revoked before submission.

## Real-data evidence procedure

For the selected Bengaluru demo coordinates:

1. Record the Stormwise `weather.fetchedAt` timestamp.
2. Compare current temperature and hourly rain shape with Open-Meteo.
3. Compare home elevation with the Open-Meteo Elevation response.
4. Compare route distance and endpoints with OSRM.
5. Confirm a NASA GIBS request returns `image/png` and exposes an actual layer timestamp.
6. Confirm GloFAS discharge is numeric and non-negative.
7. Capture the source attributions rendered below the commute map.

The release script checks availability and contracts; jury evidence should additionally capture screenshots/network timestamps.

## Manual browser matrix

| Flow | Chrome desktop | Android | iPhone/Safari | Release requirement |
|---|---:|---:|---:|---|
| Fresh onboarding | Required | Required | Recommended | Profile survives reload |
| Language switch | Required | Required | Recommended | Locale persists |
| Live home risk | Required | Required | Recommended | Timestamp and dimensions visible |
| Commute twin | Required | Required | Recommended | Route, hotspots, and satellite render |
| Browser alert permission | Required | Required | Best effort | Clear granted/denied state |
| Five-minute refresh | Required | — | — | Network request repeats while open |
| Profile reset | Required | Required | Recommended | Returns to onboarding |
| Pitch `/pitch` | Required | Required | Recommended | Responsive and legible |

## Provider-failure checks

- Weather/elevation/flood/routing failure produces a visible error and retry path.
- The product never changes a failed measurement into zero.
- Gemini missing or invalid returns a clear service error; core risk remains usable.
- Map/satellite failure must not hide the textual risk dimensions.

## Production gates

1. GitHub Vercel status is successful for the submitted SHA.
2. Production Deployment Protection is disabled for the jury URL.
3. Root returns HTTP 200 and contains the Stormwise brand marker.
4. `/pitch/index.html` returns HTTP 200.
5. `/api/risk` returns HTTP 200 and a valid current contract.
6. Invalid `/api/risk` coordinates return HTTP 400.
7. Invalid `/api/plan` body returns HTTP 400, proving Gemini is configured before validation.
8. Runtime-error scan shows no root-route or API 5xx clusters.

## Current evidence — 11 July 2026

### Green locally

- Open-Meteo forecast: 24 hourly points returned.
- Open-Meteo elevation: 910 m returned for demo coordinates.
- OSRM: real route returned (`Ok`, approximately 9.28 km for the checked endpoints).
- NASA GIBS: HTTP 200 `image/png`; actual IMERG layer timestamp exposed.
- Local risk endpoint: current timestamp, elevation, discharge, and score returned.
- Local geocoder: five real Indiranagar results returned.
- Local commute: 59 scored segments returned for the checked route.
- AI missing-key behavior: explicit 503 rather than invented content.

### Production result after the simplified redeploy

- Production-hardened SHA: `6a9f36950462588f9e94e14c13d9b2d3c9802a64`.
- GitHub/Vercel deployment status: successful.
- Public root: HTTP 200 with Stormwise brand marker.
- Pitch: HTTP 200 with the expected headline.
- Production live-risk contract: HTTP 200 with current timestamp, 24 hourly points, elevation, discharge, and valid risk.
- Production weather, elevation, and discharge values cross-checked against their direct upstream responses.
- Production commute and geocoder contracts returned real results.
- Gemini route: configured and validating input.
- Real Gemini plan generation: HTTP 200, schema-valid summary, six actions, and grounded live risk.
- All 14 desktop/mobile persistence, layout, touch-target, and WCAG checks passed directly against production.
- Full one-command release gate: **GREEN**.

Firebase auth, Firestore, FCM, and cron are no longer in the application or deployment path. The Gemini key pasted during development must still be rotated as immediate credential hygiene; the replacement belongs only in Vercel.

## Jury-day runbook

1. Rotate the Gemini key and confirm only the replacement exists in Vercel.
2. Disable Production Deployment Protection.
3. Run the one-command gate on the exact production URL.
4. Open `/pitch`, `/`, and one real commute in an incognito browser.
5. Enable browser notifications and capture the permission/result state.
6. Warm risk and commute endpoints 30–60 minutes before judging.
7. Keep a short screen recording only as fallback; present the live product first.
8. If a provider fails, show the honest degradation state and provenance rather than claiming live data.

## Go/no-go rule

**GREEN:** every automated gate passes on the submitted SHA, public access is HTTP 200 without Vercel login, no critical runtime errors exist, the key is rotated, and desktop manual flows pass.

**NO-GO:** any public 5xx, deployment protection, committed/exposed active secret, fabricated fallback, broken live-risk contract, or inaccessible demo-critical route.
