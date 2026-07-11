# Data provenance

| Signal | Runtime source | Purpose | Known limitation |
|---|---|---|---|
| Forecast/current/recent rain | Open-Meteo Forecast API | Temporal hazard and rainfall load | Forecast uncertainty; public-service availability |
| Elevation | Open-Meteo Elevation API | Relative low-point and route-dip scoring | Terrain resolution is not curb/drain resolution |
| River discharge | Copernicus GloFAS via Open-Meteo Flood API | Catchment saturation proxy | Nearest modeled river cell may not represent urban drains |
| Road geometry | OSRM public demo server, OpenStreetMap graph | Real commute path | Public demo server has no production SLA |
| Base map | CARTO raster, OpenStreetMap contributors | Geographic context | Visual layer, not hazard evidence |
| Satellite precipitation | NASA GPM IMERG via GIBS WMTS | Observed precipitation context | Latency/resolution; not a street forecast |
| Flood hotspots | Curated Bengaluru records in `src/lib/risk/hotspots.ts` | Known exposure prior | Approximate centroids; records must be periodically re-audited |
| Household context | User-provided | Vulnerability/action personalization | Self-reported and intentionally minimal |
| Generated guidance | Google Gemini | Convert validated facts into understandable actions | Must remain bounded by supplied facts and safety prompt |

Every HTTP and model boundary is parsed or assembled into typed contracts. The composite score is deterministic; the language model does not calculate risk.

## Expansion rule

A new city is not considered supported until its official warning sources, emergency numbers, historical flood points, hydrological proxies, language review, and calibration cases are documented and tested. When no trustworthy signal exists, the UI must say so rather than substituting a generated value.
