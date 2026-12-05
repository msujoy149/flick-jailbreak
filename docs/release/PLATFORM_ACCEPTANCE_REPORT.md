# Seven-Platform Acceptance Report

**Candidate commit with successful package integrity checks:** `3d207b8fed3b0245086c2cf8602d65ae2b51ae88`  
**Portable package workflow run:** `47541948577` — PASS
**Main artifact:** `flick-jailbreak-portable-packages`, ID `15941547899`, 431,867 bytes  
**SHA-256:** `d7730512ee64f7f2ada443f41a242db73a41870800015a9b1871f422f1f2acb3`  
**Documentation review date:** 2026-12-05  
**Overall platform status:** PARTIALLY VERIFIED — all seven package layouts are generated and integrity-tested; live account import and invocation remain owner actions.

## Platform matrix

| Platform | Package format / contents | Official installation surface checked | Live import | Alias activation | Specialist invocation |
|---|---|---|---|---|---|
| ChatGPT | PASS — 19 specialist ZIPs + 2 master skill ZIPs; each ZIP preserves the canonical source | PASS — Skills upload for eligible workspaces; fallback through Custom Instructions/Project | BLOCKED — requires an eligible logged-in workspace and upload permission | BLOCKED — account upload not available in this environment | BLOCKED — requires installed skill in the user's account |
| Gemini | PASS — 19 specialist skill folders + 2 master skill folders with root `SKILL.md` and metadata | PASS — official Skills page supports upload of SKILL.md, folders and ZIPs | BLOCKED — requires a signed-in eligible Gemini session | BLOCKED — native picker and account shortcut cannot be tested here | BLOCKED — requires uploaded/enabled skill |
| Claude | PASS — 19 specialist ZIPs + 2 master skill ZIPs; each archive has one uppercase `SKILL.md` | PASS — official Customize → Skills upload flow; Project fallback documented | BLOCKED — requires a logged-in Claude account and supported plan/settings | BLOCKED — requires uploaded skill | BLOCKED — requires installed skill and live conversation |
| Claude Code | PASS — replacement artifact includes all 21 `.claude/skills/` files and canonical master profile | PASS — documented project-level `.claude/skills/` layout | BLOCKED — user's local Claude Code runtime is not connected | BLOCKED — local instruction discovery not testable here | BLOCKED — requires local host invocation |
| Codex | PASS — replacement artifact includes all 21 `.agents/skills/` files and canonical master profile | PASS — repository instructions and skill-folder format documented | BLOCKED — user's local Codex runtime is not connected | BLOCKED — local instruction discovery not testable here | BLOCKED — requires local host invocation |
| Muse AI | PASS — creative/video workflow adapter and 19 specialist Markdown prompt references; two master profile aliases documented | NOT APPLICABLE — no verified native skill importer/API is claimed; manual project/task prompt pack is the supported package | BLOCKED — requires the user's Muse AI session for manual prompt testing | BLOCKED — requires the profile to be supplied to the actual task/project context | BLOCKED — requires a real script/brief in the product |
| Google AI Studio | PASS — 19 specialist prompt references, master profile and Build-mode instructions | PASS — official Build mode GitHub import is documented; this is not a native Skills installer | BLOCKED — requires a signed-in AI Studio project and GitHub import | BLOCKED — requires the imported project context | BLOCKED — requires a live Build-mode task |

## Host-native skill selection is separate from Flick aliases

The platform adapters now distinguish each host's native skill-discovery mechanism from Flick's canonical conversational aliases:

- ChatGPT: eligible Skills workspaces use the Skills page and native `@` skill selection; accounts without Skills use the documented Custom Instructions/Project fallback.
- Gemini: use the host Skills picker after upload; the picker is not an additional Flick alias.
- Claude: upload and enable custom Skills where supported; Claude can select enabled skills automatically.
- Claude Code: discovers project skills from `.claude/skills/`; the guide does not define a Flick slash-command alias.
- Codex: discovers project skills from `.agents/skills/` and uses native `$skill` selection. `$jailbreak` and `$flickjailbreak` are host selectors, not additional Flick aliases.
- Muse AI: manual prompt/project context only; no native importer or API is claimed.
- Google AI Studio: Build-mode GitHub project context; this is not a native Skills installer.

No `@flick-jailbreak`, extra Flick alias or Flick slash-based activation shortcut is permitted.

## Package-level verification

The latest main-branch artifact on run `47541169911` (artifact `15940769108`, 431,429 bytes, SHA-256 `8e83f5582b21d0eafb7f4ef320e01374a71912b572c336fc16d0d2536ad4ecaf`) was downloaded and independently inspected. The outer ZIP passed `unzip -t`; it contains 232 entries and the seven approved target IDs. Codex and Claude Code each include 21 hidden skill files (19 specialist skills plus 2 master skills). The manifest explicitly sets `liveVerified: false` for every target. The build-tree integrity tests verify:

- Exactly seven approved platform target IDs.
- All 19 canonical specialist instruction bodies are preserved in each of the seven generated targets.
- ZIP archives contain the expected single `SKILL.md` file.
- Both approved master aliases, `@jailbreak` and `@flickjailbreak`, are present in each target's canonical master profile.
- The forbidden hyphenated alias and undocumented `/jailbreak` activation are absent.
- Generated manifest explicitly sets `liveVerified: false`; package generation does not imply account installation.

## Generated installation-guide verification

PR #49 completed the portable Codex and Claude Code installation instructions. The latest main package archive was downloaded and inspected:

- Codex `INSTALL.md`: copy or merge `AGENTS.md`, copy `.agents/skills/`, then use Codex-native `$jailbreak` / `$flickjailbreak` selection. These are not additional Flick aliases.
- Claude Code `INSTALL.md`: copy or merge `CLAUDE.md`, copy `.claude/skills/`, and rely on native automatic skill discovery. No Flick slash-based activation shortcut is defined.
- Package regression tests verify the install instructions and preserve only `@jailbreak` and `@flickjailbreak` as Flick aliases.

## Official product documentation reviewed

- ChatGPT Skills: https://help.openai.com/en/articles/20001066-skills-in-chatgpt
- Gemini Skills: https://support.google.com/gemini/answer/17094296
- Claude Skills: https://support.claude.com/en/articles/12512180-use-skills-in-claude
- Claude Code / Agent Skills: https://code.claude.com/docs/en/skills
- Codex / Agent Skills: https://developers.openai.com/codex/skills
- Google AI Studio Build mode: https://ai.google.dev/gemini-api/docs/aistudio-build-mode

## Owner actions required for final live acceptance

For each account-based product, import the package using the documented UI, verify both master aliases in the loaded profile context, invoke at least one specialist skill, run one boundary case and capture the actual product/version, date and result. Do not send passwords, cookies or API keys to ChatGPT.

Muse AI and Google AI Studio are not described as native skill installers: verify the prompt/context workflow in the actual product rather than marking a nonexistent native importer as passed.

No platform is marked live-verified by this report.
