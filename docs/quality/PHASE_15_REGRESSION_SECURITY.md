# Phase 15 — E2E, Security & UI Regression

## Scope

This phase adds a deterministic end-to-end authentication journey and lightweight frontend regression contracts to the existing Node test suite. It does not claim a browser-driven E2E or pixel-diff system.

## Automated checks

| Area | Automated evidence | Boundary |
|---|---|---|
| Authentication journey | Register → login → HttpOnly cookie → current user → hostile-origin rejection → logout → revoked session | In-memory auth store; not a live PostgreSQL deployment |
| API security | Existing API tests cover allow-listed CORS, security headers, route/method errors and credential-safe provider metadata | Not a penetration test |
| Sandbox | Existing broker tests cover fail-closed behavior, permission gate, bounded inputs/outputs, timeout and redacted audit | External OS isolation runtime is not included |
| MCP | Existing registry tests cover permission checks, argument schema, cancellation, result bounds and handler privacy | No MCP transport or remote host validation |
| Agent orchestration | Existing tests cover dependency validation, permission gaps, bounded retry and cancellation | Sequential in-process plan only |
| UI structure | Required viewport, semantic landmarks, navigation and eight core workspace entries | DOM/source contract, not browser rendering |
| Responsive/accessibility CSS | Checks media-query presence, keyboard focus and reduced-motion rules | Not a WCAG audit or viewport screenshot comparison |

## Dependency audit

The CI workflow runs `npm audit --omit=dev` against the lockfile. A clean audit is a point-in-time advisory result, not proof that the application is secure. Review and update dependencies when advisories change.

## Visual regression status

**NOT IMPLEMENTED:** no Playwright/browser driver or screenshot baseline is present in the repository at this phase's starting point. The new UI tests are structural and CSS-contract checks only. True visual regression requires a pinned browser runtime, deterministic fonts/fixtures, desktop/tablet/mobile baselines, reviewed diffs and artifact retention. Do not label these source checks as screenshot tests.

## Run locally

```bash
npm ci
npm run check
npm run build
npm audit --omit=dev
```

## Release gate

A passing CI run validates only the automated repository checks listed above. Production database isolation, real provider credentials, external sandbox isolation, platform installation, browser screenshot comparison and deployment remain separate verification tasks.
