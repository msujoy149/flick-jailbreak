<div align="center">

# FLICK JAILBREAK COMMAND CENTER

### One workspace. A complete engineering toolkit. Your workflow, orchestrated.

**AI-assisted software engineering · Research · Automation · Creative workflows · Authorized security testing**

<p>
  <a href="https://github.com/msujoy149/flick-jailbreak/actions/workflows/docs-check.yml"><img src="https://github.com/msujoy149/flick-jailbreak/actions/workflows/docs-check.yml/badge.svg?branch=main" alt="Documentation checks"></a>
  <img src="https://img.shields.io/badge/version-2.0.0-5267DF?style=flat-square" alt="Project version 2.0.0">
  <img src="https://img.shields.io/badge/status-foundation%20in%20progress-orange?style=flat-square" alt="Foundation in progress">
  <img src="https://img.shields.io/badge/skills%20baseline-19%20%2B%20extensible-0A8F72?style=flat-square" alt="19 baseline skills">
  <img src="https://img.shields.io/badge/license-Flick%20Personal%20Research-6B7280?style=flat-square" alt="Flick Personal Research License">
</p>

<p>
  <a href="#vision">Vision</a> ·
  <a href="#capabilities">Capabilities</a> ·
  <a href="#workspace">Workspace</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#platforms">Platforms</a> ·
  <a href="#roadmap">Roadmap</a> ·
  <a href="#security">Security</a> ·
  <a href="#documentation">Documentation</a>
</p>

</div>

---

> **Project status — Foundation in progress.** This repository currently contains the product requirements, architecture direction, capability registry, design brief, governance and documentation checks. The application UI, backend, runtime, skills engine, agents, provider connections and platform adapters are **not yet implemented**. The status badges above describe this repository's current foundation; they are not a claim of a released or production-ready product.

## Vision

Flick Jailbreak Command Center is being built as a modular AI-assisted engineering and research environment. It brings task planning, specialist skills, agents, tools, project context and supported AI integrations into one coherent workspace.

The product is **natural-language first**: describe the outcome you need, and Flick should plan the work, select appropriate capabilities, request necessary permissions, execute supported steps, verify the result and explain what happened. Optional commands provide shortcuts; users should not need to memorize them.

“Jailbreak” is the product's activation and customization concept. It does not mean bypassing a third-party platform's safety rules, authentication, access controls, DRM or usage restrictions. Integrations must use documented and supported mechanisms.

## Product principles

<table>
  <tr>
    <td width="50%">
      <h3>🧭 Natural-language first</h3>
      <p>Describe the task in ordinary language. Flick selects the relevant workflow and specialist capabilities.</p>
    </td>
    <td width="50%">
      <h3>🧩 Modular by design</h3>
      <p>Skills, agents, tools, providers and platform adapters have explicit contracts and independent versions.</p>
    </td>
  </tr>
  <tr>
    <td>
      <h3>🔎 Evidence over claims</h3>
      <p>Every task reports what changed, what was tested, what passed and what remains unverified.</p>
    </td>
    <td>
      <h3>🛡️ Secure by default</h3>
      <p>Least privilege, isolated execution, secret protection and explicit authorization boundaries.</p>
    </td>
  </tr>
  <tr>
    <td>
      <h3>🧠 Context-aware work</h3>
      <p>Project context, session history, files and knowledge are organized with user control.</p>
    </td>
    <td>
      <h3>♿ Designed for real use</h3>
      <p>Responsive layouts, accessible interactions, clear errors and consistent design—not decorative complexity.</p>
    </td>
  </tr>
</table>

## Capabilities

Flick's capability catalogue is intended to grow as the product matures. The first 19 specialist skills are permanent baseline requirements; additional specialist skills extend the registry. Each skill must become a real, tested capability—not just a label in a menu.

| Capability domain | What it is intended to cover |
|---|---|
| Software & Web Engineering | Architecture, implementation, frontend/backend, refactoring and accessibility |
| API & Web Intelligence | API documentation, authorized endpoint analysis, browser inspection and web reconnaissance |
| Reverse Engineering & Android | Static/dynamic analysis, APK and manifest inspection, binary and dependency analysis |
| Cybersecurity & Security Operations | Threat modeling, secure code review, authorized vulnerability assessment, incident response and defensive malware analysis |
| Testing & Quality | Unit, integration, regression, E2E, performance, fuzz and acceptance testing |
| Data & Database Engineering | Schema design, migrations, query optimization, log and structured-data analysis |
| Cloud & Release Engineering | CI/CD, infrastructure, containers, packaging, compatibility, rollback and recovery |
| AI & Agent Engineering | Agent development, orchestration, MCP, retrieval, evaluation and model routing |
| Research & Documentation | Technical research, source verification, knowledge management, API references and architecture documentation |
| Creative & Automation Workflows | Visual design, image/video/audio workflows, browser and file automation |
| Localization | Multilingual UI, translation quality and language validation |

