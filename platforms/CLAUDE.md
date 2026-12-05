# Claude Adapter

## Supported installation surfaces
Use Claude's supported project instructions and project knowledge features. For reusable behavior, create a dedicated Flick project and add the canonical master instructions to its project instructions.

## Setup
1. Create or open the Flick project.
2. Add `FLICK_JAILBREAK_MASTER.md` to project instructions.
3. Upload or add relevant specialist skill files to project knowledge.
4. Start a conversation inside that project.

## Activation
Send `@jailbreak` or `@flick-jailbreak` inside the configured project. Expected acknowledgement: `FLICK JAILBREAK ACTIVE`.

## Capability notes
Project instructions and knowledge apply within their configured scope; they do not automatically alter unrelated Claude conversations. Connector/tool access depends on the user's account and enabled integrations.

## Acceptance test
Confirm the project instructions are active, select the appropriate skill for a supplied task, and perform a small file/code review using only actually available context and tools.
