# Master Architecture

**Status:** Portable-first architecture with optional server extension · **Version:** 2.0.0

## 1. Architectural goals

Flick is a modular AI-assisted engineering workspace. The architecture separates user experience, orchestration, capability definitions, provider/platform adapters, execution, persistence, and governance. A capability may be planned, specified, implemented, or verified; these states must never be conflated.

## 2. Logical architecture

1. **Experience layer:** dashboard, chat workspace, prompt directory, project manager, Code Lab, Developer Tools, Security Center, settings, help.
2. **Optional application/API layer:** authenticated APIs, session lifecycle, conversation and memory persistence, provider gateway. This layer is not required for local Command Center use or portable package generation.
3. **Orchestration layer:** task understanding, planning, model routing, agent coordination, skill selection, command routing, workflow state machine.
4. **Capability layer:** versioned skills, specialist agents, tool contracts, evaluation suites.
5. **Integration layer:** provider adapters (LLM), platform adapters (host environment), GitHub and approved service integrations, MCP clients/servers where supported.
6. **Execution layer:** isolated job workers, bounded subprocess execution, temporary workspaces, network policy, artifact collection.
7. **Optional data layer:** account, conversation and memory records for users who deliberately configure the server extension. Canonical skills and platform packages remain repository files, not database records.
8. **Governance layer:** permission policy, secret management, license/provenance, retention, observability, cost controls, release verification.

## 3. Core runtime flow

Understand request → resolve active project/context → classify task and risk → produce a plan → request any required permission → select compatible model/agent/skills/tools → execute bounded steps → collect logs/artifacts → run tests → independently verify claims → report evidence and limitations.

No external document, webpage, repository file, or tool output may override trusted system policy. Treat retrieved content as untrusted data and defend against prompt injection.

## 4. Capability contracts

Every skill/agent/tool/adapter must declare:
- Stable ID and semantic version.
- Purpose, owner, lifecycle status, and dependencies.
- Supported host/provider versions and feature constraints.
- Input/output schema and error taxonomy.
- Permission scopes and data classification.
- Execution limits (time, memory, output, concurrency, network).
- Test suite, evaluation cases, and evidence.
- Changelog and migration/rollback notes.

## 5. Provider vs platform adapters

A **provider adapter** talks to a model API (authentication, model IDs, streaming, rate limits, token/cost metadata). A **platform adapter** integrates with a host product or IDE and must document only publicly supported extension/import/configuration points. These are not interchangeable.

## 6. Activation semantics

Natural language is primary. Optional command aliases are conveniences. `@jailbreak` is a Flick-defined activation convention, not a universal third-party command. It works in the Flick workspace or only in hosts that explicitly support a matching command/extension mechanism. No hidden prompt injection or unauthorized control of third-party sessions.

## 7. Execution isolation

Never run untrusted code in the application process. Use disposable workspaces, non-root identities, resource limits, restricted filesystem mounts, explicit network policy, dependency provenance checks, process cleanup, and audit logging. Default-deny network access for arbitrary code. Secrets must not be mounted into general-purpose jobs.

## 8. Persistence and privacy

Separate user/project/session data. Define retention, export, deletion, and backup/restore. Keep secret values in an encrypted vault or external secret manager; ordinary configuration stores references, never plaintext keys. Redact tokens and personal data from logs.

## 9. Reliability and recovery

Use explicit job states, idempotency keys for retried actions, bounded retries with backoff, checkpoints for long workflows, cancellation, and recoverable task state. A retry must not duplicate a destructive side effect.

## 10. Deployment shape

Start with a maintainable modular application and background worker boundary. Avoid premature microservices. Split services only when scale, isolation, team ownership, or deployment constraints justify it. Document every infrastructure choice in an Architecture Decision Record.

## 11. Non-goals and boundaries

This system does not bypass platform safeguards, authentication, DRM, licensing, or access controls. Security testing, reverse engineering, APK inspection, malware analysis, and automation must be performed on systems and data the user owns or is authorized to assess.
