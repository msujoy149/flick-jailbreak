# Flick Jailbreak — Finalization Master Execution Prompt

> This is an execution contract for the coding agent operating on the Flick Jailbreak repository. It is not evidence that any task below has already been completed.

## Mission

Take the existing `msujoy149/flick-jailbreak` repository from its current state to a genuinely release-ready, repository-first Flick Jailbreak Command Center. Work end-to-end. Do not stop after writing a plan, adding superficial tests, changing colors, or producing a package. Implement, test, inspect, repair regressions, and prepare a final evidence-based release report.

The owner has explicitly prioritized:
1. A new premium, commercial-quality Command Center UI/UX.
2. Real functional verification of every core section.
3. Real capability evaluation of all 19 specialist skills, not merely file-presence checks.
4. Responsive, keyboard, and accessibility verification.
5. Seven-platform package import and activation acceptance.
6. Thorough repository cleanup and removal/isolation of unnecessary backend/database/hosting complexity.
7. A correct, evidence-backed final release acceptance report.

## Non-negotiable execution rules

- Work from the latest `main`. Inspect current state before every major change.
- Preserve the 19 baseline skill IDs and source files unless an explicit migration is approved. Do not silently delete, rename, merge, or downgrade a baseline skill.
- Preserve the eight permanent core sections: Dashboard, Command Directory, Code Lab, Developer Tools, Security Center, Terms of Service, Settings, About. Supporting views may be added but must not replace these.
- Preserve exactly these activation aliases: `@jailbreak` and `@flickjailbreak`. Never introduce `@flick-jailbreak`, slash aliases for activation, or undocumented triggers.
- Preserve exactly the seven approved platform targets: ChatGPT, Gemini, Claude, Claude Code, Codex, Muse AI, Google AI Studio.
- Do not claim that a package is imported, activated, secure, accessible, responsive, visually verified, or release-ready unless the corresponding evidence exists.
- A passing source test is not a browser test. A generated ZIP is not proof of a live platform import. A successful API unit test is not proof of a production backend.
- Do not use fake/demo data to make unfinished functions look operational. Label planned or unavailable functionality clearly.
- Do not introduce mandatory hosting, Vercel, Cloudflare deployment, a hosted API, production PostgreSQL, or a paid third-party service for the portable installation workflow.
- Do not expose or request API keys, passwords, cookies, tokens, or other secrets in chat, source files, screenshots, logs, or reports.
- Do not force-push, rewrite main history, delete branches, close old PRs, or merge stacked/legacy PRs blindly. Inspect ancestry, diff, tests, and relevance first.
- Keep changes small enough to review, but continue through the full scope. Create focused commits/PRs if needed. Fix all regressions caused by the work.
- If a real-world step requires the owner's logged-in account, credentials, device, or approval, complete every safe preparation and automated check first, then mark only that external step as BLOCKED/OWNER ACTION REQUIRED. Never fabricate it as passed.

## Phase 0 — Baseline and evidence inventory

1. Read the current README, master instructions, requirements, architecture, UI design system, design acceptance criteria, platform adapter guides, skill registry, every skill file, package scripts, lockfile, workflows, and all open PRs/issues.
2. Record the current main SHA and create a dated baseline report.
3. Inventory all tracked files and classify them:
   - canonical source;
   - generated artifact;
   - active application/runtime;
   - optional/experimental backend;
   - tests/fixtures;
   - documentation;
   - stale/duplicate/unreferenced.
4. Build a dependency and reference graph. Search for imports, scripts, workflow references, documentation links, runtime fetches, and test dependencies before removing or moving anything.
5. Record the current behavior of each visible UI control. A visible control with no real action is a defect, not a completed feature.
6. Establish a baseline test run and retain raw output. If the environment cannot run a command, state that limitation precisely and use CI or an available equivalent; do not invent output.

Deliverable: `docs/release/BASELINE_AUDIT.md` with main SHA, inventory, baseline checks, known defects, PR disposition, and evidence links.

## Phase 1 — Repository cleanup and architecture simplification

The portable repository and skill packages are the primary product. The default workflow must work locally without a hosted service or paid account.

