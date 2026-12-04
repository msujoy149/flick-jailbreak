# Platform Skill Adapters

Flick keeps one canonical skill source in skills/registry.json and generates host-specific bundles from it.

## Initial targets

| Target | Generated location | Packaging status | Runtime verification |
| --- | --- | --- | --- |
| Codex | .agents/skills | Implemented by build script | Not yet live-verified |
| Muse Code | .agents/skills | Implemented by build script | Not yet live-verified |
| Claude Code | .claude/skills | Implemented by build script | Not yet live-verified |

Codex and Muse Code both discover project skills from .agents/skills. Muse Code also scans repo-local .codex/skills and .claude/skills. Claude Code uses its own .claude/skills convention. The generated files transform only metadata required by the host format; the canonical instruction body is preserved.

## Build

Run:

    npm run build:platforms

Generated bundles are written to dist/platforms/. Copy the relevant generated skill directory into the root of a target project. Inspect the output and enable skills only after reviewing them.

## Safety and support boundaries

- These bundles provide reusable instructions, not additional tool permissions.
- Host platform policies, approvals, sandboxing and account entitlements remain authoritative.
- Generated packaging is not proof of successful runtime discovery. Runtime verification requires installing the bundle in each host and checking that skills are listed and invocable.
- No universal @jailbreak command is claimed. Invocation syntax is host-specific.
- Meta Model API is a model-provider interface and is separate from Muse Code skill discovery.

## Official format references

- Codex and ChatGPT skill format: https://learn.chatgpt.com/docs/build-skills
- Claude Agent Skills: https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview
- Muse Code skill discovery and commands: https://dev.meta.ai/docs/muse-code/extending
- Gemini CLI Agent Skills: https://geminicli.com/docs/cli/skills/
