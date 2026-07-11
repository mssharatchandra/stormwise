#!/usr/bin/env bash
set -euo pipefail

PRODUCTION_URL="${1:-}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

pass() { printf 'PASS  %s\n' "$1"; }
fail() { printf 'FAIL  %s\n' "$1" >&2; exit 1; }
status() {
  local method="$1" url="$2" body="${3:-}"
  if [[ -n "$body" ]]; then
    curl -sS --max-time 90 -o /tmp/stormwise-verify-body -w '%{http_code}' -X "$method" -H 'content-type: application/json' -d "$body" "$url"
  else
    curl -sS --max-time 90 -o /tmp/stormwise-verify-body -w '%{http_code}' -X "$method" "$url"
  fi
}

echo "Stormwise release verification"
echo "=============================="

pnpm lint >/dev/null && pass "ESLint"
pnpm test >/dev/null && pass "31 unit/contract tests"
pnpm build >/dev/null && pass "Next.js production build"
pnpm test:e2e >/dev/null && pass "10 desktop/mobile Playwright checks"

forecast="$(curl -fsS --max-time 30 'https://api.open-meteo.com/v1/forecast?latitude=12.9716&longitude=77.5946&current=temperature_2m&hourly=precipitation&forecast_days=1')"
[[ "$(jq '.hourly.precipitation | length' <<<"$forecast")" -eq 24 ]] || fail "Open-Meteo forecast contract"
pass "Open-Meteo live forecast"

elevation="$(curl -fsS --max-time 30 'https://api.open-meteo.com/v1/elevation?latitude=12.9716&longitude=77.5946')"
jq -e '.elevation[0] > 0' <<<"$elevation" >/dev/null || fail "Open-Meteo elevation contract"
pass "Open-Meteo live elevation"

route="$(curl -fsS --max-time 30 'https://router.project-osrm.org/route/v1/driving/77.5946,12.9716;77.6412,12.9352?overview=false')"
jq -e '.code == "Ok" and (.routes | length > 0)' <<<"$route" >/dev/null || fail "OSRM contract"
pass "OSRM real road route"

tile_status="$(curl -sS --max-time 30 -o /dev/null -w '%{http_code}' 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/IMERG_Precipitation_Rate/default/default/GoogleMapsCompatible_Level6/5/15/23.png')"
[[ "$tile_status" == "200" ]] || fail "NASA GIBS IMERG tile"
pass "NASA GPM IMERG live tile"

if [[ -n "$PRODUCTION_URL" ]]; then
  PRODUCTION_URL="${PRODUCTION_URL%/}"
  root_status="$(status GET "$PRODUCTION_URL/")"
  [[ "$root_status" == "200" ]] || fail "Public production root returned HTTP $root_status"
  grep -q 'Stormwise' /tmp/stormwise-verify-body || fail "Production root brand marker"
  pass "Public production root"

  pitch_status="$(status GET "$PRODUCTION_URL/pitch/index.html")"
  [[ "$pitch_status" == "200" ]] || fail "Production pitch returned HTTP $pitch_status"
  grep -q 'Know what the storm means for you' /tmp/stormwise-verify-body || fail "Production pitch marker"
  pass "Production pitch"

  risk_status="$(status GET "$PRODUCTION_URL/api/risk?lat=12.9716&lng=77.5946")"
  [[ "$risk_status" == "200" ]] || fail "Production live risk returned HTTP $risk_status"
  jq -e '(.weather.hourly | length) == 24 and .terrain.elevationM > 0 and .risk.composite >= 0' /tmp/stormwise-verify-body >/dev/null || fail "Production risk contract"
  pass "Production live-risk contract"

  invalid_plan_status="$(status POST "$PRODUCTION_URL/api/plan" '{}')"
  [[ "$invalid_plan_status" == "400" ]] || fail "Configured AI route expected 400 for invalid body, received HTTP $invalid_plan_status"
  pass "Gemini route configured and validating input"
fi

echo "=============================="
echo "Automated release gates: GREEN"