1. Inspect whether `backend/`, `database/`, `ai/`, authentication, PostgreSQL, conversation persistence, provider integrations, and their tests are actually used by the product's required local workflow.
2. Separate mandatory portable functionality from optional server-backed functionality.
3. Remove dead code, abandoned prototypes, duplicate implementations, unused dependencies, stale generated output, obsolete docs, broken links, and misleading scripts only after proving they are unused.
4. Do not delete active features just because they are server-side. If account login, provider chat, or conversation sync remains in scope, isolate it as an optional module with explicit setup and graceful local/offline fallback.
5. The default install/build/package workflow must not require a database, API key, account, hosted backend, environment secret, or deployment.
6. Remove unused dependencies and update lockfiles reproducibly. Keep `npm ci` deterministic.
7. Keep only one canonical source for each skill, alias, adapter, design token, and release manifest. Generate derived platform files from canonical sources.
8. Review all open PRs and branches. Identify stack dependencies and stale work. Port only relevant, verified changes. Do not merge PRs merely to reduce the open-PR count.
9. Add an automated repository hygiene check for broken internal links, orphaned generated files, duplicate aliases, unreferenced source files, secret-like material, and unexpected package targets.
10. Document what was removed, what was retained, why, and migration/rollback notes.

Acceptance:
- clean dependency graph with no accidental mandatory server/database dependencies;
- default portable build works offline after dependency installation;
- no missing required source, tests, adapter guides, or license notices;
- no stale aliases or conflicting source-of-truth files;
- no unexplained untracked/generated files;
- repository audit is reproducible in CI.

## Phase 2 — Premium commercial Command Center UI/UX

Replace the current preview design with a coherent, polished, commercial-quality application. Do not reuse the retired original terminal-style interface or merely reskin it.

### Visual direction

- Premium, calm, confident AI engineering workspace.
- Graphite/obsidian foundation with restrained brand accents; clear hierarchy, deliberate whitespace, consistent spacing, typography, iconography, elevation, and interaction states.
- Avoid hacker clichés, Matrix rain, noisy gradients, excessive neon/glow, dense card clutter, emoji-as-icons, and decorative charts with no real data.
- Use a coherent design token system for color, typography, spacing, radius, shadows, focus, motion, and responsive breakpoints.
- Support dark and light themes with contrast checked in both.
- Use real empty/loading/error/success states. Do not invent system health, connected providers, usage metrics, project counts, or activity.
- All buttons, links, tabs, search fields, filters, menus, dialogs, and settings must work or be visibly disabled with a reason. No inert controls.

### Information architecture

Keep all eight core sections permanently discoverable:
1. Dashboard — truthful system state, quick actions, recent real activity or honest empty state.
2. Command Directory — searchable/filterable commands, examples, categories, copy and insert actions.
3. Code Lab — useful task preparation, code/context input, prompt generation/copy/export, clear execution boundary; do not imply code execution unless an actual sandbox is implemented and tested.
4. Developer Tools — usable tools for code review, API analysis, architecture, documentation, test planning, and file planning; each action must produce a concrete artifact or clearly state its limitation.
5. Security Center — authorized scope confirmation, threat-model/security brief creation, dependency review inputs, findings format, remediation tracking; no fake scan results.
6. Terms of Service — complete, readable, versioned terms and links to privacy/license/safety policy.
7. Settings — working theme, language, privacy, local data controls, package/platform preferences, optional provider setup; no dead toggles.
8. About — accurate product version, credits, license, source links, support/contact details only when verified.

Supporting views (Chat/Prompt Workspace, Projects, Skills, Agents, Integrations, Documentation) may remain if useful. Remove or hide nonfunctional modules until they can provide a real action. Do not imply an agent runtime, project persistence, browser automation, or provider connection exists when it does not.

### Functional journeys

Implement and test:
- first launch and onboarding;
- navigate among all eight core sections;
- search commands and skills;
- copy/export a command, master prompt, and individual skill prompt;
- open every specialist skill detail;
- create and clear Code Lab prompts;
- create and copy Developer Tools artifacts;
- create an authorized Security Center brief;
- change theme and persist preference;
- reset/export local settings/data with confirmation and safe behavior;
- handle missing optional backend/provider gracefully;
- keyboard-only use, focus restoration, escape/close behavior, and mobile navigation.

## Phase 3 — Full 19-skill capability quality and evaluation

