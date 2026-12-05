# Platform Skill Adapters

Flick keeps one canonical skill source in skills/registry.json and generates host-specific bundles from it.

## Generated targets

| Target | Generated location | Packaging status | Runtime verification |
| --- | --- | --- | --- |
| Codex | .agents/skills | Implemented by build script | Not yet live-verified |
| Muse Code | .agents/skills | Implemented by build script | Not yet live-verified |
| Claude Code | `.claude/skills` | Implemented by build script | Not yet live-verified |
| Claude app | `zips/*.zip` | One ZIP per canonical skill, with `skill.md` | Not yet live-verified |
| ChatGPT | `zips/*.zip` | One ZIP per canonical skill, with `SKILL.md` | Not yet live-verified |
| Gemini Apps | `skills/<skill>/SKILL.md` | One importable `SKILL.md` per canonical skill | Not yet live-verified |
| Google AI Studio | `prompts/*.md` + `PROJECT_INSTRUCTIONS.md` | Prompt/reference pack; not a native skills installer | Not applicable |

Codex, Muse Code and Antigravity discover workspace skills from `.agents/skills`. Muse Code and Antigravity also receive generated workspace guidance as `AGENTS.md`; these persistent project guardrails are separate from on-demand skill instructions. Claude Code uses `.claude/skills`; Gemini CLI uses `.gemini/skills`. The generated files transform only metadata required by the host format; the canonical instruction body is preserved.

## Muse Code usage

The builder emits the 19 canonical skills under `.agents/skills/` and workspace-wide guardrails as `AGENTS.md` in `dist/platforms/muse-code/`. Copy both the generated `.agents/` directory and `AGENTS.md` into the root of the target project. Muse Code skill discovery, invocation and tool permissions remain controlled by the installed Muse Code version and its configuration. This repository verifies the generated package structure; it does not claim a live Muse Code installation or runtime invocation.

## Antigravity usage

Copy the generated `.agents/` directory and `AGENTS.md` from `dist/platforms/antigravity/` into the root of the target workspace. Antigravity discovers skills from `.agents/skills/<skill-folder>/SKILL.md` and reads workspace guidance from `AGENTS.md`. Skills can be selected automatically or invoked by their host-generated slash command. The bundle does not grant tools or change approval settings.

## Claude app usage

The builder creates one ZIP per skill under `dist/platforms/claude-app/zips/`. Each ZIP contains one root skill folder and lowercase `skill.md` with required YAML `name` and `description` metadata. In Claude, open Customize → Skills → Create skill → Upload a skill. Enable code execution and file creation where required by your plan or organization. Upload and enable skills individually; availability is controlled by Anthropic. Packaging tests do not prove successful upload or runtime invocation.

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

- ChatGPT Skills availability and upload: https://help.openai.com/en/articles/20001066-skills-in-chatgpt
- ChatGPT and Codex Agent Skills format: https://learn.chatgpt.com/docs/build-skills
- OpenAI API Skills: https://developers.openai.com/api/docs/guides/tools-skills
- Claude Agent Skills: https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview
- Claude custom skill upload: https://support.claude.com/en/articles/12512198-how-to-create-custom-skills
- Use skills in Claude: https://support.claude.com/en/articles/12512180-use-skills-in-claude
- Muse Code skill discovery and commands: https://dev.meta.ai/docs/muse-code/extending
- Gemini Apps Skills and Gems transition: https://support.google.com/gemini/answer/18560919
- Gemini CLI Agent Skills: https://geminicli.com/docs/cli/skills/
- Antigravity Agent Skills: https://antigravity.google/docs/skills
- Antigravity Rules: https://antigravity.google/docs/rules/
- Google AI Studio Build mode: https://ai.google.dev/gemini-api/docs/aistudio-build-mode


## Adapter registry and MCP status

`adapter-registry.mjs` is the machine-readable compatibility source. It intentionally separates generated package formats from actual host installation and live verification. `mcp/tool-registry.mjs` is a permission-gated dispatch core, not a complete MCP transport/server. See `docs/AI_INTEGRATIONS.md` for exact support boundaries.
