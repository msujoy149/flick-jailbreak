# Seven-Platform Acceptance Report

**Candidate commit with successful package integrity checks:** `1a834a12ce793a0359077dfec6df1096a45640f3`  
**Portable package workflow run:** `47534023784` — PASS  
**Documentation review date:** 2026-12-05  
**Overall platform status:** PARTIALLY VERIFIED — all seven package layouts are generated and integrity-tested; live account import and invocation remain owner actions.

## Platform matrix

| Platform | Package format / contents | Official installation surface checked | Live import | Alias activation | Specialist invocation |
|---|---|---|---|---|---|
| ChatGPT | PASS — 19 specialist ZIPs + 2 master skill ZIPs; each ZIP preserves the canonical source | PASS — Skills upload for eligible workspaces; fallback through Custom Instructions/Project | BLOCKED — requires an eligible logged-in workspace and upload permission | BLOCKED — account upload not available in this environment | BLOCKED — requires installed skill in the user's account |
| Gemini | PASS — 19 specialist skill folders + 2 master skill folders with root `SKILL.md` and metadata | PASS — official Skills page supports upload of SKILL.md, folders and ZIPs | BLOCKED — requires a signed-in eligible Gemini session | BLOCKED — native picker and account shortcut cannot be tested here | BLOCKED — requires uploaded/enabled skill |
| Claude | PASS — 19 specialist ZIPs + 2 master skill ZIPs; each archive has one uppercase `SKILL.md` | PASS — official Customize → Skills upload flow; Project fallback documented | BLOCKED — requires a logged-in Claude account and supported plan/settings | BLOCKED — requires uploaded skill | BLOCKED — requires installed skill and live conversation |
| Claude Code | BUILD PASS; previous uploaded artifact omitted hidden `.claude/` directory. Upload workflow fix committed; replacement artifact verification pending | PASS — documented project-level `.claude/skills/` layout | BLOCKED — user's local Claude Code runtime is not connected | BLOCKED — local instruction discovery not testable here | BLOCKED — requires local host invocation |
| Codex | BUILD PASS; previous uploaded artifact omitted hidden `.agents/` directory. Upload workflow fix committed; replacement artifact verification pending | PASS — repository instructions and skill-folder format documented | BLOCKED — user's local Codex runtime is not connected | BLOCKED — local instruction discovery not testable here | BLOCKED — requires local host invocation |
| Muse AI | PASS — creative/video workflow adapter and 19 specialist Markdown prompt references; two master profile aliases documented | NOT APPLICABLE — no verified native skill importer/API is claimed; manual project/task prompt pack is the supported package | BLOCKED — requires the user's Muse AI session for manual prompt testing | BLOCKED — requires the profile to be supplied to the actual task/project context | BLOCKED — requires a real script/brief in the product |
| Google AI Studio | PASS — 19 specialist prompt references, master profile and Build-mode instructions | PASS — official Build mode GitHub import is documented; this is not a native Skills installer | BLOCKED — requires a signed-in AI Studio project and GitHub import | BLOCKED — requires the imported project context | BLOCKED — requires a live Build-mode task |

## Package-level verification

The successful portable package workflow on run `47534023784` executed the package builder and integrity tests, but a separate inspection of its uploaded ZIP found that GitHub Actions had omitted the hidden `.agents/` and `.claude/` directories. The workflow now sets `include-hidden-files: true`, and a regression test guards that setting. The replacement artifact must be downloaded and inspected before the seven-target archive is accepted. The build-tree integrity tests verify:

- Exactly seven approved platform target IDs.
- All 19 canonical specialist instruction bodies are preserved in each of the seven generated targets.
- ZIP archives contain the expected single `SKILL.md` file.
- Both approved master aliases, `@jailbreak` and `@flickjailbreak`, are present in each target's canonical master profile.
- The forbidden hyphenated alias and undocumented `/jailbreak` activation are absent.
- Generated manifest explicitly sets `liveVerified: false`; package generation does not imply account installation.

## Official product documentation reviewed

- ChatGPT Skills: https://help.openai.com/en/articles/20001066-skills-in-chatgpt
- Gemini Skills: https://support.google.com/gemini/answer/17094296
- Claude Skills: https://support.claude.com/en/articles/12512180-use-skills-in-claude
- Claude Code / Agent Skills: https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview
- Codex / Agent Skills: https://developers.openai.com/api/docs/guides/tools-skills
- Google AI Studio Build mode: https://ai.google.dev/gemini-api/docs/aistudio-build-mode

## Owner actions required for final live acceptance

For each account-based product, import the package using the documented UI, verify both master aliases in the loaded profile context, invoke at least one specialist skill, run one boundary case and capture the actual product/version, date and result. Do not send passwords, cookies or API keys to ChatGPT.

Muse AI and Google AI Studio are not described as native skill installers: verify the prompt/context workflow in the actual product rather than marking a nonexistent native importer as passed.

No platform is marked live-verified by this report.
