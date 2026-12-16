# Weather Dashboard — Design System

Status: Horizon (A) approved 2026-12-16. This specification governs implementation. Use both system themes, the system font fallback and original decorative line icons.

## Direction

Combine Scandinavian minimalism with functional weather visualization. Use Apple Weather for information hierarchy and Meteoblue for data presentation, not as templates. Avoid glassmorphism, excessive gradients, nested cards and generic SaaS styling.

## Tokens

Use CSS custom properties as the single source of truth. Approved values:

| Token             | Light   | Dark    |
| ----------------- | ------- | ------- |
| background        | #F5F6F8 | #0F172A |
| surface           | #FFFFFF | #1E293B |
| text              | #172033 | #F1F5F9 |
| muted             | #526174 | #B4C2D4 |
| accent            | #2458C6 | #93C5FD |
| decorative border | #DCE2E9 | #475569 |
| control border    | #64748B | #94A3B8 |
| danger            | #B91C1C | #FCA5A5 |

Validate actual foreground/background combinations, including focus, disabled and hover states. Decorative borders are not sufficient for identifying controls. Use semantic tokens rather than hard-coded component colors.

- Typography: Manrope for headings, Inter for body, system sans-serif fallback. Prefer existing fonts if suitable; avoid unnecessary requests.
- Body: 16px (1rem); metadata: 14px; section headings: 20–24px; temperature: fluid 48–96px. Use tabular numerals for aligned weather readings.
- Spacing: 4, 8, 12, 16, 24, 32, 48px (express in rem where appropriate).
- Radius: 8–12px; shadows minimal; content maximum width: 1280px.
- Motion: 150–250ms, nonessential; disable under reduced-motion preferences.
- Controls: aim for 44px minimum touch area; use clear focus outlines with offset.

## Layout

Mobile first: search, current conditions, hourly forecast if supported, five-day forecast, secondary metrics, attribution. Keep severe alerts prominent when supported. Desktop may group current conditions and metrics side by side. Preserve logical DOM and keyboard order. Suggested breakpoints: 640, 1024, 1280px; adjust to content. No page-level horizontal overflow at 320 CSS px.

## Components

| Component             | Specification                                                                                            |
| --------------------- | -------------------------------------------------------------------------------------------------------- |
| Header/search         | Visible label, native form, clear submit action; keyboard-operable suggestions if present                |
| Current conditions    | Location, timestamp, temperature with units, condition text, supported high/low and feels-like values    |
| Forecast              | Chronological rows or grid, explicit dates, units, condition labels; avoid color-only temperature ranges |
| Metrics               | Consistent label/value pairs; render only supported values                                               |
| Charts (if supported) | Labeled axes, units, text or table alternative; no hover-only values                                     |
| Status                | Loading, empty, stale and error messages; retry when appropriate                                         |
| Alerts (if supported) | Severity text, relevant time and action; do not rely on color                                            |
| Attribution           | Preserve provider-required links and text                                                                |

## Review gate

Design owner proposes 2–3 original concepts with mobile and desktop views. Include token choices and component states. Obtain approval before implementation. Record approved changes here; all agents consume the same tokens.

## Concept review · 2026-12-16 · Horizon selected

These static studies use the same [London test data](../tests/e2e/mock.js), system sans-serif fallback, proposed palette, 12px surfaces and original decorative line icons. Each pairs a 1140px desktop with a 375px phone. Both would follow system light and dark settings. The palette shown illustrates one appearance per board. The boards isolate the forecast layout. The implementation retains a visible status line, focus outlines and inline error guidance.

### A · Horizon

![Horizon desktop and phone showing full-width hours and a centered mobile reading](concepts/horizon.png)

Current conditions and metrics share a desktop row. Eight hours span the next row above aligned daily readings. Center the phone summary and move metrics below daily rows. Recommended for the extra room for condition text and a consistent reading sequence. Later days sit lower on desktop.

### B · Station

![Station desktop and phone showing a current conditions column beside forecasts and a compact mobile summary](concepts/station.png)

Place current conditions and metrics at left, with hours and days at right. On mobile keep the city and temperature left-aligned beside the symbol. More days fit higher on desktop. Allow the hourly strip to scroll sooner for long labels and increased text size.

### Approved shared behavior

- Start with welcome copy and a labeled city form. Stack controls when space runs out. Show a visible offset focus ring in both themes.
- Reserve a status area below search for loading and completion. Retain previous results with explicit stale guidance. Use native location buttons for multiple matches.
- Associate invalid and unknown city guidance with the field. Keep the alert and Retry on request failure. Keep focus restoration when a choice or Retry disappears.
- Label the local time “Updated”. Keep condition text beside decorative icons, missing readings as “Unavailable”, and a named keyboard-scrollable hourly list. Derive day count from results. Keep provider credit last.
- Keep the existing place label intact when structured parts are unavailable. The two-line city treatment is illustrative. Do not split arbitrary labels on commas or change the data contract.

Horizon uses a 60rem desktop grid threshold and a stacked form at 21rem and below. The complete provider label wraps as one heading. Keep the 44px attribution target and static SVG icons. No external fonts or animations are needed. Station remains an archived alternative.
