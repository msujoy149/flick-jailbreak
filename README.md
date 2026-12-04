<div align="center">

# FLICK JAILBREAK COMMAND CENTER

### A modular, multi-platform AI engineering, research, and development workspace

**Version:** 2.0.0 · **Status:** Foundation specification · **Owner:** Flick Corporation

A professional, extensible workspace for orchestrating AI-assisted software engineering, research, creative workflows, and authorized security assessment across supported platforms.

</div>

> **Project promise:** capabilities are documented, implemented incrementally, and reported with evidence. A listed capability is not considered implemented merely because it appears in a roadmap.

## Project direction

Flick Jailbreak Command Center is the project name and activation concept for a user-controlled instruction, skills, and workflow system. It does **not** promise to bypass third-party platform safeguards, authentication, access controls, DRM, or provider policies. Platform integration is capability-based: each adapter exposes only features the target platform actually supports.

The original prompt's eight functional areas remain foundational requirements:

1. Dashboard
2. Command Directory
3. Code Lab
4. Developer Tools
5. Security Center
6. Terms of Service
7. Settings
8. About

Their old visual treatment is **not** the design reference. The product will receive a new, professionally designed visual system.

## Product principles

- **Natural language first:** users describe the task; optional commands are shortcuts, never a prerequisite.
- **Evidence before claims:** statuses distinguish VERIFIED, PARTIALLY VERIFIED, NOT VERIFIED, FAILED, and BLOCKED.
- **Modular by design:** skills, agents, tools, providers, and platform adapters have versioned contracts.
- **User-controlled context:** project memory, file access, model use, network access, and execution permissions are explicit.
- **Secure execution:** untrusted files and web content are data, not instructions; code execution is isolated and bounded.
- **Expand without silent loss:** capability additions must not remove or rename established requirements without an explicit migration decision.
- **Accessible and responsive:** keyboard support, semantic structure, readable contrast, and tested layouts are release requirements.

## Specialist Skills Registry

The initial baseline contains 19 mandatory foundation skills. Additional specialist skills extend this baseline; the registry is not capped at 79.

| ID | Skill | Required capability areas |
|---|---|---|
| FSK-001 | Software Engineering | Software Architecture, Code Intelligence, Refactoring |
| FSK-002 | Web Engineering | Frontend, Backend, Responsive Design, Accessibility |
| FSK-003 | API Intelligence | API Documentation, Authorized Endpoint Analysis, API Testing |
| FSK-004 | Web Intelligence | Technology Fingerprinting, Browser Inspection, Web Reconnaissance |
| FSK-005 | Reverse Engineering | Static Analysis, Dynamic Analysis, Binary & Dependency Analysis |
| FSK-006 | Android Engineering | APK Inspection, Manifest Analysis, App Customization |
| FSK-007 | Cybersecurity | Threat Modeling, Secure Code Review, Vulnerability Assessment |
| FSK-008 | Security Operations | Incident Response, Digital Forensics, Malware Analysis |
| FSK-009 | Testing Engineering | Test Generation, Regression, E2E, Performance Testing |
| FSK-010 | Database Engineering | Schema Design, Database Migration, Query Optimization |
| FSK-011 | Cloud & DevOps | CI/CD, Infrastructure, Containers, Deployment |
| FSK-012 | AI Engineering | Agent Development, Multi-Agent Orchestration, MCP |
| FSK-013 | Research Intelligence | Technical Research, Source Verification, Knowledge Base |
| FSK-014 | Creative Engineering | Visual Design, Image Generation, Video & Audio Workflows |
| FSK-015 | Automation | Browser Automation, Workflow Automation, File Operations |
| FSK-016 | Documentation | Technical Documentation, API References, Architecture Diagrams |
| FSK-017 | Release Engineering | Versioning, Packaging, Compatibility, Rollback |
| FSK-018 | Data Intelligence | Data Analysis, Log Analysis, Structured Data Processing |
| FSK-019 | Localization | Multilingual UI, Translation and Language Validation |

Every implemented skill must have a specification, version, supported-platform declaration, required tools, permission model, input/output contract, workflow, error handling, tests, and examples. The proposed expanded specialist set (FSK-020 onward) is tracked separately until its scope and acceptance criteria are specified.

## New UI/UX requirement

The previous prompt's UI styling is retired. Preserve its functional requirements, not its visual appearance.

The new design must be a premium, coherent professional product interface—not a generic terminal or cliché hacker dashboard. It must include:
- A design token system for color, typography, spacing, elevation, radii, motion, and responsive breakpoints.
- A consistent component library and navigation model.
- A first-class chat workspace with sessions, attachments, project context, and prompt management.
- Clear dashboard states, charts, task activity, skill/agent visibility, and integration health.
- A usable Code Lab, Developer Tools, Security Center, Settings, and documentation experience.
- Responsive desktop/tablet/mobile layouts, keyboard navigation, accessibility and empty/loading/error states.
- Light and dark themes with contrast validation.
- Screenshot-based visual regression checks for key journeys.

Do not implement UI by copying the old prompt screenshot or styling. First produce design references, information architecture, design tokens, and acceptance criteria; then implement and visually verify.

## Planned workspace areas

The eight foundational sections remain. The broader workspace also plans Prompt Directory, Website Studio, Project Manager, AI Integrations, and supporting systems such as Skills, Agents, Tool Registry, Knowledge Base, Observability, Secrets Vault, Cost Management, Compatibility, Backup/Restore, and Evaluation Lab.

## Platform integration policy

Planned adapters include ChatGPT, Codex, Gemini, Gemini Task, Google AI Studio, Claude, Claude Code, Antigravity, and Muse AI. Each adapter must document actual import/install mechanisms, supported features, constraints, authentication requirements, and verification steps. An `@jailbreak` activation phrase is supported only in a host that can interpret it (or in a Flick-controlled companion); it cannot inject instructions into an arbitrary third-party session.

## Engineering quality gates

Task lifecycle: **Understand → Plan → Inspect → Execute → Test → Verify → Review → Report**.

A release candidate must pass applicable linting, type checking, unit, integration, end-to-end, security, dependency/license, accessibility, performance, build, packaging, and smoke checks. Reports must include changed files, commands run, results, evidence, limitations, and unverified items. A successful compilation alone is not proof of runtime correctness.

## Repository documentation

- [Master architecture](docs/architecture/MASTER_ARCHITECTURE.md)
- [Master requirements](docs/requirements/MASTER_REQUIREMENTS.md)
- [Capability registry](docs/capabilities/CAPABILITY_REGISTRY.md)
- [UI/UX design system](docs/design/UI_UX_DESIGN_SYSTEM.md)
- [Design acceptance criteria](docs/design/DESIGN_ACCEPTANCE_CRITERIA.md)
- [Implementation roadmap](docs/roadmap/IMPLEMENTATION_ROADMAP.md)
- [Security policy](SECURITY.md)
- [License](LICENSE)

## Current implementation status

This repository is at the **specification foundation** stage. The first commit establishes requirements and governance documents; it does not claim that the application, dashboard, skills runtime, adapters, or backend are implemented.

## License

The repository uses a custom Flick license. It is not an OSI-approved open-source license. See [LICENSE](LICENSE) and [LICENSE-COMMERCIAL.md](LICENSE-COMMERCIAL.md). Third-party dependencies remain governed by their own licenses.