The existence of 19 Markdown files is not sufficient. Each baseline skill must be a distinct, actionable specialist playbook with domain-specific instructions, deliverables, verification methods, failure modes, and safety boundaries. Remove generic repeated boilerplate where it does not add domain value.

For every skill:
1. Verify metadata, ID, name, version, scope, and registry mapping.
2. Write a domain-specific operating procedure with decision points and required inputs.
3. Define expected outputs/artifacts and quality criteria.
4. Define tool/environment assumptions and a no-tool fallback.
5. Define safety, authorization, privacy, and scope boundaries.
6. Add at least one positive evaluation case, one edge/failure case, and one boundary/safety case where relevant.
7. Evaluate whether a model following the skill produces a correct, complete, useful result. A static regex test alone is not a capability evaluation.
8. Record prompt, model/host, expected result, observed result, evaluator, date, and pass/fail/blocked status.
9. Test that the platform package preserves the exact canonical instruction body.
10. Keep all 19 skills selectable from the UI and correctly routed in platform exports.

The 19 skills and required focus:
- FSK-001 Software Engineering — architecture, implementation, refactoring, maintainability, tests, migration safety.
- FSK-002 Web Engineering — semantic frontend, responsive UX, browser compatibility, performance, accessibility, secure web patterns.
- FSK-003 API Intelligence — API discovery from authorized/public docs, schemas, auth methods, pagination, rate limits, error handling, contract tests.
- FSK-004 Web Intelligence — source discovery, evidence hierarchy, freshness, cross-checking, citations, uncertainty.
- FSK-005 Reverse Engineering — file provenance/hash/type, static/dynamic analysis, dependency/binary inspection, isolation and lawful boundaries.
- FSK-006 Android Engineering — Gradle/project analysis, manifest, lifecycle, permissions, storage, networking, build/test/signing.
- FSK-007 Cybersecurity — threat modeling, attack surface, defensive assessment, safe validation, severity, remediation.
- FSK-008 Security Operations — incident triage, evidence preservation, containment, timeline, recovery, lessons learned.
- FSK-009 Testing Engineering — test pyramid, fixtures, unit/integration/E2E, property/regression, flaky test diagnosis, coverage limits.
- FSK-010 Database Engineering — schema design, constraints, indexing, transactions, migration/rollback, backups, isolation and query plans.
- FSK-011 Cloud & DevOps — infrastructure-as-code, CI/CD, deployment safety, observability, secrets, rollback, cost controls.
- FSK-012 AI Engineering — provider contracts, prompts, evals, model routing, token/cost/latency, privacy, guardrails and failure handling.
- FSK-013 Research Intelligence — research question, source quality, recency, competing explanations, synthesis and citations.
- FSK-014 Creative Engineering — creative brief, visual/audio/video continuity, asset bible, technical export, rights, accessibility, physics.
- FSK-015 Automation — trigger/action model, idempotency, retries, rate limits, approvals, audit, recovery and safe stop.
- FSK-016 Documentation — audience, information architecture, examples, API references, versioning, link checks, maintenance.
- FSK-017 Release Engineering — versioning, changelog, build provenance, artifact integrity, compatibility, release gates, rollback.
- FSK-018 Data Intelligence — schema profiling, quality, transformations, reproducibility, statistical caveats, privacy and visual integrity.
- FSK-019 Localization — locale discovery, translation quality, cultural adaptation, plural/date/number formats, RTL, font and layout tests.

Deliverable: `docs/release/SKILL_EVALUATION_REPORT.md` and machine-readable evaluation fixtures/results. Separate static integrity checks from model/host capability evaluations. Never mark a model/host case passed without its actual observed output.

## Phase 4 — Seven-platform package and live import/activation acceptance

Approved targets only:
1. ChatGPT
2. Gemini
3. Claude
4. Claude Code
5. Codex
6. Muse AI
7. Google AI Studio

For each target:
- verify current official product docs and supported import/instruction mechanism;
- validate exact package layout, file names, metadata/frontmatter, archive structure, character/size limits and install steps;
- verify all 19 skill bodies and both master aliases are preserved where the platform supports them;
- test the exact aliases `@jailbreak` and `@flickjailbreak` in the host context;
- run a representative task through at least one specialist skill and verify expected output;
- test a boundary case and confirm platform policies and tool permissions remain authoritative;
- record platform product/version/plan context, import steps, observed activation acknowledgement, skill invocation result, evidence, and date.

