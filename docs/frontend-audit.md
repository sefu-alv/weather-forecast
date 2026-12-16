# Frontend audit

Audited 2026-12-16 by the coordinator with Architecture/Security, Accessibility/QA and UI/UX. Source of truth is local `styling` at `5294517` in [weather-forecast](https://github.com/sefu-alv/weather-forecast). The five supplied worksheets were untracked. Documentation branch `docs/frontend-discovery` starts at that same revision. No application edits. [QA evidence and setup](qa-report.md) · [Implementation gates](refactor-plan.md).

## Baseline captures

Full-page Chromium captures of the [synthetic London fixture](../tests/e2e/mock.js) after successful search, 900px viewport height. [320 dark](baseline/320.png) · [375](baseline/375.png) · [768](baseline/768.png) · [1024](baseline/1024.png) · [1440](baseline/1440.png). Document width matched each viewport. Horizontal scroll is confined to hours in the tested layout.

## Inventory and preservation contract

- Root AGENTS.md defines the roles and review gates. No extra local definitions in .agents or .codex. Reviewed PLAN.md, README, draft PR, template, workflow and five specifications. The historical jQuery/Bootstrap/AccuWeather description predates this branch.
- Vite 8 bundles index.html, native modules and src/styles/main.css. npm lock v3, seven direct dev dependencies, no declared runtime packages. No tracked node_modules or OS artifacts found in the inventory. No framework migration needed.
- index.html:15–47 and src/main.js:5–63 own a labeled search, skip link, polite status, alert, Retry, native choices, results and attribution. Preserve IDs and the empty results container that controls welcome visibility. No saved searches, geolocation, autocomplete, charts or alerts. System theme follows CSS.
- src/query.js and src/state.js trim input, require a Unicode letter and cap length at 100 JS string units. Empty/invalid and no matches give distinct guidance. Edits abort requests. New searches win even if an old response settles later. One match proceeds automatically. Multiple matches offer buttons and selection restores input focus. Retry repeats the failed query or selection. Keep the last successful view with a warning during subsequent loading, selection or failure.
- src/api.js:1–59 requests same-origin GET api/locations?q=… then api/forecast/{numeric ID}, under /weather-forecast/. Up to ten matches use name, region and country. Preserve ten-second client timeout, cancellation, HTTP and JSON checks, rate-limit and offline guidance. server/gateway.js restricts upstream routes to WeatherAPI over HTTPS, holds credentials server-side, caches for five minutes and limits upstream calls to 30/minute per process.
- src/api.js:64–129 and src/ui/render.js map location timezone and local epoch, current observation time, condition text, °F, humidity %, wind mph and precipitation in inches. Show up to eight future hours in provider order, then up to five local calendar days with conditions and explicit High/Low. Default server request is three days. Preserve zero, “Unavailable”, textContent, decorative hidden emoji and keyboard-scrollable named region. Keep the WeatherAPI.com link. The fixture contains both search and forecast payloads without credentials.
- CSS uses custom properties, flex/grid, 24/56rem media queries and container queries. Shared selectors group controls and forecast rows. The welcome layout relies on body:has and :empty. No duplicate framework stylesheet. Keep selector dependencies in mind when moving metrics.
- Local build totaled 13.08 kB before compression across three assets. Two mocked requests followed. See QA for limits. [Existing Pages URL](https://sefu-alv.github.io/weather-forecast/) and remote settings were not verified. CI checks PRs and main, with validated main artifact deployment conditional on WEATHER_RELEASE_ENABLED.

## Open findings

| ID / severity / owner        | Evidence and reproduction                                                                                                        | Expected, observed and proposed action                                                                                                                                             |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| H1 high · DevOps             | vite.config.js:5–35, src/api.js:3, .github/workflows/ci.yml:51–58. Compare dist contents with requested API paths.               | Search requires Node routes. Pages artifact contains only static assets. Hold release pending approved gateway hosting and live smoke test. No claim about current public service. |
| H2 high · owner/Security     | README security section and PLAN.md record two historical keys in assests/script/script.js. Review revocation records privately. | Retirement unconfirmed. Confirm both revoked and review usage before release. Historical report only, no credential tested or reproduced.                                          |
| D1 medium · Architecture     | src/api.js:75–79. Set every fixture day.hour to [] and call normalize.                                                           | Current and daily data remain valid but normalization throws “Incomplete weather response” before the empty hourly fallback. Seek separate approval to retain valid sections.      |
| D2 low · Architecture        | src/api.js:113–119. Set first fixture date to 2026-02-30.                                                                        | Invalid date renders Mon, Mar 2. Propose calendar round-trip validation with a regression test separately.                                                                         |
| U1 low · UI/UX               | src/ui/render.js:90 and 375 capture. Search London.                                                                              | Observation time lacks context. Prefix with “Updated” and keep zone.                                                                                                               |
| U2 low · Architecture/UI     | src/api.js:25–28. Return 503 after success.                                                                                      | Visitor sees server key setup instructions. Offer service guidance, retain retry and stale warning, keep setup in docs.                                                            |
| U3 low · UI/UX               | src/styles/main.css:1–36,231–308 and src/ui/render.js:91–108. Compare 375 capture to proposal.                                   | Current 20px radii, layered surfaces and early metrics differ from proposed flatter 8–12px surfaces and metrics after daily on mobile. Design decision pending.                    |
| Q1 medium · Accessibility/QA | tests/e2e/dashboard.spec.js:41–78. Inspect retry, hourly focus and root font simulation.                                         | Add repeatable Tab and Space coverage and perform manual zoom and assistive technology checks. Supplemental probes in QA cover only part of the gap.                               |

All findings remain open. H1 and H2 gate release. D1, D2 and service-message changes are separate decisions from styling. No fixes or deployment attempted.

### U4 · Low · UI/UX · Open

In [Chromium at 375px](baseline/375.png), inspect the current condition and rain row. Some emoji from src/ui/render.js:15–31 render as missing glyphs with the available Linux fonts. Text descriptions remain readable. Propose original decorative line icons with text retained, then verify both themes across browsers.

## Horizon retest

The register above records the historical baseline. U1, U3 and U4 were addressed in the approved implementation. Q1 gained automated keyboard coverage and remains partially open. H1, H2, D1, D2 and U2 remain open. See [verification and screenshots](qa-report.md).
