# Codex Adapter

## Supported installation surface
Use repository-level `AGENTS.md` instructions and Codex's supported skills/instruction discovery. Project instructions should be committed with the repository.

## Setup
1. Copy or adapt the canonical profile into the repository's `AGENTS.md`, preserving existing instructions.
2. Install the relevant Flick skill folders using the documented Codex skill format.
3. Open the repository in Codex and confirm it recognizes the project instructions.
4. Keep secrets outside the repository and use approved environment/secret handling.

## Native skill selection and Flick activation
Codex CLI and IDE extensions support native skill selection with `# Codex Adapter

## Supported installation surface
Use repository-level `AGENTS.md` instructions and Codex's supported skills/instruction discovery. Project instructions should be committed with the repository.

## Setup
1. Copy or adapt the canonical profile into the repository's `AGENTS.md`, preserving existing instructions.
2. Install the relevant Flick skill folders using the documented Codex skill format.
3. Open the repository in Codex and confirm it recognizes the project instructions.
4. Keep secrets outside the repository and use approved environment/secret handling.

 mentions. Use `$jailbreak` or `$flickjailbreak` to explicitly select the corresponding installed master skill; `/skills` lists available skills. This is Codex's host-native skill-selection syntax, not an additional Flick activation alias.

The only canonical Flick conversational activation aliases remain `@jailbreak` and `@flickjailbreak`. The profile is provided by `AGENTS.md` and installed skills; these `@` triggers are interpreted by the loaded profile, not registered as global Codex commands.

## Acceptance test
Ask Codex to run `/skills`, select the `flickjailbreak` master skill with `$flickjailbreak`, report its instruction sources, then use one canonical `@` trigger in the loaded profile. Have it inspect a test file, implement a trivial change on a disposable branch and report actual test output.
