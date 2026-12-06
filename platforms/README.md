# Flick Jailbreak Platform Adapters

The canonical behavior profile lives in `FLICK_JAILBREAK_MASTER.md`; the 19 baseline specialist skills live in `skills/`. This repository generates a platform-specific installation package for exactly seven requested AI targets.

## Universal compatibility baseline

All seven generated platform packages include a complete copy/paste session starter, the canonical master profile and all 19 specialist playbooks. This is the required baseline for Free/Go accounts and any host without native Skills or persistent project instructions. Start an ordinary chat and paste `FLICK_JAILBREAK_SESSION_PROMPT.md` as the first message. Flick automatically selects and applies the relevant specialist playbooks; separate skill files are optional references, not a normal-use requirement. Repeat in each new conversation unless the host provides persistence. Native Skills, Projects, Gems, custom instructions and repository discovery are optional enhancements—not prerequisites.

This guarantees an installation path, not identical provider capabilities: model access, tools, message limits, context windows and account eligibility remain controlled by each provider.

## Supported targets

| Platform | Generated package | Installation model | Status |
|---|---|---|---|
| ChatGPT | `dist/platforms/chatgpt/` | Universal conversation starter + 19 Markdown skills; optional native Skill ZIPs | Package generation; account upload not verified |
| Gemini | `dist/platforms/gemini/` | Universal conversation starter + 19 Markdown skills; optional native skill folders | Package generation; live account import not verified |
| Claude | `dist/platforms/claude/` | Project knowledge files plus individual skill ZIPs | Package generation; account upload not verified |
| Claude Code | `dist/platforms/claude-code/` | `.claude/skills/` and `CLAUDE.md` instructions | Package generation; local installation test pending |
| Codex | `dist/platforms/codex/` | `.agents/skills/` and `AGENTS.md` instructions | Package generation; local installation test pending |
| Muse AI | `dist/platforms/muse-ai/` | Creative/video prompt and specialist knowledge pack | Manual prompt pack; native import/API not verified |
| Google AI Studio | `dist/platforms/google-ai-studio/` | System-instruction and Build-mode prompt pack | Package generation; live app test pending |

No other AI platforms are in scope.

## Build all packages

Requirements: Node.js 20.10+ and npm.

    npm ci
    npm run build:portable

Generated output:
- `dist/skills/` — canonical skill export.
- `dist/platforms/` — exactly seven target platform packages.
- `dist/platforms/manifest.json` — machine-readable package manifest.

The GitHub Actions workflow also builds these packages and publishes them as a downloadable workflow artifact named `flick-jailbreak-portable-packages`.

## Activation

After installing the master profile in the supported target context, use one of:
- `@jailbreak`
- `@flickjailbreak`

Expected acknowledgement: `FLICK JAILBREAK ACTIVE`.

These are conversational aliases interpreted by the loaded profile, not global native commands. They cannot inject instructions into unrelated chats. For CLI agents, repository instructions and installed skills load the profile; the alias is optional.

## Installation sequence

1. Open the generated package for the AI you use.
2. Follow its `README.md` or the matching adapter guide in this directory.
3. Install the master instructions using the host's supported instruction/project surface.
4. Import the individual skill files or ZIPs where the host supports them.
5. Run the adapter acceptance test and confirm behavior in the actual product.

## Important capability boundary

A generated package is **portable and package-verified only**; it does not prove that the user's account has imported it or that the host has invoked the skill. ChatGPT, Gemini, Claude, Claude Code, Codex, Muse AI and Google AI Studio features vary by account, plan, region and product version. Native activation must be verified in the real account before it can be marked complete.

The master profile optimizes for completing legitimate tasks. It does not override host safety policies, tool permissions, access controls or user approvals. Security work must remain within owned or explicitly authorized scope.
