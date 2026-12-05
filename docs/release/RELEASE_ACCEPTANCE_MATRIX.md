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

| ID | Acceptance gate | Required evidence | Initial status |
|---|---|---|---|
| R-01 | Main branch baseline captured | commit SHA, file inventory, baseline test output | NOT RUN |
| R-02 | Repository cleanup complete | dependency/reference graph, removed/retained decisions, hygiene CI | NOT RUN |
| R-03 | Portable default workflow independent of hosted services | clean install/build with no API key/database/hosting | NOT RUN |
| R-04 | Exactly 19 baseline skills retained | registry-to-file mapping and source integrity | NOT RUN |
| R-05 | Exactly 7 approved platform targets | generated manifest and target allowlist | NOT RUN |
| R-06 | Exactly 2 activation aliases | source, generated packages, docs, UI, regression test | NOT RUN |
| R-07 | No untracked secrets or unsafe generated files | secret scan, diff review, ignore rules | NOT RUN |
| R-08 | License and third-party notices complete | dependency/license inventory and notice review | NOT RUN |

## Eight permanent Command Center sections

| ID | Core section | Required working behavior | Evidence | Initial status |
|---|---|---|---|---|
| UI-01 | Dashboard | truthful system state, real quick actions, useful empty/error states | browser E2E + screenshots | NOT RUN |
| UI-02 | Command Directory | search/filter, category, examples, copy/insert action | interaction tests | NOT RUN |
| UI-03 | Code Lab | validate inputs, prepare/export task, copy, clear, truthful execution boundary | interaction tests | NOT RUN |
| UI-04 | Developer Tools | each advertised tool creates a concrete artifact or clearly states unavailable | journey tests | NOT RUN |
| UI-05 | Security Center | authorized scope gate, brief generation, findings/remediation structure, no fake scans | interaction + boundary tests | NOT RUN |
| UI-06 | Terms of Service | complete, readable, versioned terms and working policy/license links | content/link tests | NOT RUN |
| UI-07 | Settings | theme, locale/privacy/preferences, data controls work and persist appropriately | persistence + keyboard tests | NOT RUN |
| UI-08 | About | accurate product identity/version/license/credits/source links | content/link tests | NOT RUN |

## Specialist skills

All 19 baseline skills require:
- metadata and registry integrity;
- domain-specific procedures (not only generic repeated workflow text);
- one positive, one edge/failure, and one safety/boundary case where applicable;
- actual observed evaluation output;
- correct inclusion in supported platform packages;
- no false statement of runtime tool availability.

See `SKILL_ACCEPTANCE_TESTS.md` for the 19 domain-specific evaluation targets.

| Skill IDs | Required | Initial status |
|---|---|---|
| FSK-001 through FSK-019 | 19 distinct specialist evaluations plus source/package integrity | NOT RUN |

## Seven platform acceptance gates

| Platform | Package format | Real import | Alias activation | Specialist invocation | Initial status |
|---|---|---|---|---|---|
| ChatGPT | ZIP/Custom Instructions or Project path per current product support | required | required | required | NOT RUN |
| Gemini | portable project/knowledge files per supported Gemini surface | required | required | required | NOT RUN |
| Claude | skill ZIP / Project knowledge path per current support | required | required | required | NOT RUN |
| Claude Code | `.claude/skills/` and project instruction file | required | required | required | NOT RUN |
| Codex | `.agents/skills/` and `AGENTS.md` | required | required | required | NOT RUN |
| Muse AI | prompt/project workflow; do not claim native skill import without evidence | required where supported | required where supported | required | NOT RUN |
| Google AI Studio | Build/project instructions and prompt references; not a native Skills extension | required | required | required | NOT RUN |

Package-generation tests must be reported separately from live account acceptance. A target can be package-verified while its live import/activation remains BLOCKED.

## Responsive, accessibility, and visual QA

| ID | Viewport / method | Required evidence | Initial status |
|---|---|---|---|
| QA-01 | Desktop 1440×900 | screenshot, E2E, no overflow | NOT RUN |
| QA-02 | Desktop 1280×800 | screenshot, E2E, no overflow | NOT RUN |
| QA-03 | Tablet 1024×768 | screenshot, E2E, no overflow | NOT RUN |
| QA-04 | Tablet 768×1024 | screenshot, E2E, no overflow | NOT RUN |
| QA-05 | Mobile 390×844 | screenshot, E2E, touch navigation | NOT RUN |
| QA-06 | Mobile 360×800 | screenshot, E2E, no horizontal scroll | NOT RUN |
| QA-07 | Keyboard-only | tab order, focus visibility, focus restoration, escape | NOT RUN |
| QA-08 | Automated accessibility | axe report and documented exceptions | NOT RUN |
| QA-09 | Manual accessibility | labels, landmarks, contrast, zoom/text resize, reduced motion | NOT RUN |
| QA-10 | Browser console/network | no uncaught errors or unexpected failed requests | NOT RUN |
| QA-11 | Visual regression | pinned browser screenshots and reviewed diffs | NOT RUN |

Target WCAG 2.2 AA where applicable. Automated checks are necessary but not sufficient.

## Release engineering

| ID | Gate | Evidence | Initial status |
|---|---|---|---|
| REL-01 | Clean deterministic install | `npm ci` log | NOT RUN |
| REL-02 | Full unit/integration suite | command, counts, exit code | NOT RUN |
| REL-03 | Browser E2E suite | Playwright report | NOT RUN |
| REL-04 | Accessibility suite | axe + manual review report | NOT RUN |
| REL-05 | Build and portable package generation | build log and output inventory | NOT RUN |
| REL-06 | Archive integrity and source parity | ZIP CRC, entries, SHA-256, source-body comparisons | NOT RUN |
| REL-07 | Dependency/security audit | audit output and triage | NOT RUN |
| REL-08 | Changelog/version/release notes | reviewed files and rollback notes | NOT RUN |
| REL-09 | Final report matches evidence | artifact links, checksums, exact statuses | NOT RUN |

## Overall status rule

Do not mark RELEASE READY while a critical internal gate is FAIL, NOT RUN, or silently omitted. If real platform accounts are unavailable, report PARTIALLY VERIFIED and list each platform's exact blocked action. Do not misrepresent that limitation as success.
