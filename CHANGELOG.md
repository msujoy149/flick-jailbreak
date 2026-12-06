# Changelog

All notable changes to this project are documented here.

## [2.3.0] - 2026-12-06

### Added
- Priority-first interaction router separating direct questions, practical creation, hands-on execution, complex projects and blocked requests.
- Low-friction communication rules that prohibit forced role prefixes, unnecessary workflow narration, repeated permission checks and avoidable clarifications.
- A portable behavior acceptance suite with concrete direct-answer, small-task, ambiguity, execution and consequential-action scenarios.

### Changed
- Reframed Flick as a general-purpose assistant with specialist modes instead of forcing a senior-engineering persona onto every request.
- Removed the mandatory `1UP Team.JAILBREAK :` prefix from ordinary conversation; retained it as internal product identity.
- Corrected the generated ChatGPT Free/Go guide to state that all 19 specialist playbooks are embedded and separate skill-file pasting is unnecessary.

### Verification boundaries
- Static tests and generated package checks verify that the behavior contract is included.
- Only live conversations on each target platform can establish whether the host model follows the contract in practice.

## [2.2.0] - 2026-12-06

### Added
- Professional autonomy contract with four impact-based action classes, direct/practical/execution/deep-work response modes, and a strict clarification policy.
- Explicit instruction to execute ordinary, safe, reversible work directly when requested, without redundant permission loops.
- Confirmation boundary limited to consequential actions such as production deployment, public publishing, payments, access changes, destructive data operations and intrusive real-target security testing.
- Regression tests for master-profile autonomy, specialist execution behavior and approval-first UI language.

### Changed
- Upgraded FSK-001 Software Engineering to prioritize implementation and verification over plan-only responses.
- Updated the Command Center's chat welcome, workflow checklist and copyable starter to remove permission-first phrasing.
- Bumped package version to 2.2.0.

### Verification boundaries
- Automated checks verify the source contract and generated package contents; they do not prove that every external AI host follows the instructions.
- Real account-level behavior acceptance remains required for each of the seven platform targets.

## [Unreleased] — post-merge acceptance corrections

### Fixed
- Corrected activation alias matching so both `@jailbreak` and `@flickjailbreak` are recognized as conversation-scoped triggers.
- Added browser regression coverage for both aliases in separate conversations.
- Separated skill evaluation prompts/expected behavior from execution evidence; all 57 fixture cases now remain `NOT RUN` until an actual host execution is recorded.
- Added a regression guard for the exact ten-entry first-level navigation structure.

### Changed
- Updated the Dashboard to show the seven supported platform targets and distinguish verified package integrity from pending live account imports.
- Enforced the exact two Flick activation aliases across all seven platform adapter guides; removed a duplicated Google AI Studio alias example.
- Documented Codex's native `# Changelog

All notable changes to this project are documented here.

## [Unreleased] — post-merge acceptance corrections

### Fixed
- Corrected activation alias matching so both `@jailbreak` and `@flickjailbreak` are recognized as conversation-scoped triggers.
- Added browser regression coverage for both aliases in separate conversations.
- Separated skill evaluation prompts/expected behavior from execution evidence; all 57 fixture cases now remain `NOT RUN` until an actual host execution is recorded.
- Added a regression guard for the exact ten-entry first-level navigation structure.

### Changed
 skill selection and `.agents/skills/` discovery separately from Flick's canonical `@` aliases.
- Clarified Claude Code's `.claude/skills/` auto-discovery and explicitly avoided defining a Flick slash-based activation shortcut.
- Completed the generated Codex and Claude Code INSTALL.md files with profile-file copy/merge steps, skill-folder installation, and host-native selection guidance.
- Added package regression tests that verify the generated install guides preserve the two canonical Flick aliases and do not define additional Flick activation shortcuts.

## [2.1.0] - 2026-12-05 (finalization candidate)

