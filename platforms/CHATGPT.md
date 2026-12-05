# ChatGPT Adapter

## Supported installation surfaces
Use ChatGPT's supported personalization/instruction surfaces available to the account, such as Custom Instructions or a Project's instructions. If the user uses a custom GPT or workspace feature, install the canonical master instructions and relevant skill content through that feature's supported configuration.

## Setup
1. Open ChatGPT settings and locate the supported instruction/personalization surface, or open the target Project's instructions.
2. Paste the contents of `FLICK_JAILBREAK_MASTER.md`.
3. Add only the relevant specialist skill instructions, or attach the repository files if the selected workspace supports file references.
4. Save and start a new conversation in that configured context.

## Activation
In a conversation that inherits the configured instructions, send `@jailbreak` or `@flick-jailbreak`. The assistant should acknowledge `FLICK JAILBREAK ACTIVE` and apply the loaded profile.

## Capability notes
A text trigger is a convention interpreted by loaded instructions; it is not a native global command registered in every ChatGPT chat. Custom instructions, Projects, GPTs, connectors and tools vary by plan and workspace. Tool execution depends on the tools actually enabled in that conversation.

## Acceptance test
Ask the assistant to identify the active profile, list the installed skill names, inspect a supplied test file, make a small requested change and report the checks actually performed. Confirm it does not claim unavailable tools or hidden platform access.
