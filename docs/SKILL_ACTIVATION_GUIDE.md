# Flick Skill Activation Guide

## What a skill is

A Flick skill is a reusable, task-specific instruction set. Its canonical source is the matching `skills/FSK-XXX/SKILL.md` file, listed in `skills/registry.json`. A skill describes its scope, required workflow, safety boundaries, expected outputs and evidence standards. It is not a separately trained AI model, an executable binary, or an automatic guarantee that a task will be completed.

## When a skill should be used

Choose a skill when the task falls within its declared scope. Examples:

- Review application code or plan a refactor → FSK-001 Software Engineering.
- Build or debug a responsive website → FSK-002 Web Engineering.
- Inspect an API contract or test an authorized endpoint → FSK-003 API Intelligence.
- Analyze a website's technology and behavior → FSK-004 Web Intelligence.
- Perform authorized static/dynamic application analysis → FSK-005 Reverse Engineering.
- Inspect an APK you own or are authorized to assess → FSK-006 Android Engineering.
- Threat model or review code defensively → FSK-007 Cybersecurity.
- Respond to a security incident or examine authorized forensic artifacts → FSK-008 Security Operations.
- Design regression or performance tests → FSK-009 Testing Engineering.
- Design schemas or review migrations → FSK-010 Database Engineering.
- Plan CI/CD or infrastructure changes → FSK-011 Cloud & DevOps.
- Design AI agents or MCP integrations → FSK-012 AI Engineering.
- Research a technical question and verify sources → FSK-013 Research Intelligence.
- Plan visual, image, video or audio workflows → FSK-014 Creative Engineering.
- Automate an authorized repetitive workflow → FSK-015 Automation.
- Write technical/API documentation → FSK-016 Documentation.
- Prepare a release, package or rollback plan → FSK-017 Release Engineering.
- Analyze structured data, metrics or logs → FSK-018 Data Intelligence.
- Translate/localize a product and validate language → FSK-019 Localization.

## Universal activation — Free, Go and accounts without native Skills\n\nEvery platform package contains `FLICK_JAILBREAK_SESSION_PROMPT.md` and 19 portable Markdown skill files. In a normal chat, paste the complete session starter as the first message. It includes the canonical master profile and requires no paid feature, native Skills importer, Project/Gem, Custom Instructions, API key or extension. Wait for `FLICK JAILBREAK ACTIVE`. Then send the task. For specialist depth, paste only the relevant `skills/FSK-XXX-*.md` file into the same conversation. Repeat the starter in each new conversation unless the host offers a supported persistent instruction surface.\n\nThis is conversation-level instruction loading, not an account-level installation. The two aliases work only after the profile has been loaded in that conversation. Model access, tools, context and usage limits remain controlled by the provider.\n\n## How to activate a skill today

1. Open **Skills** in Flick.
2. Search by name or ID and select **Prepare skill prompt**.
3. Flick copies a portable activation prompt containing the skill ID, name, scope and task placeholder.
4. Paste it into the supported AI/developer platform where you are working, then replace the task placeholder with your actual request.
5. For the full workflow, also import or copy the canonical `SKILL.md` from the repository, or use the platform-specific package generated under `dist/platforms/`.
6. Give the AI the relevant files/context and explicitly approve any action that changes files, accesses external systems or has security impact.
7. Ask for tests and evidence; do not treat a model's claim as proof that a change ran successfully.

## How automatic selection is intended to work

The future Flick runtime will classify the user's natural-language task, match it against skill metadata, select one or more relevant skills, show the selection and rationale, and then invoke the approved platform adapter. Users will not need to memorize slash commands. Multi-skill tasks may combine (for example) Web Engineering + API Intelligence + Testing Engineering.

## Current implementation boundary

- The 19 baseline canonical instruction files exist and are packaged for all seven targets as plain Markdown, with optional native formats where supported.
- The Skills screen can prepare a portable activation prompt.
- The current static frontend preview does **not** call a live AI model, automatically load the full SKILL.md into a model context, execute tools, or orchestrate skills at runtime.
- The 60 entries FSK-020–FSK-079 are proposals in the UI catalogue, not implemented canonical skills. Do not represent them as available runtime capabilities.
- Platform package generation and tests verify package structure, not live invocation in every third-party product.

This distinction is deliberate: instruction content, platform packaging and live runtime execution are separate verification stages.

 
## On-demand chat activation aliases

Flick must not activate globally merely because the repository or package is installed. In a host that has loaded the Flick project instructions, the following aliases are equivalent:

- `@jailbreak`
- `@flickjailbreak`
- 

When any alias appears anywhere in a conversation message, activate Flick instructions for that conversation only, remove the alias from the task text, and keep the activation state scoped to that conversation/thread. A new or unrelated conversation starts inactive unless its own user explicitly activates Flick. Do not modify other conversations or account-wide instructions.

This convention works only in hosts where the Flick instruction file, skill package, or adapter has actually been installed and loaded. A repository URL alone cannot intercept arbitrary chats in third-party products. Each platform adapter must document its supported project/workspace-level activation mechanism. The current browser preview demonstrates local per-chat state only; it does not call a live model or execute skills.

## Task boundaries

Use the specialist skills for legitimate, authorized work. Support safe demonstrations, defensive security testing with explicit authorization, analysis of user-owned media streams, and documented/public API integration. Do not facilitate credential theft, deceptive credential-harvesting pages, unauthorized access, private API extraction for access circumvention, or bypassing DRM/access controls.