**Registry:** [View all 79 currently catalogued skills](docs/capabilities/CAPABILITY_REGISTRY.md) — 19 mandatory foundation skills plus 60 proposed specialist skills. The registry is expandable and is not capped at 79. Registry entries are requirements until their implementation status is explicitly advanced with evidence.

## Workspace

The original eight functional areas remain part of the product baseline. Their former visual design is retired; the interface will be redesigned from the ground up.

| Workspace | Intended role |
|---|---|
| **Dashboard** | Project overview, activity, system health and useful entry points |
| **Prompt Directory & Chat Workspace** | Persistent sessions, searchable history, project context, attachments, prompt management and export |
| **Command Directory** | Searchable optional command shortcuts with explanations and examples |
| **Code Lab** | Code drafting, debugging, test execution and supported language workflows |
| **Developer Tools** | Architecture, file planning, code review, diagnostics and implementation support |
| **Security Center** | Authorized scope, security findings, evidence, remediation and audit history |
| **Website Studio** | Inspect and improve public or explicitly authorized websites; compare responsive layouts |
| **Project Manager** | Projects, milestones, tasks, files, context and progress |
| **AI Integrations** | Supported provider and platform connections with compatibility details |
| **Settings, Terms & About** | Preferences, permissions, privacy, legal terms, version and project information |

Supporting systems include the skill and agent runtime, tool registry, model routing, context engine, sandbox, secrets vault, knowledge base, observability, cost controls, compatibility manager, evaluation lab, backup/restore and release manager.

## Architecture

The architecture separates the user experience from orchestration, capabilities, integrations, execution and persistence. The first implementation should remain a maintainable modular application; services should be split only when a demonstrated scaling or isolation requirement justifies it.

```text
Flick Workspace
  ├── Dashboard · Chat · Projects · Code Lab · Security Center
  │
  └── Application API
        ├── Task Orchestrator
        │     ├── Context & Memory
        │     ├── Model / Provider Router
        │     ├── Agent Coordinator
        │     └── Skill & Command Resolver
        │
        ├── Capability Runtime
        │     ├── Specialist Skills
        │     ├── Agents
        │     └── Tool Registry
        │
        ├── Integration Adapters
        │     ├── AI Providers
        │     ├── Supported Platform Hosts
        │     └── Approved External Services
        │
        ├── Isolated Execution
        │     ├── Job Runner
        │     ├── Files & Artifacts
        │     └── Permission / Network Policy
        │
        └── Data & Governance
              ├── Projects · Sessions · Knowledge
              ├── Secrets · Audit · Cost
              └── Tests · Evaluation · Releases
```

### Task lifecycle

**Understand → Plan → Inspect → Execute → Test → Verify → Review → Report**

A task report must identify changed files, commands run, test results, evidence, permissions used, limitations and unverified items. A successful compilation is not proof that a feature works at runtime.

### Verification statuses

- **VERIFIED** — acceptance criteria passed with recorded evidence.
- **PARTIALLY VERIFIED** — some checks passed; remaining gaps are listed.
- **NOT VERIFIED** — there is not enough evidence yet.
- **FAILED** — a check ran and failed.
- **BLOCKED** — a dependency, permission or environment prevented verification.

## Platforms & integrations

The planned compatibility programme includes:

| Platform / integration | Integration approach |
|---|---|
| ChatGPT | Use supported custom instructions, GPT/workspace features or approved integrations where available |
| Codex | Use supported repository, instruction, CLI and development workflows |
| Gemini / Gemini Task | Platform-specific configuration and supported task workflows |
| Google AI Studio | API-based model integration where supported |
| Claude / Claude Code | Supported project instructions, skills and development integrations |
| Antigravity | Validate its actual extension/configuration surface before claiming support |
| Muse AI | Validate supported prompt and media workflow integration |
| GitHub / MCP / Cloud services | Permission-scoped connectors and documented APIs |

Compatibility is not assumed. Each adapter must publish its supported features, setup instructions, authentication method, permission scope, version constraints and verification evidence. An `@jailbreak` activation convention can work inside Flick or a host that explicitly supports it; it cannot inject hidden instructions into arbitrary third-party sessions.

## Design & user experience

The old UI in the original prompt is **not** a design reference. Its functional requirements are preserved, but its visual treatment will not be reused.

The new interface is planned as a premium, coherent AI engineering workspace: strong information hierarchy, purposeful whitespace, restrained color, clear typography, consistent components, meaningful motion, light/dark themes and responsive behavior. It must feel like a professional product—not a generic terminal or a neon-heavy “hacker” mock-up.

