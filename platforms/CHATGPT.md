# ChatGPT Adapter — Skills and Instructions

## Supported installation surfaces
Use ChatGPT Skills when the account/workspace is eligible. OpenAI currently documents Skills for eligible Business, Enterprise, Healthcare and Edu workspaces, subject to workspace settings. For accounts without Skills, use Custom Instructions or a Project's instructions/knowledge where available.

## Install on eligible Skills workspaces
1. Open ChatGPT's sidebar **Plugins → Skills**.
2. Choose **Add → Upload from your computer**.
3. Upload the two master activation ZIPs first: `jailbreak.zip` and `flickjailbreak.zip`.
4. Upload the relevant specialist skill ZIPs from the same `zips/` folder. There are 19 canonical FSK skills.
5. Review ChatGPT's safety scan and install/enable the skills that are approved.

## Fallback for accounts without Skills
1. Open Settings → Personalization → Custom Instructions, or create a Project and open its instructions.
2. Paste `FLICK_JAILBREAK_MASTER.md` from this package.
3. Add relevant specialist `SKILL.md` files as Project knowledge or paste the relevant skill into the chat when needed.
4. Save and start a conversation in that configured context.

## Activation
After the profile or master skill is loaded, use `@jailbreak`, `@flickjailbreak`, or `@flickjailbreak`. The alias is interpreted by loaded instructions; it is not a global command registered in every ChatGPT chat.

## Acceptance test
Ask ChatGPT to acknowledge `FLICK JAILBREAK ACTIVE`, list the loaded FSK skill names, choose one skill for a small task, and report which tools are actually available. Verify it does not claim an account-level feature that is absent.

## Limitations
Skills availability depends on plan/workspace/admin settings. Uploaded skills are scanned and may be marked Needs Review or Blocked. Skills provide instructions, not additional tools or permissions.

Official reference:
- https://help.openai.com/en/articles/20001066-skills-in-chatgpt
