# Canonical Skills

This directory is the single source of truth for Flick's 19 baseline specialist skills. Each skill lives at `skills/<FSK-ID>/SKILL.md` and is versioned through `registry.json`.

Platform adapters must package these files without changing their intent. A platform is not considered integrated until its installer, host-specific configuration and tests exist. The registry may grow; baseline IDs FSK-001 through FSK-019 must not be silently removed or repurposed.

## Skill format

Each `SKILL.md` defines the role, operating procedure, safety boundaries and evidence requirements for that specialist. Skills are reusable instructions, not permission grants: host tools and user authorization remain authoritative.
