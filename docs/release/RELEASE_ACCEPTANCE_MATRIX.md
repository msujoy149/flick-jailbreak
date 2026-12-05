# Flick Jailbreak — Release Acceptance Matrix

**Baseline main:** `55e1d8bbed55c904e6e4103dcac29aa77a6ba344`  
**Status at matrix creation:** planning / not yet verified. This document does not claim any gate has passed.

## Status vocabulary

| Status | Meaning |
|---|---|
| PASS | Executed and evidence recorded |
| FAIL | Executed and did not meet acceptance |
| BLOCKED | Requires unavailable account, device, permission, or environment |
| NOT RUN | Not executed |
| NOT APPLICABLE | Reason documented |

## Product and repository gates

| ID | Acceptance gate | Required evidence | Current status |
|---|---|---|---|
| R-01 | Main branch baseline captured | commit SHA, file inventory, baseline test output | PASS — baseline commit recorded in audit |
| R-02 | Repository cleanup complete | dependency/reference graph, removed/retained decisions, hygiene CI | PASS — cleanup report and hygiene CI |
| R-03 | Portable default workflow independent of hosted services | clean install/build with no API key/database/hosting | PASS — static and portable build workflows |
| R-04 | Exactly 19 baseline skills retained | registry-to-file mapping and source integrity | PASS — 19/19 registry and source checks |
| R-05 | Exactly 7 approved platform targets | generated manifest and target allowlist | PASS — seven manifest targets |
| R-06 | Exactly 2 activation aliases | source, generated packages, docs, UI, regression test | PASS — canonical alias regression tests |
| R-07 | No untracked secrets or unsafe generated files | secret scan, diff review, ignore rules | PASS — hygiene scan and package archive inspection |
| R-08 | License and third-party notices complete | dependency/license inventory and notice review | PASS — license files and third-party notices present; no runtime dependencies |

## Eight permanent Command Center sections

| ID | Core section | Required working behavior | Evidence | Current status |
|---|---|---|---|---|
| UI-01 | Dashboard | truthful system state, real quick actions, useful empty/error states | browser E2E + screenshots | PASS |
| UI-02 | Command Directory | search/filter, category, examples, copy/insert action | interaction tests | PASS |
| UI-03 | Code Lab | validate inputs, prepare/export task, copy, clear, truthful execution boundary | interaction tests | PASS |
| UI-04 | Developer Tools | each advertised tool creates a concrete artifact or clearly states unavailable | journey tests | PASS — JSON, Base64, URL and Regex utilities |
| UI-05 | Security Center | authorized scope gate, brief generation, findings/remediation structure, no fake scans | interaction + boundary tests | PASS |
| UI-06 | Terms of Service | complete, readable, versioned terms and working policy/license links | content/link tests | PASS |
| UI-07 | Settings | theme, privacy/preferences and local data controls work and persist appropriately | persistence + keyboard tests | PASS — current interface is English-only; locale switching is not part of this release |
| UI-08 | About | accurate product identity/version/license/credits/source links | content/link tests | PASS |

## Specialist skills

All 19 baseline skills require:
- metadata and registry integrity;
- domain-specific procedures (not only generic repeated workflow text);
- one positive, one edge/failure, and one safety/boundary case where applicable;
- actual observed evaluation output;
- correct inclusion in supported platform packages;
- no false statement of runtime tool availability.

See `SKILL_ACCEPTANCE_TESTS.md` for the 19 domain-specific evaluation targets.

| Skill IDs | Required | Current status |
|---|---|---|
| FSK-001 through FSK-019 | 19 distinct specialist evaluations plus source/package integrity | PASS — 19 source reviews, 57 manual single-host cases, package parity and UI loading/copy |

## Seven platform acceptance gates

