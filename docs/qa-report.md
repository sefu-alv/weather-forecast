# QA report · pre-design baseline

2026-12-16 · Coordinator with Accessibility/QA review · styling 5294517. [Audit and issue register](frontend-audit.md). No approved design or post-change comparison yet.

## Reproduction

Isolated git archive of the commit, Ubuntu 26.04.1 x64, Node 24.24.0, npm 9.2.0, Vite 8.4.4, Playwright 1.66.0 and headless Chromium 160.0.8195.19. System npm differs from Node's bundled version. Used cached packages, local browser libraries and loopback preview. No key or live forecast required.

| Command                             | Result                                                                                                                                     |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| npm ci --offline --no-audit         | Passed, 101 packages                                                                                                                       |
| npm audit                           | 0 reported vulnerabilities                                                                                                                 |
| npm run lint / npm run format:check | Passed on baseline. Temporary capture script initially caused a format warning. Removed it from check scope and reran on the clean source. |
| npm test                            | 4 files passed. node --test --test-isolation=none tests/unit/*.test.js confirmed 9 cases passed                                            |
| npm run build                       | Passed under /weather-forecast/                                                                                                            |
| npm run test:e2e                    | 4 passed after loopback permission and runtime setup. Initial sandbox preview failed to start.                                             |

## Test matrix

Evidence covers [browser scenarios](../tests/e2e/dashboard.spec.js), [fixtures](../tests/e2e/mock.js), [unit cases](../tests/unit/) and supplemental one-off probes recorded here. Screenshot widths link to full-page captures. Expected behavior is in the audit contract and [accessibility criteria](accessibility.md).

| ID  | Result                      | Steps and actual evidence                                                                                                                                                                                                                                  |
| --- | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F01 | Pass                        | Submit London with Enter. 72°F, partly cloudy, 54%, 8 mph, 0 in. [Desktop](baseline/1440.png)                                                                                                                                                              |
| F02 | Pass                        | Submit blank then Unknown. Alert populated, no cities message for Unknown.                                                                                                                                                                                 |
| F03 | Pass with U2                | Abort lookup, Retry recovers. Intercept next lookup with 503. Stale warning and previous results retained alongside operator guidance.                                                                                                                     |
| F04 | Partial · D1                | Delete current.wind_mph. Chromium displays Wind Unavailable and preserves 0 in. Removing all hours rejects otherwise useful data.                                                                                                                          |
| F05 | Pass                        | Unit test resolves Rome after Tokyo. Only Tokyo publishes. Editing Paris while loading clears busy state in browser.                                                                                                                                       |
| F06 | Partial · D2                | Local 2 PM first hour, June 15 high 76°F low 59°F, 8 hours and 5 days. Midnight transition unit test passes. Provider href verified. Impossible date rolls forward.                                                                                        |
| F07 | Pass                        | Tab through Ontario and UK matches. Enter chooses UK, restores city focus and renders 3 supplied days.                                                                                                                                                     |
| R01 | Pass                        | [320 dark](baseline/320.png) and [375 light](baseline/375.png) document widths equal viewport widths.                                                                                                                                                      |
| R02 | Pass                        | Same width check at [768](baseline/768.png), [1024](baseline/1024.png), [1440](baseline/1440.png). ArrowRight scrolls hours at 568×320.                                                                                                                    |
| A01 | Partial · Q1                | 320×640 Tab sequence skip, city, Search, Retry after aborted request. Space restores city focus. Tab twice to hours, then provider. Shift+Tab returns to hours. Solid computed outlines. Full manual visibility review pending.                            |
| A02 | Not run                     | NVDA/VoiceOver announcements require manual review.                                                                                                                                                                                                        |
| A03 | Partial                     | Calculated light/dark ratios for button text 7.01/8.74, input border against surface 4.76/6.15 and muted on sky 6.03/8.10. Full gradients, placeholders and focus pending.                                                                                 |
| A04 | Partial                     | E2E 200% root size at 320 stacks range below conditions. Separate 320 probe with 1.5 line height, 2em paragraph spacing, .12em letter and .16em word spacing kept page width 320. Real browser zoom and visual clipping review pending.                    |
| A05 | Pass in sample              | Reduced motion emulated. document.getAnimations() returned zero on results.                                                                                                                                                                                |
| A06 | Pass in sample              | axe reported no tagged violations on initial, unknown, choices, dark 320 and light 1440 results.                                                                                                                                                           |
| A07 | Partial                     | At 320 city 46px tall, Search and Retry 44px. Provider link 16px tall. Verify spacing exception or enlarge before release.                                                                                                                                 |
| V01 | Pending approval            | Five captures reviewed. Some weather emoji appear as missing glyph boxes in Linux Chromium, especially partly cloudy and rain. Condition text remains. See U4.                                                                                             |
| P01 | Baseline                    | HTML/CSS/JS 1.56/4.82/6.70 kB, gzip 0.72/1.87/3.01 kB. Three local asset requests including document plus two mocked GETs. LayoutShift observer sum excluding recent input was 0 during one immediate search and resize sweep. No field performance claim. |
| D01 | Local pass, release blocked | Preview assets loaded at project base. H1/H2 unresolved. Live hosting, remote settings, hosted CI, secret scan and cross-browser runs not verified.                                                                                                        |

Charts, weather alerts, autocomplete and theme switch controls are absent and out of scope. No WCAG conformance claim. Release remains on hold. Re-run this matrix against the approved implementation and attach comparable screenshots and issue retests.

## Horizon implementation · 2026-12-16

On feat/horizon-dashboard after approval d4def59, using the same pinned Node, Linux Chromium, fixtures and project base as above. [320 dark](horizon/320.png) · [375](horizon/375.png) · [768](horizon/768.png) · [1024](horizon/1024.png) · [1440](horizon/1440.png). All five screenshots visually reviewed.

- Clean isolated lockfile install (npm ci --offline --no-audit), lint, formatting, unit tests (9 cases in four files), build and Chromium (5/5) passed. Baseline npm audit found zero vulnerabilities. Dependencies unchanged.
- F01–F03 and F05–F07 passed for the tested flows including keyboard selection, retry with Space, cancellation, stale warnings, three and five days. F04 verified a missing wind reading and zero precipitation with a long city name at 320. D1/D2 and U2 are unchanged.
- R01/R02 and V01 passed in sampled layouts. No page overflow at 320, 375, 768, 1024, 1140 or 1440. Verified metrics after daily on phones and beside current at 1140. Screenshots show the complete location string and live status. U1/U3/U4 addressed. Unknown icon descriptions including Clear retain text alone.
- A01/A04/A06 automated coverage passed for Tab and Shift+Tab, Enter, Space, ArrowRight, 200% root text reflow and axe on initial, unknown, choices and both result themes at 320 and 1440. A07 search target checks passed. Reduced motion emulated. Q1 remains open for manual checks including screen reader, actual zoom, spacing, focus appearance, full contrast and touch review.
- P01 build HTML/CSS/JS 1.99/5.22/7.91 kB, combined gzip 6.31 kB versus 5.60 baseline. No new network dependencies. Layout shifts not remeasured.
- D01 local preview passed. No hosted CI, live API, Firefox/WebKit, fresh secret scan or production deployment verification. Hold release for H1/H2, remaining manual checks and owner authorization.