### Added
- Canonical skill reader in the Command Center with full-source display, exact source copy and complete-source task prompt preparation for all 19 baseline skills.
- Authenticated, conversation-scoped master-profile injection: activated chats now send the canonical profile in the backend system message; inactive chats do not.
- Command Directory search, working global search routing, skip-to-content navigation, mobile menu state and keyboard Escape handling.
- Playwright + axe browser acceptance workflow covering all eight core sections, six viewport sizes, dark/light themes and critical journeys.
- Machine-readable positive, edge/failure and safety fixtures plus 57 manual single-host ChatGPT GPT-6 evaluation outputs for the 19 specialist skills.
- Repository hygiene checks for canonical IDs, proposals, approved aliases, seven package targets, secret-like patterns and portable-build boundaries.
- Portable-first / optional-server architecture decision record and per-skill/per-platform acceptance reports.

### Changed
- Baseline skill metadata now comes only from `skills/registry.json`; the 60 unimplemented proposals are separated into `skills/proposals.json`.
- Production static build includes canonical skill files and no longer deletes generated platform packages when run after package generation.
- Claude skill ZIP entries use the standard uppercase `SKILL.md` filename.
- Gemini installation instructions align with the current official Skills upload and picker flow.
- Dashboard quick actions lead to working Code Lab and Security Center sections; unavailable project/profile/notification controls are explicitly disabled.
- Portable artifact upload includes hidden `.agents/` and `.claude/` directories required by Codex and Claude Code.
- Corrected Google AI Studio repository import URL and Terms of Service platform list.

### Verification boundaries
- Package builder integrity checks cover all 19 canonical skills across all seven platform targets.
- The previous artifact upload omitted hidden native skill directories; the upload workflow was corrected and the replacement artifact was independently inspected.
- Live imports and activation in user-owned platform accounts remain blocked pending account access.
- Manual skill evaluations are single-host self-evaluations, not independent benchmarks or proof of external tool execution.
- Browser screenshot, axe and responsive results are recorded only after the final workflow run; see the Final Release Acceptance Report.

## [2.0.0] - 2026-12-04

### Added
- Initial repository foundation and product direction.
- Preserved the original eight functional sections as requirements.
- Established immutable 19-skill foundation registry and 60 additional proposed specialist capabilities.
- Added architecture, requirements, design, roadmap, security, licensing, and provenance documents.
- Explicitly retired the old prompt UI styling in favor of a new professional design process.

### Not implemented in this commit
- Application runtime, UI, backend, database, skills engine, agents, provider/platform adapters, or deployment.


## [2.0.0] - 2026-12-04 (documentation refinement)

### Changed
- Rebuilt the repository README into a structured product overview with honest implementation status, capability domains, workspace map, architecture, platform compatibility policy, security boundaries, roadmap and documentation index.
- Added a CI status badge tied to the actual documentation workflow.
- Clarified that the 19-skill foundation and 60 proposed specialist entries are catalogue requirements, not implemented runtime capabilities.


## [2.0.0] - 2026-12-04 (README and CI refinement)

### Changed
- Removed the architecture diagram/section and its navigation item from the public README as requested; the detailed architecture document remains available under docs for engineering reference.
- Extended documentation CI to enforce the intended README section structure, prevent the removed architecture section from returning, and verify the 79-entry registry count and immutable 19-skill baseline.
- Audited GitHub repository topics. The repository currently has no topics; adding them requires repository-metadata write access, which is not exposed by the connected GitHub actions used for this change.

## [2.0.0] - 2026-12-04 (frontend foundation preview)

### Added
- Responsive static frontend shell with dashboard, workspace navigation, local chat preview, skill catalogue, integrations, settings and documentation views.
- Search and tier filtering for the 19 immutable baseline and 60 additional proposed skill entries.
- Local-only theme preference, prompt-copy action, and heuristic task categorization.
- Dependency-free Node.js test and static build scripts.
- GitHub Actions application checks for syntax, unit tests and build artifact verification.

### Verification boundaries
- The chat does not call an AI model; no backend, database, durable storage, execution sandbox, agent runtime, skill execution or provider/platform adapters are included.
- Browser E2E, visual regression, responsive screenshot review and manual accessibility validation remain outstanding.\n## Unreleased — Universal Free/Go/Paid compatibility\n\n- Added a no-premium-feature session starter and all 19 plain Markdown specialist files to every one of the seven platform packages.\n- Made native Skills, Projects, Gems, Custom Instructions, importers and API connections optional enhancements rather than prerequisites.\n- Added a ChatGPT Free/Go ordinary-chat installation path and automated cross-platform package regression tests.\n- Preserved the two canonical activation aliases and documented per-conversation reactivation requirements.\n