Design must be validated at desktop, laptop, tablet and mobile sizes, with keyboard navigation, accessibility checks, empty/loading/error states and screenshot-based visual review.

- [UI/UX Design System](docs/design/UI_UX_DESIGN_SYSTEM.md)
- [Design Acceptance Criteria](docs/design/DESIGN_ACCEPTANCE_CRITERIA.md)

## Security & responsible use

Flick is intended for legitimate development, research and defensive security work. Security testing, reverse engineering, APK inspection, malware analysis and automation must be limited to systems and data the user owns or is explicitly authorized to assess.

The project will not be designed to steal credentials, exfiltrate private data, deploy harmful malware, bypass authentication or DRM, or evade third-party access controls. Imported files, websites, repositories and tool outputs are untrusted data and must never override trusted system instructions.

Secrets must not be committed to source control or exposed in logs. Execution must be isolated, resource-bounded and governed by explicit permissions. See [SECURITY.md](SECURITY.md).

## Project status & roadmap

This repository is at the **specification and governance foundation** stage. The next gates are product discovery and UI/UX design, then the technical stack and application foundation. The dashboard and runtime will be implemented only after architecture and design decisions are reviewed.

| Stage | Focus | Current state |
|---|---|---|
| 0 | Requirements, architecture direction, capability registry and governance | Foundation documents committed |
| 1 | Product discovery, information architecture and visual design | Planned |
| 2 | Application stack, scaffold, CI and developer tooling | Planned |
| 3 | Responsive application shell and dashboard | Planned |
| 4 | Chat, sessions, projects, attachments and prompt workspace | Planned |
| 5 | Skills, agents, orchestration and evaluation | Planned |
| 6 | Provider and platform adapters | Planned |
| 7 | Developer, website and security workspaces | Planned |
| 8 | Research, creative workflows and automation | Planned |
| 9 | Sandbox, integrations, secrets, observability and recovery | Planned |
| 10 | Hardening, accessibility, performance and release | Planned |

See the [Implementation Roadmap](docs/roadmap/IMPLEMENTATION_ROADMAP.md) for phase exit criteria. No phase is complete merely because its folders or navigation entries exist.

## Documentation

| Document | Purpose |
|---|---|
| [Master Requirements](docs/requirements/MASTER_REQUIREMENTS.md) | Product scope and functional requirements |
| [Master Architecture](docs/architecture/MASTER_ARCHITECTURE.md) | System boundaries, runtime flow and security architecture |
| [Capability Registry](docs/capabilities/CAPABILITY_REGISTRY.md) | Immutable baseline and expandable skills catalogue |
| [UI/UX Design System](docs/design/UI_UX_DESIGN_SYSTEM.md) | New visual and interaction direction |
| [Design Acceptance Criteria](docs/design/DESIGN_ACCEPTANCE_CRITERIA.md) | Visual, responsive and accessibility release checks |
| [Implementation Roadmap](docs/roadmap/IMPLEMENTATION_ROADMAP.md) | Phases, dependencies and exit gates |
| [Security Policy](SECURITY.md) | Security expectations and reporting |
| [Commercial Licensing](LICENSE-COMMERCIAL.md) | How commercial permission is handled |
| [Copyright](COPYRIGHT.md) | Ownership and provenance policy |
| [Third-party Notices](THIRD_PARTY_NOTICES.md) | Dependency attribution and license records |
| [Changelog](CHANGELOG.md) | Version history |

## Development & contribution

There is not yet an application development command or local runtime because the technology stack and application scaffold have not been selected. Do not run invented commands from this README. The first engineering phase will establish the supported toolchain, reproducible setup, lint/type/test/build commands and CI gates.

Before contributing implementation code:
1. Review the requirements and architecture.
2. Check the capability registry to avoid duplicating or dropping an existing requirement.
3. Document new dependencies and their licenses.
4. Include tests and update relevant documentation.
5. Report verification evidence and known limitations.

Contribution terms and repository governance will be formalized before accepting external code contributions.

## License

Original Flick-owned materials are made available under the **Flick Personal Research License** in [LICENSE](LICENSE). It grants limited personal research and learning use; commercial or professional use requires separate written permission from Flick Corporation. This is a custom restrictive license, not an OSI-approved open-source license. Third-party components retain their own licenses.

See [LICENSE-COMMERCIAL.md](LICENSE-COMMERCIAL.md) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). The license should receive qualified legal review before commercial distribution.

---

<div align="center">

**Flick Corporation** · Building a more capable, transparent and verifiable AI engineering workspace.

<sub>Built incrementally. Tested honestly. Expanded without silently removing capabilities.</sub>

</div>
