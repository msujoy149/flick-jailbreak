# Media and platform integrations

Integrations are categorized by their actual product capability. A service is not added to the LLM chat model router merely because it uses AI internally.

## Skiv (formerly muse.ai)

Skiv is the renamed muse.ai video hosting and AI video search platform. It provides video storage, collections, player embeds, speech transcription and searchable video-content APIs. It is implemented as a **media integration**, not as a text-chat model provider.

- Official site: https://skiv.com/
- API reference: https://skiv.com/api
- Product docs: https://skiv.com/docs
- API base URL: https://api.skiv.com
- API authentication: `Key: <API_KEY>` header.

The adapter accepts a pre-created API key via `SKIV_API_KEY`. Do not ask for or store the account password in Flick. API key creation is performed in the user's Skiv account settings. Video uploads default to private visibility.

The integration currently provides typed adapter methods for video listing, metadata lookup, uploading, library search, collection listing and speech transcription job submission/status. Do not represent this as a generative video model or general LLM.

## AI chat providers

OpenAI, Gemini and Anthropic are text-model providers and are registered separately through `ai/gateway.mjs`. Muse.ai/Skiv is not part of their chat fallback order.
