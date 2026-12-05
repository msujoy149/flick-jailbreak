# Repository Cleanup and Architecture Audit

**Baseline main:** `3aececc91e6fa4fe4c62964f788b09337cee2666`  
**Audit date:** 2026-12-05  
**Branch:** `feat/command-center-finalization-2026-12`  
**Status:** PASS — automated repository, dependency and package checks passed on post-merge main `8e1d0fd6c5276ed9039c4600d660985b8e0e6405`.

## Executive result

The repository is being simplified around a portable-first product without deleting useful optional capabilities. The default static Command Center and seven-target package workflow remain independent of hosting, a database and provider credentials. The API server, AI provider gateway, authentication, account-backed conversation/memory features and PostgreSQL store are retained as an optional extension because the current Settings/chat experience and isolated tests consume them.

## Canonical source-of-truth decisions

| Area | Canonical source | Cleanup decision |
|---|---|---|
| Baseline skill metadata | `skills/registry.json` | Exactly 19 immutable baseline IDs, FSK-001–FSK-019 |
| Additional skill ideas | `skills/proposals.json` | 60 proposals remain explicitly unimplemented and are excluded from the baseline package count |
| Skill instructions | `skills/FSK-xxx/SKILL.md` | One canonical Markdown source per baseline skill |
| Master profile | `FLICK_JAILBREAK_MASTER.md` | One canonical profile; only `@jailbreak` and `@flickjailbreak` |
| Platform adapters | `platforms/` and `scripts/build-platform-skills.mjs` | Exactly seven approved targets; generated exports derive from canonical sources |
| Frontend source | `index.html`, `src/main.js`, `src/catalog.js`, `src/styles.css` | Static application build; skill source files copied to `dist/skills/` |

## Dependency and runtime findings

- `package.json` declares no regular runtime dependencies and no development dependencies for the portable product.
- `pg` remains an optional peer dependency for the PostgreSQL server extension only.
- `npm run build` builds the static Command Center and includes the canonical skill sources required by the UI.
- `npm run build:portable` generates the seven platform packages without requiring a deployed API, PostgreSQL, provider keys or Cloudflare/Vercel hosting.
- The portable build scripts do not import `backend/`, `database/` or `ai/`.
- The optional server extension remains subject to its own authentication, API and database tests. It is not a prerequisite for local Command Center or package generation.

## Code and documentation cleanup

- Baseline skill definitions were removed from the UI's duplicate catalogue and now derive from the canonical registry.
- The 60 additional ideas were separated into `skills/proposals.json`; they are not displayed or packaged as implemented skills.
- The static build now ships the actual skill files so the Command Center can load and copy complete canonical instructions rather than shortened summaries.
- Platform documentation now distinguishes package integrity from live account import and activation.
- Terms and platform documentation use the seven approved product names.
- A repository hygiene script checks secret-like patterns, canonical skill IDs, proposal separation, platform allowlist, package manifest, approved aliases and local Markdown links.
- Application CI now runs a runtime dependency audit.

## Retained optional systems

| Component | Decision | Evidence / rationale |
|---|---|---|
| `backend/` | Retain as optional | Authenticated AI chat and account-backed workspace endpoints consume it |
| `ai/` | Retain as optional | Provider adapters and gateway are called only by the optional server |
| `database/` | Retain as optional | PostgreSQL migrations/runtime are used only by the optional server extension |
| `pg` | Optional peer dependency | Not installed or required by portable builds |
| Conversation and memory modules | Retain as optional | User-account features with separate API tests; not required for portable package use |

Deleting these modules would remove existing optional features and would not improve the portable package dependency graph. The accepted architecture decision is recorded in `docs/architecture/ADR-001-portable-first-optional-backend.md`.

## Pull request and branch disposition

- PR #46 is the active finalization candidate and consolidates the updated UI, canonical skill workflow, evaluation fixtures, platform package checks and browser acceptance suite.
- PR #44 has an earlier browser suite and should not be merged over the updated PR #46 implementation.
- Legacy PRs #26–#36 contain independent or stacked memory, provider, agent, sandbox and MCP work. They were not merged or closed automatically; each needs ancestry and scope review before disposition.
- No branch history was rewritten and no user branch was deleted.

## Cleanup verification evidence

- Repository hygiene: PASS — 111 text files inspected; 19 canonical skills, 60 separate proposals, two approved aliases and seven platform targets verified; no detected secret patterns or forbidden production alias.
- Local Markdown link scan: PASS — no broken relative links reported.
- Runtime dependency audit: PASS — `npm audit --omit=dev --audit-level=high`, 0 vulnerabilities.
- Application, Backend API and Authentication suites: PASS — 128/128 tests in each workflow, 0 failures.
- Portable build: PASS — seven targets, 232 ZIP entries, archive CRC passes; hidden Codex and Claude Code directories contain 21 skill files each.
- Browser QA: PASS — all core journeys, six viewport sizes and 16 axe scans; zero axe violations.
- No database, hosting or provider credentials are required for the portable build.

No deployment or external live platform verification is implied by this report.


## Post-merge correction

PR #47 added a regression check for the exact ten-entry primary navigation contract, fixed activation alias matching, and corrected the skill fixture status semantics. Its Application, Backend API, Documentation and Browser CI jobs passed; post-merge package and browser workflows also passed. The portable package remains independent of hosted infrastructure.
