# Gemini Adapter — Native Skills

## Current installation model
As of December 2026, Gemini Apps is transitioning personal Google accounts from Gems to Skills. Personal accounts age 18+ transitioned on November 17, 2026; existing Gems become read-only until removal on December 17, 2026. Use the native **Skills** surface rather than relying on Gems for a new installation.

## Install the two master activation skills
1. Open Gemini at https://gemini.google.com.
2. Open the sidebar, then **Customize → Skills**.
3. Choose **Create → Upload** (or the current upload option).
4. Upload `jailbreak/SKILL.md` and `flick-jailbreak/SKILL.md` from `dist/platforms/gemini/skills/`.
5. Upload the relevant specialist `SKILL.md` files from the same directory. The package contains all 19 FSK baseline skills.
6. Enable the skills you want active.

## Activation
Gemini's native Skills invocation currently uses `/skill-name`; Google says `@skill-name` is coming. Use:
- `@flickjailbreak`
- `/flickjailbreak`

The master skill also recognizes the conversational aliases `@jailbreak` and `@flickjailbreak` when the skill instructions are already loaded. Do not promise that @ syntax is available before Google enables it for the account.

## Acceptance test
In a fresh Gemini chat, invoke `/flickjailbreak`. Confirm it acknowledges `FLICK JAILBREAK ACTIVE`, routes a small task to one of the installed FSK skills, and reports only capabilities/tools actually available.

## Limitations
Skills are currently available in Gemini web and Mac app for eligible personal accounts; feature support differs across Gemini tools. Google currently documents that Skills do not work with some features such as Canvas and Deep Research. Work/school account rollout is scheduled later. Host limits and policies remain authoritative.

Official references:
- https://support.google.com/gemini/answer/18560919
- https://support.google.com/gemini/answer/15146780
