# Accessibility Specification

Target: WCAG 2.2 Level AA. Reference: https://www.w3.org/TR/WCAG22/
Status: Partial baseline evidence in [QA report](qa-report.md). Manual checks remain open. Conformance has not been established.

## Acceptance criteria

| Area          | Requirement                                                                  | WCAG reference       |
| ------------- | ---------------------------------------------------------------------------- | -------------------- |
| Contrast      | Normal text 4.5:1; large text 3:1; applicable controls/graphics 3:1          | 1.4.3, 1.4.11        |
| Color         | Meaning not conveyed by color alone                                          | 1.4.1                |
| Resize/reflow | 200% text resize; reflow at 320 CSS px subject to standard exceptions        | 1.4.4, 1.4.10        |
| Text spacing  | No loss with WCAG text-spacing overrides                                     | 1.4.12               |
| Keyboard      | All functionality keyboard-operable; no traps                                | 2.1.1, 2.1.2         |
| Focus         | Logical order, visible focus, not entirely obscured                          | 2.4.3, 2.4.7, 2.4.11 |
| Targets       | Aim for 44×44 CSS px; AA requires 24×24 or applicable exception              | 2.5.8                |
| Semantics     | Native controls, labels, landmarks, meaningful headings and accessible names | 1.3.1, 2.4.6, 4.1.2  |
| Status        | Programmatically available status messages without unnecessary focus changes | 4.1.3                |
| Alternatives  | Meaningful images and charts have equivalent text/data                       | 1.1.1                |
| Errors        | Identify errors and provide correction guidance where applicable             | 3.3.1, 3.3.2, 3.3.3  |

## Weather-specific behavior

- Show condition descriptions and temperature units; distinguish high and low explicitly.
- Decorative icons adjacent to equivalent text should be hidden from assistive technology.
- Announce completed searches and errors using appropriate live regions; avoid announcing every changing metric.
- Keep search input labeled; if autocomplete exists, implement and test the appropriate accessible combobox pattern.
- Provide chart data in an accessible table or equivalent text; tooltips cannot be the only source of information.
- Provide explicit severity labels for supported alerts; keep attribution accessible.
- Respect prefers-reduced-motion; avoid flashing and unnecessary animation.
- Include a skip link, document language and meaningful page title.

## Verification

Run axe-core or equivalent across representative states and themes. Manually test Tab/Shift+Tab, Enter, Space, Escape where applicable; screen reader (NVDA or VoiceOver); 200% text resize; 400% browser zoom at a suitable desktop viewport; 320px reflow; contrast; touch targets; text-spacing overrides and reduced motion. Test actual supported features, not hypothetical ones.

Record criterion, environment, steps, expected/actual, pass/fail/not applicable, evidence and issue ID in qa-report.md. Automated results alone do not establish WCAG conformance. Document any untested criteria or exceptions with justification.

## Horizon verification

[Integrated results](qa-report.md#horizon-implementation--2026-12-16) document keyboard regression tests and both color schemes. Decorative SVGs are hidden from assistive technology, with the condition retained in text. The provider link has a minimum 44px height. Manual assistive technology, zoom, spacing and contrast review remain outstanding.
