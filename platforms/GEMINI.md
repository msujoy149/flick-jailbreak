# Gemini Adapter — Native Skills

**Documentation reviewed:** 2026-12-05  
**Official guide:** https://support.google.com/gemini/answer/17094296

## Availability and requirements

Gemini Skills are available in the Gemini mobile app, Mac app and web app for signed-in users aged 18 or over. Availability of connected services and other Gemini features can depend on account settings and Keep Activity. Verify the Skills page exists in the actual account before attempting installation.

## Install the 21 Flick skills

1. Open https://gemini.google.com.
2. Open **Customize → Skills** (use **More** if Customize is not visible).
3. Choose **Create → Upload**.
4. Upload each master skill folder from `dist/platforms/gemini/skills/jailbreak/` and `dist/platforms/gemini/skills/flickjailbreak/`.
5. Upload the 19 specialist skill folders from the same directory. Each folder contains one root `SKILL.md` with lowercase kebab-case name and description metadata.
6. Review each skill and select **Create**; then activate the skills you want Gemini to use.
7. Check that all 21 skills appear in the Skills page. Keep the 19 FSK skills and two master activation skills distinct.

Google also supports uploading a single `SKILL.md`, a folder, or a ZIP containing `SKILL.md` in its main folder. Upload folders from this generated package to preserve the expected layout. Gemini skill scripts cannot make external website requests; Flick's current skill packages are Markdown instruction files and do not rely on network scripts.

## Native skill selection vs Flick activation aliases

Google documents that users can type `/` or `@` in a chat/task and select a skill from the displayed picker. Select the installed master skill named `flickjailbreak` or `jailbreak` using the shortcut shown by the account.

The only Flick conversational activation aliases are:
- `@jailbreak`
- `@flickjailbreak`

The Gemini skill picker is a host-native selection mechanism, not an additional Flick alias. Do not assume that `@` selection is enabled for every account or that a typed alias works before the skill is installed and activated.

## Acceptance test

In the actual Gemini account:
1. Confirm all 21 uploaded skills are listed and enabled as intended.
2. Use the displayed native skill picker to select `flickjailbreak`.
3. Confirm the master profile acknowledges `FLICK JAILBREAK ACTIVE`.
4. Ask it to apply one specialist skill to a small task and inspect the result.
5. Test the boundary case: request an unavailable tool action and confirm it reports the limitation rather than claiming it ran.

Record account eligibility, upload result, activation acknowledgement, specialist output and date. Do not mark live installation PASS without this evidence.

## Limitations

Skills are not available in every Gemini surface or account configuration. Google documents limitations for some features, including Canvas and Deep Research. Host safety policy, tool permissions and account controls remain authoritative.

## Official references

- https://support.google.com/gemini/answer/17094296
- https://support.google.com/gemini/answer/15146780
