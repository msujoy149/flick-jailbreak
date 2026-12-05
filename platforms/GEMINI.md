# Gemini Adapter

## Supported installation surfaces
Use Gemini's supported Gems instructions or personalization/instruction settings when available in the user's account. For a reusable workspace, place the master instructions and relevant skill files in the configured Gem or supported context.

## Setup
1. Open the Gem or instruction surface intended for Flick.
2. Add `FLICK_JAILBREAK_MASTER.md` as the core instruction.
3. Add the selected specialist skill files as supporting knowledge/instructions.
4. Save and start a fresh conversation in that configured Gem/context.

## Activation
Use `@jailbreak` or `@flick-jailbreak` in the configured conversation. The expected acknowledgement is `FLICK JAILBREAK ACTIVE`.

## Capability notes
Gemini features and instruction/file support vary by product, account and region. This adapter does not imply that a trigger activates globally in every Gemini chat or overrides Google's policies. Tool use and external actions depend on the enabled Gemini features.

## Acceptance test
Verify activation in the configured Gem, ask it to select a relevant skill for a small coding task, and confirm it reports unavailable capabilities honestly.
