# Codex Adapter

## Supported installation surface
Use repository-level `AGENTS.md` instructions and Codex's supported skills/instruction discovery. Project instructions should be committed with the repository.

## Setup
1. Copy or adapt the canonical profile into the repository's `AGENTS.md`, preserving existing instructions.
2. Install the relevant Flick skill folders using the documented Codex skill format.
3. Open the repository in Codex and confirm it recognizes the project instructions.
4. Keep secrets outside the repository and use approved environment/secret handling.

## Activation
Use `@jailbreak` or `@flick-jailbreak` in the Codex conversation. The profile is provided by `AGENTS.md` and installed skills; the trigger is not a universal platform-level command.

## Acceptance test
Ask Codex to report its instruction sources, select an applicable skill, inspect a test file, implement a trivial change on a disposable branch and report actual test output.