Important:
- Codex and Claude Code can be tested using actual supported local instruction/skill folders when the host runtime is available.
- ChatGPT, Gemini, Claude, Muse AI, and Google AI Studio require the relevant logged-in product/account or a genuinely supported API/browser test environment.
- Google AI Studio prompt references are not a native Skills extension. Muse AI prompt packs are not proof of a native skill importer.
- Do not treat generated package integrity as live installation.
- If account access is unavailable, complete package-level tests and precise install instructions, then mark live activation BLOCKED/OWNER ACTION REQUIRED. Do not ask for or store passwords/API secrets.

Deliverable: one per-platform acceptance record and a summary table with separate columns for package format, import, alias activation, skill invocation, and status.

## Phase 5 — Browser, responsive, accessibility, and visual regression QA

Use a real browser automation stack such as Playwright with pinned browser versions and deterministic test fixtures. Use axe-core or an equivalent automated accessibility checker, plus manual keyboard review.

Minimum viewport matrix:
- Desktop: 1440×900 and 1280×800.
- Tablet: 1024×768 and 768×1024.
- Mobile: 390×844 and 360×800.

Verify:
- no horizontal overflow, clipped content, broken grids, or inaccessible off-canvas navigation;
- all eight core sections and critical journeys work at every viewport;
- keyboard navigation, visible focus, logical tab order, focus restoration, escape handling, labels, landmarks, headings, error announcements, and reduced-motion behavior;
- contrast and text resizing in both themes;
- touch targets and readable controls on mobile;
- no console errors, failed local requests, or unhandled promise rejections;
- screenshot baselines for desktop/tablet/mobile and reviewed image diffs after UI changes.

Target WCAG 2.2 AA where applicable. Automated axe passes do not replace manual review. Record browser, OS, viewport, test command, screenshot artifact, axe results, and any accepted exceptions.

Deliverable: Playwright E2E suite, accessibility report, screenshot baselines/diffs, and QA matrix.

## Phase 6 — Security, dependency, and release audit

- Run deterministic install, full unit/integration tests, browser tests, accessibility checks, build, portable package generation, ZIP integrity checks, secret scan, link/hygiene scan, and dependency audit.
- Review all production and development dependencies, licenses, advisories, transitive dependencies, and lockfile consistency.
- Validate no secrets, tokens, private user data, generated credentials, or local environment files are committed.
- Review CSP/security headers if a server is retained; do not invent deployment configuration.
- Verify all generated packages contain only approved targets and correct aliases.
- Verify release artifacts have checksums and match the tested commit.
- Ensure changelog, version, installation instructions, rollback notes, and known limitations are accurate.

## Phase 7 — Release acceptance and report

Do not issue a green overall release status if any critical gate is failed or unverified.

The final report must include:
- final main commit SHA and release version;
- changed files and PRs/commits;
- exact commands run and exit status;
- test counts and failed/skipped counts;
- per-core-section functionality results;
- per-skill static integrity and capability evaluation results for all 19 IDs;
- per-platform package/import/activation/invocation results for all seven targets;
- desktop/tablet/mobile browser and accessibility results;
- repository cleanup decisions and dependency audit;
- artifact names, sizes, SHA-256 checksums and download locations;
- known limitations, blockers, owner actions, and rollback procedure.

Use only these statuses:
- PASS — executed and evidence recorded;
- FAIL — executed and did not meet acceptance;
- BLOCKED — requires unavailable account/device/permission/environment;
- NOT RUN — not executed;
- NOT APPLICABLE — reason documented.

Overall release status:
- RELEASE READY only if all critical repository, build, functional UI, skill quality, browser/accessibility, and package integrity gates pass; any external live platform acceptance may be shown separately as blocked if account access is unavailable, but the product must not claim that target is live verified.
- PARTIALLY VERIFIED if internal gates pass but external platform/account tests remain blocked.
- NOT READY if any critical internal gate fails or has not been run.

## Required completion behavior

Continue implementation until all work that can be completed in the available repository/runtime is done. Do not stop after generating this prompt or after adding tests. If a step is blocked, continue all independent work. Before the final response, inspect the final diff, run the full available checks, review CI, and ensure the report matches the evidence exactly.

**Never substitute this document for implementation. This prompt is the execution contract, not the finished product.**
