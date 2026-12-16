# Frontend Refactor Plan

Status: Proposed. Existing repository instructions and orchestration rules take precedence over this suggested task allocation.

## Scope

Modernize presentation, responsive behavior and accessibility while preserving weather data integrations and existing functionality. No framework migration, provider change or new feature without approval.

## Responsibilities

Map these responsibilities onto existing agents; do not create a parallel workflow.

- Orchestrator: scope, dependencies, approvals, file ownership and integration.
- Design: concepts, approved tokens, component specifications.
- Frontend: semantic markup, reusable CSS, responsive behavior and necessary UI event wiring.
- Accessibility: early design review and independent implementation review.
- QA: regression, responsive, accessibility and performance evidence.

## Phases

| Phase           | Deliverable                                                        | Gate                  |
| --------------- | ------------------------------------------------------------------ | --------------------- |
| 1 Audit         | Completed frontend-audit.md and baseline                           | Scope approved        |
| 2 Design        | 2–3 concepts, mobile/desktop layouts, updated design-system.md     | User approves concept |
| 3 Foundation    | Tokens, base styles, layout primitives                             | Design review         |
| 4 Components    | Search, current conditions, forecast, supported metrics and states | Functional review     |
| 5 Accessibility | Fixes and documented manual/automated checks                       | Accessibility review  |
| 6 Integration   | QA report, final screenshots, regression results                   | Release approval      |

## Coordination

Assign one writer per file at a time; parallelize independent reviews and nonoverlapping implementation. Each handoff records changed files, decisions, test commands/results, blockers and remaining tasks. Use small reviewable commits and follow existing branch conventions. Do not overwrite unrelated work.

## Implementation rules

Inspect current markup and JS selectors before changing DOM structure. Preserve API contracts, units, date/time semantics, provider attribution and error handling. Reuse existing dependencies where appropriate; remove obsolete styles only after checking usage. Never introduce secrets into frontend code or logs. Keep presentation separate from fetching and transformation logic.

## Definition of done

Approved design implemented; existing flows preserved; responsive and accessibility acceptance criteria tested; no unresolved critical/high regressions; dependencies justified; known limitations recorded. Do not deploy or merge without following existing approval rules.

## Discovery handoff · 2026-12-16

Phases 1 and 2 have [baseline evidence](qa-report.md) and [concepts for review](design-system.md). The owner approved Horizon (A) on 2026-12-16. Implementation proceeds on feat/horizon-dashboard, based on fd52e43 including local main. Use the existing AGENTS.md roles and isolated short-lived branches. This review targets styling at 5294517. Before implementation reconcile the approved baseline with updated main and retest any differences.

| Existing role                          | Owned files and next gate                                                                                                                                                                 |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Coordinator / tech lead                | docs/frontend-audit.md and docs/refactor-plan.md, branch integration, scope decisions and approval record. Confirm layout, icon choice and content changes before opening implementation. |
| UI/UX                                  | docs/concepts and proposed design decisions in docs/design-system.md with coordinator sign-off. After approval own src/styles/main.css, index.html and src/ui/render.js in sequence.      |
| Architecture / refactoring             | Review selector contract first. Own src/main.js only if event wiring needs changes. Keep src/api.js, src/state.js and gateway behavior frozen. Separate approval for D1, D2 and U2.       |
| Accessibility                          | docs/accessibility.md review, keyboard, contrast, text and assistive technology checks. Return fixes to current file owner.                                                               |
| QA / testing                           | tests/e2e, tests/unit and docs/qa-report.md after handoff. Repeat original matrix and add partial, stale, long-label and keyboard regression cases.                                       |
| Security and DevOps                    | Review same-origin policy, credential retirement, hosting and validation gates. No workflow or infrastructure changes authorized.                                                         |
| Documentation and independent reviewer | Documentation updates README and screenshots after integration. Independent reviewer checks final diff, acceptance evidence and unresolved risks read-only.                               |

1. After approval, record chosen layout and tokens in design-system.md. Implement CSS variables and base styles on a branch such as `style/dashboard-foundation`. Review both themes, focus and contrast before component work.
2. On the integrated foundation, update presentation in `feat/responsive-forecast`. Retain DOM hooks, real provider labels and dynamic counts. Inspect welcome, loading, selection, success, error, retry and stale states. Verify short and long labels at all five widths.
3. QA and Accessibility verify integrated work independently. Recheck lint, formatting, tests, build, axe, keyboard, zoom and screenshots. Send defects back to file owners and retest before review.
4. Update docs with actual evidence. Obtain separate release authorization after security and hosting gates. No push, merge or deployment is included in design approval.

## Integrated status · 2026-12-16

Horizon foundation and components implemented locally. UI/UX supplied original icons, QA expanded browser coverage and the coordinator integrated markup, CSS, renderer and documentation. Independent review found no blocking source regression. Combined duplicate daily selectors and retained text-only fallback for unrecognized conditions. The data model has no day/night flag, so Clear does not assume a moon. See the [QA handoff](qa-report.md) for remaining manual checks and release blockers. No provider, gateway or workflow changes.
