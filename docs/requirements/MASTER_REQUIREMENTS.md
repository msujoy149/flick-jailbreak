# Master Requirements

**Status:** Baseline specification · **Version:** 2.0.0

## Product intent

Deliver a polished, extensible AI-assisted engineering, research, creative, and authorized security workspace. This is a staged product programme, not a claim that every planned feature already exists.

## Functional baseline

### Original eight sections — retained
1. Dashboard: system status, project snapshot, activity, quick access.
2. Command Directory: searchable optional commands, explanations, examples, copy action.
3. Code Lab: code drafting, analysis, debugging, tests, and supported language workflows.
4. Developer Tools: architecture, planning, diagnostics, code review, UI architecture, file planning.
5. Security Center: threat modeling, secure coding, dependency review, authorized security assessment.
6. Terms of Service: use, privacy, intellectual property, license information.
7. Settings: appearance, providers, integrations, permissions, data controls.
8. About: product, version, credits, legal and support information.

### Expanded workspace
Prompt Directory/chat workspace, Project Manager, Website Studio for public or authorized targets, AI Integrations, Skills, Agents, Tool Registry, Knowledge Base, Observability, Secrets Vault, Cost Manager, Compatibility Manager, Evaluation Lab, Backup/Restore, Updates and Release Management.

## Interaction requirements

- Natural language first; commands optional.
- Session history, project-scoped context, attachments, and explicit context controls.
- Save, edit, organize, import/export prompts and conversations.
- Transparent plan, progress, approval requests, execution logs, results and failure reasons.
- Cancel, retry, resume, and rollback where the operation supports it.
- Never claim a feature exists solely because it is listed in the navigation or registry.

## Platform requirements

Each adapter documents its actual install mechanism, supported functionality, authentication, permission scope, version constraints, and test evidence. Unsupported functionality must be marked unsupported—not simulated as successful.

## Quality requirements

Accessibility, responsiveness, localization, data export/deletion, secure secret handling, auditability, recoverability, performance budgets, and automated tests are release requirements. Concrete numeric budgets must be set after the chosen stack and deployment target are established.

## Acceptance status model

- **VERIFIED:** acceptance criteria passed with recorded evidence.
- **PARTIALLY VERIFIED:** some criteria passed; gaps explicitly listed.
- **NOT VERIFIED:** no sufficient evidence yet.
- **FAILED:** a criterion was tested and failed.
- **BLOCKED:** required dependency, permission, or environment unavailable.

## Change control

The 19 foundation skills and eight original sections are immutable baseline requirements. Additions are welcome. Any proposed removal, split, merge, or rename must preserve traceability and be documented with a migration decision; no silent deletion.
