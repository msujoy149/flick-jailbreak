# Muse AI Adapter — Verification-Gated

## Current status
**Integration not yet verified.** Do not claim a native skill importer, global instruction surface, slash-command system, API endpoint, or repository connector until it has been confirmed from current official Muse AI documentation and the user's actual account/UI.

## Safe integration procedure
1. Identify the exact Muse AI product and version the user means.
2. Inspect current official documentation and the user's available settings/import interface.
3. Determine whether it supports project instructions, reusable prompts, uploaded knowledge, skills, API integration or an agent configuration.
4. Map the canonical master profile and specialist skills only to the mechanisms actually supported.
5. Document authentication, permissions, file limits, context limits and version constraints.
6. Run the acceptance test in the actual product before marking support complete.

## Activation target
If the verified surface supports persistent instructions, install the canonical profile there and use `@jailbreak` or `@flick-jailbreak` as a conversational trigger. If it supports only prompt templates, provide an importable template and state that activation is template-scoped.

## Prohibited assumptions
Never invent a Muse AI API base URL, endpoint, SDK, skill format or integration capability. Mark unknowns as **NOT VERIFIED** and ask for a product URL or UI evidence only when necessary to identify the exact product.
