# ChatGPT Adapter — Universal Free/Go/Paid Compatibility

## Required baseline: ordinary conversation mode

Flick must work without relying on native Skills, Projects, Custom GPTs, Custom Instructions, connectors, API keys or any paid-only feature.

For **ChatGPT Free and Go** (and any account without native Skills):

1. Open an ordinary new ChatGPT conversation.
2. Open `FLICK_JAILBREAK_SESSION_PROMPT.md` from this package, copy its entire contents and send it as the first message.
3. Wait for `FLICK JAILBREAK ACTIVE`.
4. Send the task normally. In the same conversation, `@jailbreak` or `@flickjailbreak` can remind the assistant to follow the already-loaded profile.
5. The universal session starter already contains all 19 specialist playbooks. Flick automatically routes each task to the relevant specialist; you do not need to paste separate skill files. The files in `skills/` are optional references for deeper detail or native installation.
6. Repeat the session starter in each new conversation unless a supported persistent instruction surface is available.

This mode uses ordinary text in a standard chat. It does not require Skills upload, Projects, Custom Instructions, a GPT, an API key or a paid account feature. It remains subject to the account's normal model availability, message limits, context limits, file limits and tool permissions.

## Optional enhanced installation for eligible accounts

If the actual account/workspace exposes ChatGPT Skills, the `zips/` directory contains 19 specialist skill ZIPs plus two master activation skill ZIPs. Upload them only when the Skills feature is visible and enabled. Projects or Custom Instructions may be used to persist the same master profile, but are optional convenience layers—not prerequisites.

## Included files

- `START_HERE_FREE_GO_PAID.md` — short installation decision guide.
- `FLICK_JAILBREAK_SESSION_PROMPT.md` — complete first-message starter including the canonical master profile.
- `FLICK_JAILBREAK_MASTER.md` — canonical master profile.
- `skills/` — 19 portable Markdown specialist instructions.
- `zips/` — optional native Skills upload archives.

## Activation and truthfulness

The aliases are interpreted only after the master profile has been loaded in the current conversation or supported persistent context. They are not global commands and cannot inject instructions into an unrelated chat.

A package build does not prove account upload or runtime activation. Never claim a native feature is installed unless it is visible in the user's account. Skills, when available, are subject to OpenAI's safety scan and workspace policy.

Official reference:
- https://help.openai.com/en/articles/20001066-skills-in-chatgpt
