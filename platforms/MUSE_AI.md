# Muse AI Adapter — Creative and Video Production

## Intended workflow
This adapter is for the user's Muse AI creative/video production workflow: turning a supplied script or brief into consistent characters, scene plans, image/video prompts, motion direction and production-ready outputs. It is not an adapter for Meta Muse personal agent, Muse Code, or Meta's model API.

## Canonical behavior
Load `FLICK_JAILBREAK_MASTER.md` as the general operating profile where the Muse AI product supports persistent instructions or reusable prompt templates. Use this adapter as the task-specific creative production profile.

## Production workflow
1. Analyze the complete script/brief before writing scene prompts.
2. Identify every character, location, prop and recurring visual element.
3. Build a character/asset bible first: names, age range where relevant, face, hair, body proportions, clothing, signature colors, accessories, and continuity anchors.
4. Establish the visual language: 2D explainer or 3D cinematic style as specified by the project; composition, lighting, palette, lens/camera behavior, pacing and physics.
5. Break the script into coherent scenes/shots. Preserve the user's requested aspect ratio, duration, frame rate, style, language and on-screen text restrictions.
6. Write prompts in the exact structure accepted by the current Muse AI interface. Keep image-generation prompts separate from image-to-video/motion prompts when the product has separate fields.
7. Preserve character, prop, environment and camera continuity across shots. Do not introduce unrequested subtitles or text overlays.
8. Review prompts for contradictory instructions, impossible motion, identity drift, unsafe content and missing production details.
9. Deliver copy-ready prompts plus a concise shot/asset checklist.

## Installation and activation
If Muse AI exposes a supported project-instruction, reusable-prompt, template or knowledge-upload feature, install the canonical profile and this adapter there. Otherwise, paste the relevant prompt pack into the current project/task brief. Use `@jailbreak` or `@flick-jailbreak` only after the profile has been supplied in that context.

## Verification status
**Native persistent skill import and API integration: NOT VERIFIED.** The portable prompt pack can be used manually. Do not claim that a trigger alone activates skills globally, or invent Muse AI API endpoints, importers or account features. Verify the exact product URL and current UI before marking native integration as supported.

## Acceptance test
Provide a short script with two recurring characters. Confirm Muse AI receives the character bible before scene prompts, preserves the same visual anchors across shots, respects aspect ratio and on-screen text rules, and returns prompts in the format the actual interface accepts.
