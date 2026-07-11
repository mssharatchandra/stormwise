# Verification plan

## Release gates

All four commands must pass from a clean checkout:

```bash
pnpm lint
pnpm test
pnpm build
pnpm test:e2e
```

## Automated coverage

### Unit and contract tests

- Risk score monotonicity and boundary thresholds
- Monsoon phase transitions
- Hotspot distance calculations
- Route dip and segment scoring
- Coordinate and schema rejection
- Recent-login window and origin checks

### Playwright

- Desktop Chromium product shell and onboarding accessibility
- Pixel 7 viewport product shell and onboarding accessibility
- Anonymous session returns no invented identity
- Live Bengaluru endpoint returns current timestamps, 24 hourly points, terrain, discharge, and a valid risk level

### Build checks

- Strict TypeScript with unchecked-index protection
- Next.js production compilation and route generation
- Runtime SDKs initialize lazily when secrets are absent
- Home route remains dynamic because it reads the secure session cookie

## Manual pre-demo matrix

| Flow | Desktop | Android | iPhone | Expected evidence |
|---|---:|---:|---:|---|
| Fresh guest onboarding | ✓ | ✓ | ✓ | Profile persists after reload |
| Google sign-in | ✓ | ✓ | ✓ | Firebase user exists; HttpOnly cookie set |
| Profile sync | ✓ | ✓ | ✓ | Same profile appears on second device/account session |
| Home risk | ✓ | ✓ | ✓ | Timestamp and data dimensions visible |
| Commute route | ✓ | ✓ | ✓ | Route, dips, hotspots, and satellite toggle render |
| Notification opt-in | ✓ | ✓ | limited on iOS | FCM token stored with authenticated UID |
| High-risk alert | ✓ | ✓ | ✓ | One notification on escalation; no duplicate spam |
| Language switch | ✓ | ✓ | ✓ | Chrome changes; profile locale persists |
| Provider failure | ✓ | ✓ | ✓ | Clear error/retry; no fabricated substitute |

## Authentication verification

1. Attempt profile and notification writes without a cookie: expect `401`.
2. Complete Google popup: expect the client token to be exchanged and browser Firebase state cleared.
3. Inspect the session cookie: `HttpOnly`, `SameSite=Lax`, `Secure` in production, five-day maximum.
4. Replay an ID token with `auth_time` older than five minutes: expect `401`.
5. Send a cross-origin session mutation: expect `403`.
6. Sign out: expect cookie deletion and local guest access to remain usable.

## Live-data verification

- Compare rain totals with the direct Open-Meteo response for the same coordinates/time.
- Compare one route with OSRM and inspect geometry endpoints.
- Open NASA GIBS tile requests in network tools; ensure successful imagery without app-hosted substitutes.
- Record upstream response timestamps and attribution in the demo evidence pack.
- Test a known low/high synthetic engine fixture only in unit tests; never expose fixtures as production observations.

## Alert verification

Use a dedicated test Firebase project and device. Store a real FCM token, invoke `/api/alerts/check` with the cron bearer secret, and capture delivery. To test escalation deterministically without altering production observations, test the latch in a staging project or unit boundary—not by injecting a fake live API response into the demo.

## Jury-day runbook

1. Verify production deployment and `/api/risk` 60 minutes before judging.
2. Confirm Firebase/Google authorized domains and one test sign-in.
3. Warm the live risk and commute endpoints for the selected demo route.
4. Keep one authenticated desktop and one mobile session ready.
5. Prepare a screen recording only as operational fallback; present the live link first.
6. If an upstream provider fails, show the explicit degradation state and data provenance rather than claiming live data.
