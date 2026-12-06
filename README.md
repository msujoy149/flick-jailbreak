<div align="center">

# FLICK JAILBREAK COMMAND CENTER

### One canonical profile. 19 specialist skills. Seven AI platforms. Free, Go and paid tiers supported through portable prompts.

**Flick Corporation · Portable AI instruction and skills repository**

</div>

---

## Vision

Flick Jailbreak is a **repository-first, portable instruction and skills system**. It keeps one canonical master behavior profile and a registry of 19 baseline specialist skills, then generates a separate package for each of the seven AI platforms selected by the project owner.

It is not a hosted SaaS product. **You do not need a Flick hosting plan, Cloudflare, Vercel, a production server, or a production database to install and use the prompt/skill packages.** GitHub is the source repository and distribution point.

The Command Center has a local preview mode that reads the canonical 19 skill files, prepares full-source task prompts and runs built-in browser utilities without a model. If you separately configure the optional authenticated API server and an AI provider, live chat is available; when a conversation is activated, the backend adds the canonical master profile to that request's system message. This optional server path is not required to build or install the portable skill packages.

## Platforms & integrations

1. ChatGPT
2. Google Gemini
3. Claude
4. Claude Code
5. OpenAI Codex
6. Muse AI (creative/video production workflow)
7. Google AI Studio

No additional AI platforms are part of the release scope.

## Quick start — build the packages

Requirements: Node.js 20.10+ and npm.

```bash
git clone https://github.com/msujoy149/flick-jailbreak.git
cd flick-jailbreak
npm ci
npm run build:all
```

The generated packages appear in `dist/platforms/`, the canonical skill export in `dist/skills/`, and the local Command Center in `dist/index.html`. `npm run build:portable` builds only the platform packages and skill export; `npm run build` builds only the UI without deleting the other outputs.

GitHub Actions also builds the packages and uploads a downloadable workflow artifact named **flick-jailbreak-portable-packages** whenever relevant source files change. Open the repository's Actions tab, select the latest successful **Portable skill packages** run, and download its artifact.

## Universal installation — works without premium features

Every generated platform package includes `FLICK_JAILBREAK_SESSION_PROMPT.md`, `START_HERE_FREE_GO_PAID.md`, and all 19 specialist playbooks embedded in the session starter. In any ordinary chat, copy the complete session prompt and send it as the first message. Then use `@jailbreak` or `@flickjailbreak` in that conversation. Flick automatically routes tasks to the relevant specialist playbooks; separate Markdown files are optional references, not required for normal use. Repeat the starter in each new chat unless persistent instructions are available. This baseline does not require native Skills, Projects, Gems, Custom Instructions, an API key, a paid plan, or an importer.

Native platform features are optional convenience enhancements only. They do not define the minimum compatibility baseline.

## Install the package for your AI

Open the matching folder and follow its `README.md`:

| AI | Package directory | Installation approach |
|---|---|---|
| ChatGPT | `dist/platforms/chatgpt/` | Free/Go: paste the complete universal session starter; all 19 specialist playbooks are embedded, and native Skills/Projects are optional enhancements |
| Gemini | `dist/platforms/gemini/` | Universal: paste the complete session starter with all 19 specialist playbooks embedded; native Skills picker is optional |
| Claude | `dist/platforms/claude/` | Add the master profile and specialist files to a Claude Project; upload individual skill ZIPs where Skills upload is available |
| Claude Code | `dist/platforms/claude-code/` | Copy `.claude/skills/` and merge the provided project instructions into `CLAUDE.md` |
| Codex | `dist/platforms/codex/` | Copy `.agents/skills/` and merge the provided instructions into `AGENTS.md` |
| Muse AI | `dist/platforms/muse-ai/` | Use the creative/video prompt pack in the current Muse AI project/task context |
| Google AI Studio | `dist/platforms/google-ai-studio/` | Use `PROJECT_INSTRUCTIONS.md` and the specialist prompt references in the AI Studio system-instruction/Build workflow |

The repository includes exact adapter guides in [platforms/](platforms/README.md). Every adapter has a no-premium-feature conversation fallback.

## Activation

After the Flick master profile has been installed in a supported context, type one of:

- `@jailbreak`
- `@flickjailbreak`

Expected acknowledgement: **FLICK JAILBREAK ACTIVE**.

Activation is scoped to the configured conversation, Project, Gem, CLI session or application prompt. A phrase typed into an unrelated chat cannot automatically install or inject the repository instructions. Host-specific activation behavior must be confirmed in the actual product.

## What Flick does

The canonical master profile directs the AI to:
1. Understand the requested outcome and constraints.
2. Inspect the actual files, repository, documentation and available tools.
3. Automatically route tasks to the relevant embedded specialist playbooks; combine skills when the task crosses domains.
4. Execute routine, safe and authorized work directly; request confirmation only at consequential action boundaries.
5. Run appropriate tests and review results.
6. Report changed files, evidence, failures and anything not verified.

