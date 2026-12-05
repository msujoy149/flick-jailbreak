# Flick Jailbreak Platform Adapters

Flick maintains one canonical behavior profile and platform-specific installation packages. The host adapter translates installation, activation and skill-discovery conventions; it does not attempt to override the host's instruction hierarchy, policies or permissions.

## Exact supported targets

| Target | Adapter | Installation approach | Status |
|---|---|---|---|
| ChatGPT | [CHATGPT.md](CHATGPT.md) | Supported Custom Instructions / Project instructions / Skills surfaces | Instructions documented; live account test pending |
| Gemini | [GEMINI.md](GEMINI.md) | Supported Gems/instruction context and available Skills features | Instructions documented; live account test pending |
| Claude | [CLAUDE.md](CLAUDE.md) | Project instructions and knowledge | Instructions documented; live account test pending |
| Claude Code | [CLAUDE_CODE.md](CLAUDE_CODE.md) | Repository `CLAUDE.md` and Claude Code skills | Instructions documented; local install test pending |
| Codex | [CODEX.md](CODEX.md) | Repository `AGENTS.md` and Codex skills | Instructions documented; local install test pending |
| Muse AI | [MUSE_AI.md](MUSE_AI.md) | Exact product and supported import surface must be identified first | **NOT VERIFIED** |
| Google AI Studio | [GOOGLE_AI_STUDIO.md](GOOGLE_AI_STUDIO.md) | System instruction / app prompt in the supported AI Studio workflow | Instructions documented; live app test pending |

No other AI platforms are in the target scope for this project unless the owner changes the requirement.

## Canonical activation convention

After installing the profile in a supported host surface, send `@jailbreak`, `@flick-jailbreak`, or `/jailbreak` in that configured conversation/session. The expected acknowledgement is `FLICK JAILBREAK ACTIVE`.

This is a conversational convention interpreted by loaded instructions. It is not a universal native command, does not inject instructions into unrelated chats, and cannot override host policies. For CLI agents, persistent repository instructions and installed skills provide the behavior; the activation phrase is optional.

## Skill package generation

The canonical skill registry is `skills/registry.json`. Run:

    npm run build:platforms

The builder writes host-specific packages to `dist/platforms/`. Existing generated targets may include other development environments; this project release and its user-facing support scope are limited to the seven targets above. Do not describe a package as live-integrated until installed and tested in the actual host.

## Installation workflow

1. Install the canonical profile using the target's adapter.
2. Add only the specialist skills relevant to the task, or install the full approved baseline where supported.
3. Confirm that the host can see the instructions and skills.
4. Run the adapter's acceptance test.
5. Record product/version, installation method, date and observed result.

## Security and truthfulness

- Skills provide reusable instructions, not additional tool permissions.
- Host policies, approval prompts, sandboxing and account entitlements remain authoritative.
- Never invent APIs, endpoints, SDKs, import mechanisms or product capabilities.
- Keep secrets out of prompts, source control and logs.
- Only perform security testing within an owned or explicitly authorized scope.
