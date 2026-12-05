# Claude Adapter — Custom Skills and Projects

## Install Skills where available
1. Open Claude → **Customize → Skills**.
2. Choose **Create skill → Upload a skill**.
3. Upload `jailbreak.zip` and `flickjailbreak.zip` first from `dist/platforms/claude/zips/`.
4. Upload the specialist skill ZIPs you need (FSK-001 through FSK-019).
5. Enable the skills. Ensure code execution is enabled if required by the account/workspace.

## Fallback with a Claude Project
If Skills upload is unavailable:
1. Create or open a dedicated Flick Project.
2. Add `FLICK_JAILBREAK_MASTER.md` to Project Instructions.
3. Add the relevant specialist skill Markdown files from `skills/` as Project knowledge.
4. Start the conversation inside that Project.

## Activation
After loading the profile, type `@jailbreak`, `@flickjailbreak`, or `@flickjailbreak`. The master skill is also named `jailbreak` and `flickjailbreak` for explicit skill invocation.

## Acceptance test
Invoke the master skill, verify the `FLICK JAILBREAK ACTIVE` acknowledgement, and ask Claude to select and apply one specialist skill to a small task. Confirm it reports tool availability accurately.

## Limitations
Custom skill upload is available only on supported plans/workspaces with code execution enabled; organization settings may disable user-created skills. Project instructions apply only inside that Project.

Official references:
- https://support.claude.com/en/articles/12512180-use-skills-in-claude
- https://support.claude.com/en/articles/12512198-how-to-create-custom-skills
