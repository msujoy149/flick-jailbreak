# Repository Cleanup and Architecture Audit

**Baseline main:** `3aececc91e6fa4fe4c62964f788b09337cee2666`  
**Audit date:** 2026-12-05  
**Branch:** `feat/command-center-finalization-2026-12`  
**Status:** PASS — automated repository, dependency and package checks passed on post-merge main `3d207b8fed3b0245086c2cf8602d65ae2b51ae88`.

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
- Legacy PRs #26–#36 contain optional server-side work and form a stacked dependency chain; they are not part of the portable Command Center release. The live PR metadata was reviewed:

| PR | Base / dependency | Scope | Disposition |
|---|---|---|---|
| #26 | `main` | Explicit opt-in saved-memory context | Optional backend backlog; not merged |
| #27 | #26 head | pgvector semantic retrieval | Optional backend backlog; not merged |
| #28 | #27 head | Earlier embedding backfill variant | Diverges from #30; requires reconciliation |
| #29 | `main` | Alternate combined memory-backfill branch | Same head SHA as #30 but 50-commit main-based diff; not merged |
| #30 | #27 head | Resumable embedding lifecycle/backfill | Same head SHA as #29; incremental stacked variant; not merged |
| #31 | #29/#30 head | Memory governance and safety | Optional backend backlog; not merged |
| #32 | #31 head | Provider contract tests | Optional backend backlog; not merged |
| #33 | #32 head | Multi-agent orchestration | Optional backend backlog; not merged |
| #34 | #33 head | Fail-closed code sandbox broker | Optional backend backlog; not merged |
| #35 | #34 head | Adapter registry and permission-gated MCP core | Optional backend backlog; not merged |
| #36 | #35 head | Phase 15 E2E, security and UI regression gates | Stacked on optional MCP work; not merged |

PR #28 and #30 have diverged histories. PR #29 and #30 share head commit `55e0e7c4d966c752ed7ef15ee436a28f1d9fe7d2` but use different base branches, so neither should be merged blindly. These PRs remain open as optional backlog until the owner chooses to resume the hosted/server extension; merging them is not required for the portable release.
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


## Platform adapter cleanup after PR #48

PR #48 was merged after all five required CI workflows passed. The seven platform adapter guides now contain only the two approved Flick aliases (`@jailbreak` and `@flickjailbreak`). Codex's native `$skill` selector and `.agents/skills/` path are documented as host-specific selection/discovery, not additional Flick aliases. Claude Code's `.claude/skills/` auto-discovery is documented separately, and no Flick slash-based activation shortcut is defined. A regression test enforces these distinctions.


## Portable installation cleanup after PR #49

PR #49 was merged after all five required CI workflows passed. The generated Codex and Claude Code `INSTALL.md` files now explain how to copy or merge `AGENTS.md` / `CLAUDE.md`, install the corresponding `.agents/skills/` / `.claude/skills/` directories, and use native host discovery/selection without expanding the two canonical Flick aliases. The rebuilt seven-target package was downloaded and independently inspected: 232 ZIP entries, archive integrity PASS, 21 skill files in each of the Codex and Claude Code directories, and `liveVerified: false` for all targets.
