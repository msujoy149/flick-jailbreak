# AI Gateway and Media Integrations

**Status:** Provider-neutral gateway and adapter foundations implemented; real provider calls remain unverified until the user configures API credentials and a live integration test is run.

## Integration categories

Flick deliberately separates text-chat providers from creative/media platforms.

### Chat model providers

- OpenAI — Responses/chat-compatible adapter contract using OpenAI Chat Completions endpoint in this foundation.
- Google Gemini — generateContent and streaming generateContent adapter.
- Anthropic Claude — Messages API and streaming Messages adapter.
- Local models — optional future adapter; not required for initial operation.

The gateway accepts only adapters whose `kind` is `chat` and which implement `complete()` and `stream()`. It normalizes output fields, usage, provider identifiers, and retryable failures. Fallback only occurs when explicitly requested and the selected provider returns an error marked retryable. Streaming never switches providers after a partial response has been emitted.

### Skiv (formerly muse.ai) — media integration

The product at the user's supplied `muse.ai` URL has been renamed **Skiv**. Its March 3, 2026 announcement says the platform, videos, collections, embeds, API keys and account remain the same. Skiv is an AI video hosting, search, transcription and analysis platform—not a general-purpose LLM chat model.

Official references:
- Product: https://skiv.com/
- Rename notice: https://skiv.com/blog/muse-ai-is-now-skiv
- API reference: https://skiv.com/api
- Product documentation: https://skiv.com/docs

The Skiv adapter is registered as `kind: "media"`, not as a chat model. Its API capabilities include:
- Upload a video, defaulting to private visibility.
- List videos and read video metadata.
- Search an owned video library for speech, text, faces, objects, actions and sounds.
- List collections.
- Submit speech transcription and poll its asynchronous job.
- Search inside a public video.

The API uses the `Key` request header. Create the key from the user's Skiv account Settings > API Keys, then supply it to Flick as `SKIV_API_KEY`. Do not request or store the user's Skiv account password in Flick. Video uploads are writes and can incur storage/processing usage, so the eventual UI must clearly explain visibility and obtain the user's approval before upload. Destructive delete/update operations are not exposed by this initial adapter.

### Muse naming precision

The user means the former `muse.ai` video platform at `https://muse.ai/`, now Skiv. This is distinct from Meta's Muse family/models and from unrelated AI video generation products. Do not conflate them.

## Configuration

Set only the provider credentials the user actually has:

- `OPENAI_API_KEY`
- `GEMINI_API_KEY`
- `ANTHROPIC_API_KEY`
- `SKIV_API_KEY`

Optional model defaults:
- `OPENAI_MODEL`
- `GEMINI_MODEL`
- `ANTHROPIC_MODEL`
- `AI_DEFAULT_PROVIDER`

Credentials belong only in the backend runtime's secret environment. Never expose them through frontend code, API responses, browser storage, logs, screenshots or committed files. The `.env.example` contains placeholders only.

## Verification boundary

Current tests use mocked fetch responses to validate adapter contracts, request headers, normalization, media separation, and failure behavior. They do not prove external account access or live provider compatibility. Mark an integration as:
- **MOCK VERIFIED** when its adapter contract tests pass.
- **LIVE VERIFIED** only after a real request using the user's configured key succeeds.
- **NOT CONFIGURED** when no credential is present.

Never display an enabled/connected state just because a key-shaped environment variable exists; a credential health check must actually succeed.
