# Muse AI Adapter — Meta Muse Personal Agent

## Product identity
This adapter targets **Muse, Meta's personal AI agent app** at https://ai.meta.com/muse/ — not Muse Code, not the Meta Model API, and not a generic Meta model endpoint.

Meta describes Muse as a personal agent that can work through multi-step tasks, browse using its secure VM, connect to supported apps, and build tools. Actions remain subject to Muse's permissions and approval controls.

## Installation and customization status
**Persistent custom system-instruction or third-party skill-import support is NOT VERIFIED.** Do not claim that this repository can install a global jailbreak prompt or native skills into the Muse app until Meta documents such a surface or it is confirmed in the user's account.

## Supported practical workflow
1. Use Muse's native conversation interface to provide the Flick task brief or the relevant compact profile excerpt when needed.
2. Ask Muse to follow the Flick operating loop: understand, inspect, plan, execute, verify and report.
3. Connect only the apps and services required for the task, using Muse's own account connection and permission flow.
4. Review/approve actions whenever Muse requests authorization.
5. Keep the canonical master profile and skills in this repository as the source of truth; do not assume Muse retains them across chats unless its product explicitly confirms persistent memory/instruction support.

## Activation convention
When the user types `@jailbreak` or `@flick-jailbreak` after supplying the profile in a Muse conversation, interpret it as a request to apply the supplied Flick workflow to that conversation. The trigger alone cannot load repository files or change Muse's built-in behavior.

## Acceptance test
In the actual Muse app, provide a short Flick profile excerpt and invoke `@flick-jailbreak`. Verify whether Muse follows the workflow, can access only user-connected tools, requests approvals as designed, and reports completion accurately. Record whether the profile persists in a new conversation. Until tested, status remains **NOT VERIFIED**.

## Official product reference
- https://ai.meta.com/muse/
- https://dev.meta.ai/docs/overview (Meta Model API and Muse Code are separate developer products; they are not the target of this adapter)
