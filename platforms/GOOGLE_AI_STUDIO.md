# Google AI Studio Adapter — Build Mode

## Recommended integration
Use Google AI Studio **Build mode** to import the Flick GitHub repository as the application/project context. Google documents GitHub import from the Add files (+) menu in the Build prompt input. This gives the agent access to the project files without requiring a Flick-hosted backend.

## Setup
1. Open Google AI Studio and select Build mode.
2. In the prompt input, select **Add files (+) → Import from GitHub**.
3. Import `msujoy149/flick-jailbreak` and choose the intended branch.
4. Start with this instruction: "Read FLICK_JAILBREAK_MASTER.md and platforms/GOOGLE_AI_STUDIO.md. Treat them as the project-level Flick workflow. Read only the specialist SKILL.md files relevant to my task."
5. For an application prompt that does not use GitHub import, paste the canonical master profile into the system instruction and add only relevant skill prompts from `prompts/`.

## Activation
In the imported project context, type `@jailbreak`, `@flickjailbreak`, or `@flickjailbreak`. The alias works only after the agent has read the canonical profile in the current project context.

## Application-development workflow
Ask for complete file-level implementation, explicit dependency/version details, server-side secret handling, a runnable preview, and reproducible validation. Review changes in the Code tab and run the actual preview/tests. AI Studio Build mode can generate full-stack web apps and native Android apps; its runtime is separate from Flick's portable repository.

## Acceptance test
Import the repository, ask the agent to summarize the master profile, then request a small app change. Verify it inspects the existing files, makes the change, runs supported checks, and reports evidence accurately.

## Limitations
This is a repository-context integration, not a native AI Studio Skills installer. API keys and app deployment are separate from installing Flick's instruction/skill package.

Official reference:
- https://ai.google.dev/gemini-api/docs/aistudio-build-mode