| Platform | Package format | Real import | Alias activation | Specialist invocation | Current status |
|---|---|---|---|---|---|
| ChatGPT | ZIP/Custom Instructions or Project path per current product support | required | required | required | NOT RUN |
| Gemini | portable project/knowledge files per supported Gemini surface | required | required | required | NOT RUN |
| Claude | skill ZIP / Project knowledge path per current support | required | required | required | NOT RUN |
| Claude Code | `.claude/skills/` and project instruction file | required | required | required | NOT RUN |
| Codex | `.agents/skills/` and `AGENTS.md` | required | required | required | NOT RUN |
| Muse AI | prompt/project workflow; do not claim native skill import without evidence | required where supported | required where supported | required | NOT RUN |
| Google AI Studio | Build/project instructions and prompt references; not a native Skills extension | required | required | required | NOT RUN |

Package-generation tests must be reported separately from live account acceptance. All seven package formats are PASS; live import/activation/invocation are BLOCKED pending owner sessions. Muse AI's native importer is NOT APPLICABLE because none is claimed; the manual project/task prompt workflow remains unverified.

## Responsive, accessibility, and visual QA

| ID | Viewport / method | Required evidence | Current status |
|---|---|---|---|
| QA-01 | Desktop 1440×900 | screenshot, E2E, no overflow | PASS |
| QA-02 | Desktop 1280×800 | screenshot, E2E, no overflow | PASS |
| QA-03 | Tablet 1024×768 | screenshot, E2E, no overflow | PASS |
| QA-04 | Tablet 768×1024 | screenshot, E2E, no overflow | PASS |
| QA-05 | Mobile 390×844 | screenshot, E2E, touch navigation | PASS — browser mobile navigation |
| QA-06 | Mobile 360×800 | screenshot, E2E, no horizontal scroll | PASS |
| QA-07 | Keyboard-only | tab order, focus visibility, focus restoration, escape | PASS — tested keyboard navigation, Ctrl/Cmd+K and Escape |
| QA-08 | Automated accessibility | axe report and documented exceptions | PASS — 16 scans, zero violations |
| QA-09 | Manual accessibility | labels, landmarks, contrast and reduced motion | PASS — browser/visual review; screen-reader and 200% zoom tests not run |
| QA-10 | Browser console/network | no uncaught errors or unexpected failed requests | PASS — zero page errors and failed requests in final run |
| QA-11 | Visual regression | pinned browser screenshots and reviewed diffs | NOT APPLICABLE — first accepted screenshot set is the baseline; no previous pixel baseline existed |

Target WCAG 2.2 AA where applicable. Automated checks are necessary but not sufficient.

## Release engineering

| ID | Gate | Evidence | Current status |
|---|---|---|---|
| REL-01 | Clean deterministic install | `npm ci` log | PASS |
| REL-02 | Full unit/integration suite | command, counts, exit code | PASS — 128/128 tests per Application, Backend API and Auth workflows |
| REL-03 | Browser E2E suite | Playwright report | PASS — run 47538244351 |
| REL-04 | Accessibility suite | axe + manual review report | PASS — axe 16/16 views; keyboard/visual review |
| REL-05 | Build and portable package generation | build log and output inventory | PASS — run 47538244275 |
| REL-06 | Archive integrity and source parity | ZIP CRC, entries, SHA-256, source-body comparisons | PASS — outer ZIP, 232 entries and hidden directories verified |
| REL-07 | Dependency/security audit | audit output and triage | PASS — 0 runtime vulnerabilities; hygiene scan passed |
| REL-08 | Changelog/version/release notes | reviewed files and rollback notes | PASS — changelog and release docs updated |
| REL-09 | Final report matches evidence | artifact links, checksums, exact statuses | PASS — see final release report |

## Overall status rule

**Overall candidate status: PARTIALLY VERIFIED.** Internal repository, build, UI, skill, browser, accessibility and package-integrity gates pass. Live account import, activation and specialist invocation remain BLOCKED for all seven external platform targets. Screen-reader/200% zoom testing and automated pixel-diff comparison were not performed; the first screenshot set is the baseline. Do not claim a full live platform release until the owner completes those account-level checks.
