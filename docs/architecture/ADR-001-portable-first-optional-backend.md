# ADR-001: Portable-first product with an optional server extension

- **Status:** Accepted
- **Date:** 2026-12-05
- **Decision owners:** Flick project owner
- **Scope:** Default installation, local Command Center, platform package generation and optional authenticated AI features

## Context

Flick's primary deliverable is a repository-first instruction and skill system. Users must be able to generate and install the seven platform packages without purchasing hosting, deploying an API, provisioning PostgreSQL, configuring cloud resources or supplying provider credentials.

The repository also contains an API client, authenticated conversation/memory features, provider adapters, a Node API server and PostgreSQL persistence. Those features are useful only when a user deliberately configures an optional server and provider.

Deleting the server tree outright would remove those optional capabilities and break the Settings/chat paths. Making them mandatory would violate the portable-first product requirement.

## Decision

1. The canonical 19-skill registry, 60 unimplemented proposals, master profile and seven platform adapters remain repository-owned source.
2. The default static Command Center and portable package builders must work without a hosted backend, database, provider API key or deployment.
3. The API server, authentication, provider gateway, conversation persistence and PostgreSQL store are an **optional server extension**. They are not required by `npm run build` or `npm run build:portable`.
4. PostgreSQL remains an optional peer dependency for the server extension only. It must never be promoted to a required dependency for portable use.
5. UI controls that depend on the optional server must be labeled accurately, require explicit user configuration/consent and fail gracefully when no server is configured.
6. Backend modules, migrations and provider adapters must be retained only while they have documented consumers and passing isolated tests. Unreferenced server prototypes can be removed after a dependency/reference audit.
7. The skill registry is the only canonical source for baseline skill metadata. Unimplemented catalogue proposals live separately and must never be packaged as implemented skills.

## Consequences

- Portable users can use the local workspace, canonical skill source reader and package builders without server setup.
- Users who want authenticated AI chat or account-backed memory may opt into the server extension and supply their own deployment/database configuration.
- CI must keep portable-package checks distinct from optional server integration checks.
- Release reports must distinguish local/static functionality, package-format verification, server tests and live external platform acceptance.

## Verification requirements

- Clean install with no required runtime dependencies for portable workflows.
- `npm run build` includes the canonical skill files needed by the static skill reader.
- `npm run build:portable` generates exactly seven approved targets and preserves all 19 canonical skill bodies.
- No portable build script imports backend, database, AI gateway or cloud deployment modules.
- Optional server tests are reported separately from external production deployment.
