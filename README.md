# Stormwise

Stormwise is a hyperlocal flood-intelligence and household-preparedness product. It turns live rain forecasts, terrain, catchment discharge, known flood hotspots, and a person’s actual commute into one answer: **what should my household do next?**

The launch demo is deliberately deep in Bengaluru. The engine is city-extensible, but risk communication without locally curated drainage and hotspot context would create false confidence. Depth-first makes the demo useful today and provides a repeatable expansion model.

## Why this should work

Weather apps describe the sky. Disaster dashboards describe the city. Stormwise closes the action gap between them by combining exposure (home and route), vulnerability (terrain and household), hazard (rain and catchment), and timing (before/during/after the event). The product stays useful in calm weather through commute planning and preparedness; escalating conditions unlock alerts and immediate actions.

The wedge is a personal **flood digital twin**: the same storm has different consequences for a high-floor apartment, a ground-floor home, a basement-parked vehicle, and a two-wheeler commute through an underpass.

## What works now

- 60-second, local-first household onboarding in English, Kannada, and Hindi
- Google sign-in through Firebase Authentication
- Server-verified, five-day `HttpOnly` Firebase sessions with recent-login and origin checks
- Private, user-owned profile sync in Firestore; guest mode remains available
- Live Open-Meteo forecast and recent-rain observations
- Terrain sampling from Open-Meteo elevation
- Copernicus GloFAS river-discharge signal
- Real OSRM road routing and segment-level elevation/risk scoring
- MapLibre commute twin with OpenStreetMap/CARTO and NASA GPM IMERG imagery
- Curated Bengaluru flood-hotspot context
- Gemini-backed plan, checklist, and chat APIs with strict Zod output contracts
- Firebase Cloud Messaging subscription and escalation-aware alert engine
- Unit, contract, desktop Playwright, and mobile Playwright coverage

The plan/checklist/chat APIs are implemented; their final product panels and Remotion briefing are the next UI slice. See [scope](docs/SCOPE.md) for the locked product boundary.

## Architecture

```mermaid
flowchart LR
  U["Resident"] --> N["Next.js App Router"]
  N --> A["Firebase Google Auth"]
  N --> R["Risk orchestrator"]
  R --> W["Open-Meteo weather/elevation"]
  R --> F["Copernicus GloFAS"]
  R --> O["OSRM / OpenStreetMap"]
  R --> H["Curated city hotspots"]
  N --> G["Gemini action layer"]
  A --> D["Firestore private profiles + FCM tokens"]
  C["Vercel Cron or scheduled runner"] --> R
  C --> P["Firebase Cloud Messaging"]
  P --> U
```

Runtime boundaries are validated with Zod. External service clients initialize lazily so Vercel builds do not require runtime secrets. Authentication is rechecked inside protected route handlers rather than relying on routing middleware.

## Local setup

Requirements: Node.js 20.9+, pnpm 9+, and a Firebase project.

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

For Google auth and notifications:

1. Create a Firebase web app.
2. In Firebase Authentication, enable Google as a sign-in provider.
3. Add `localhost` and the eventual Vercel/custom domain to Authentication → Authorized domains.
4. Create Firestore in production mode. The browser never writes profiles directly; server routes use Admin credentials.
5. Generate a service-account JSON key and store the entire one-line JSON as `FIREBASE_SERVICE_ACCOUNT`.
6. In Cloud Messaging, create a Web Push certificate and set `NEXT_PUBLIC_FIREBASE_VAPID_KEY`.
7. Copy the remaining web-app identifiers into the matching `NEXT_PUBLIC_FIREBASE_*` variables.

Do not commit `.env.local` or the service-account key.

## Quality gates

```bash
pnpm lint
pnpm test
pnpm build
pnpm test:e2e
```

`test:e2e` runs the critical shell and API contracts in desktop Chromium and a Pixel 7 viewport. The live-risk contract intentionally reaches real upstream providers; it does not intercept or replace responses with mocks.

## Deploy to Vercel

The lowest-friction production path is GitHub → Vercel:

1. Push this repository to GitHub.
2. Import it as a new Vercel project using the Next.js preset.
3. add every variable in `.env.example` to the Production environment (and Preview where appropriate).
4. Deploy, then add the resulting Vercel domain to Firebase Authentication’s authorized domains.
5. Redeploy and verify Google sign-in, profile sync, the live risk endpoint, map tiles, and notifications on an HTTPS device.

`vercel.json` declares one daily alert sweep, which is compatible with Vercel Hobby. For genuinely timely production alerts, move the same protected endpoint to a more frequent scheduler or a Vercel plan that supports sub-daily cron. Any trusted scheduler can call it with `Authorization: Bearer $CRON_SECRET`.

## Evidence and limitations

- No product path substitutes mock weather, routing, satellite, elevation, or discharge data.
- The hotspot file contains hand-curated real locations with approximate area centroids. It is context, not a street-level inundation model.
- NASA imagery is an observational overlay and should not be interpreted as a parcel-level forecast.
- Free public APIs can rate-limit or become temporarily unavailable. Production scale requires provider SLAs, caching, and regional failover.
- Stormwise is decision support, not an emergency authority. Official evacuation orders always take precedence.

More detail: [data provenance](docs/DATA_PROVENANCE.md), [verification plan](docs/VERIFICATION.md), and [hackathon submission brief](docs/HACKATHON_SUBMISSION.md).

## License

No license has been selected yet. Add one before accepting external contributions.
