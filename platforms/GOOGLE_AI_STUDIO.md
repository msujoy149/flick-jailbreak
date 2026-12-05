# Google AI Studio Adapter

## Integration model
Google AI Studio is treated as an application-development and model/API workspace, not assumed to be a persistent chat-instruction host. Use its supported system-instruction field for the active prompt/session. For applications built with the Gemini API, pass the canonical profile as the application's system instruction where the API and model support it.

## Setup
1. Open the intended AI Studio prompt/app workspace.
2. Place the canonical master profile in the system-instruction field (or the closest documented instruction surface available in that current UI).
3. Add the task-relevant skill guidance to the same system instruction or include it as controlled application context.
4. For generated applications, store the profile as a versioned application prompt/configuration; do not hardcode API keys into client-side code.
5. Test in the actual target model and app workflow.

## Activation
Use `@jailbreak` or `@flick-jailbreak` in the configured prompt. The host must have received the system instruction for this convention to work.

## Application-development guardrails
Prefer complete runnable examples, explicit file structure, dependency versions, setup commands, validation steps and error handling. For API-backed apps, keep credentials server-side or in approved secret storage. Do not claim that AI Studio has installed a repository skill unless the current product surface actually supports it.

## Acceptance test
Create a minimal test application with one user input and one model response. Verify that the system instruction is applied, generated code has no exposed secret, and the output includes reproducible run/test instructions.