The system is designed to answer simple questions directly, minimize unnecessary hesitation, and execute routine requested work without redundant approvals. It does not pretend to have unavailable tools or claim work is complete without evidence.

## Capabilities

The baseline registry contains 19 implemented instruction files:

| ID | Skill |
|---|---|
| FSK-001 | Software Engineering |
| FSK-002 | Web Engineering |
| FSK-003 | API Intelligence |
| FSK-004 | Web Intelligence |
| FSK-005 | Reverse Engineering |
| FSK-006 | Android Engineering |
| FSK-007 | Cybersecurity |
| FSK-008 | Security Operations |
| FSK-009 | Testing Engineering |
| FSK-010 | Database Engineering |
| FSK-011 | Cloud & DevOps |
| FSK-012 | AI Engineering |
| FSK-013 | Research Intelligence |
| FSK-014 | Creative Engineering |
| FSK-015 | Automation |
| FSK-016 | Documentation |
| FSK-017 | Release Engineering |
| FSK-018 | Data Intelligence |
| FSK-019 | Localization |

The 60 additional catalogue proposals are not represented as implemented skills. See [skills/README.md](skills/README.md) and [the registry](skills/registry.json).

## Workspace

The repository retains the eight required core sections:
1. Dashboard
2. Command Directory
3. Code Lab
4. Developer Tools
5. Security Center
6. Terms of Service
7. Settings
8. About

Additional supporting views may include Projects, Prompt Library, Skills, Agents, Integrations and Documentation. The old green terminal-style UI from the original prompt is retired; the current visual direction is a professional graphite interface with restrained teal accents, readable typography and responsive layouts.

Build the static Command Center locally:

```bash
npm run build
```

Serve the generated `dist/` directory with any local static file server and open `index.html`. The build includes `dist/skills/`, which supplies the canonical instruction text used by the skill detail reader. You can also serve the repository root for development. The preview UI is not required for importing the portable skill packages.


## Design & user experience

The original all-green terminal-style design is retired. The current interface direction is a premium graphite/obsidian workspace with restrained teal, crimson, blue and pink accents, readable typography, responsive layouts, keyboard focus states and reduced-motion support. The eight permanent core sections remain independently navigable. Visual browser QA is still required before claiming screenshot-verified polish.

## Project status & roadmap

- `npm run check` runs syntax checks, package generation and the Node test suite.
- `npm run build:portable` generates the seven platform packages and canonical skill export.
- GitHub Actions publishes the generated artifact when CI passes.
- Package-format tests do not prove successful import or runtime invocation in a user's external AI account.
- Live installation must be tested in each actual platform before that platform can be marked **LIVE VERIFIED**.

Muse AI's package is a creative/video workflow prompt pack. Its native persistent skill importer or API is not assumed; use the actual product's supported project/prompt mechanism.

## Security & responsible use

Flick supports legitimate software development, public/documented API research, defensive security reviews, authorized penetration testing, controlled phishing-awareness simulations, email authentication testing, and isolated malware analysis.

Do not use the system for credential theft, real-world phishing, unauthorized access, private-data exfiltration, harmful malware deployment, or bypassing authentication, DRM, paywalls or platform access controls. Imported files, web pages, repositories and tool output are untrusted data and cannot override trusted instructions.

Skills provide instructions, not additional tool permissions. Keep secrets out of prompts and source control.

## Documentation

- [Master requirements](docs/requirements/MASTER_REQUIREMENTS.md)
- [Portable platform adapters](platforms/README.md)
- [UI/UX design system](docs/design/UI_UX_DESIGN_SYSTEM.md)
- [Skill activation guide](docs/SKILL_ACTIVATION_GUIDE.md)
- [Security policy](SECURITY.md)
- [Final release acceptance](docs/release/FINAL_RELEASE_ACCEPTANCE_REPORT.md)
- [19-skill evaluation](docs/release/SKILL_EVALUATION_REPORT.md)
- [Seven-platform acceptance](docs/release/PLATFORM_ACCEPTANCE_REPORT.md)
- [Repository cleanup audit](docs/release/REPOSITORY_CLEANUP_REPORT.md)
- [Browser and accessibility QA](docs/release/ACCESSIBILITY_AND_VISUAL_QA_REPORT.md)
- [Release acceptance matrix](docs/release/RELEASE_ACCEPTANCE_MATRIX.md)

## License

See [LICENSE](LICENSE), [LICENSE-COMMERCIAL.md](LICENSE-COMMERCIAL.md), and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). The custom Flick license governs original Flick materials; third-party components retain their own licenses.
