# Platform integrations

This directory documents the supported host-platform adapters for Flick's canonical specialist skills. The release target allowlist is intentionally limited to exactly seven products:

1. ChatGPT
2. Google Gemini
3. Anthropic Claude
4. Claude Code
5. OpenAI Codex
6. Muse AI
7. Google AI Studio

The canonical skill sources live in `skills/`; the platform builder generates host-specific packages in `dist/platforms/`. Each adapter guide must explain the actual supported import/instruction surface, skill discovery behavior, activation semantics, tool permissions and verification boundaries.

A generated package is not proof of a live account import or runtime activation. The platform manifest must keep `liveVerified: false` until an actual installation and representative skill invocation have been observed on that host.

## Provider vs platform

A **platform adapter** explains how Flick instructions and skills are installed into a host product (for example, Codex or Claude Code).

A **model provider adapter** connects Flick's optional self-hosted API to a model API (for example, OpenAI, Gemini or Anthropic). Provider API support is not an additional platform target and does not make a hosted backend mandatory for portable skill installation.

See [AI Providers and Platform Skill Integrations](../docs/AI_INTEGRATIONS.md) and [the seven platform guides](../platforms/README.md).
