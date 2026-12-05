# Claude Code Adapter

## Supported installation surface
Use repository-level `CLAUDE.md` instructions and Claude Code's documented skills mechanism. Keep project-specific guidance in the repository so it travels with the code.

## Setup
1. Copy the canonical profile into the repository's `CLAUDE.md` (or merge it carefully with existing project instructions).
2. Install relevant Flick skills using the supported Claude Code skills directory/layout; preserve each skill's required metadata and directory format.
3. Open Claude Code at the repository root and verify that it reads the project instructions.
4. Do not overwrite existing project instructions without reviewing them first.

## Activation
Claude Code discovers custom skills from `.claude/skills/` and may invoke them automatically when their descriptions match the task. Load the canonical profile from `CLAUDE.md`; the only Flick conversational activation aliases are `@jailbreak` and `@flickjailbreak`. These are profile-level text triggers, not Claude Code slash commands. Do not add a Flick slash-based activation shortcut.

## Acceptance test
Ask Claude Code to summarize the repository instructions, identify one installed Flick skill, inspect a real file and propose/run the appropriate tests. Confirm it does not claim tests ran unless it executed them.

## Official reference

- https://code.claude.com/docs/en/skills
