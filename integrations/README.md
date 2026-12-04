# Platform integrations

This directory contains adapters that make Flick's canonical skills and workflows usable in external AI platforms. It is not a media/video integration directory.

Each adapter must be platform-specific, documented, tested and explicit about what the host actually supports. Do not promise that one universal prompt can override another platform's system instructions.

Target platforms:
- ChatGPT
- OpenAI Codex
- Google Gemini and Gemini Task (exact host surface to be validated)
- Google AI Studio
- Anthropic Claude and Claude Code
- Google Antigravity
- Meta Muse / Muse Code

See [AI Providers and Platform Skill Integrations](../docs/AI_INTEGRATIONS.md) for the architecture and compatibility states.

Meta Model API is also an optional model provider for Flick's own backend; it is distinct from installing Flick skills into Muse Code or the Muse app.
