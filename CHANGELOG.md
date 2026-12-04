# Changelog

All notable changes to this project are documented here.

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
- Browser E2E, visual regression, responsive screenshot review and manual accessibility validation remain outstanding.