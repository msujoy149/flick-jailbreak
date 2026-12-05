# AI Providers and Platform Skill Integrations

**Purpose:** Make Flick's reusable Skills, Agents, Master Instructions and task workflows available across supported AI platforms. This is not a video-editing or video-hosting integration.

## Core design

Flick has two related but distinct integration layers:

1. **Model providers** supply inference to Flick's own backend gateway.
2. **Platform adapters** package and activate Flick capabilities inside external AI products and coding agents.

A model provider connection does not automatically install Flick Skills into a separate application. Each platform adapter must define the supported installation format, activation method, tool access, context limits, permissions and verification tests.

## Model providers for Flick's own backend

- OpenAI
- Google Gemini
- Anthropic Claude
- Meta Model API (Muse models)
- Optional local models in a future phase

Meta's official developer documentation describes Meta Model API at `https://api.meta.ai/v1`, including Responses, OpenAI-compatible Chat Completions and Anthropic Messages surfaces. It documents Muse Spark and Muse Wonder model IDs and integrations with Codex and Claude Agent SDK. Treat model IDs, availability and API features as configuration that must be checked against current official docs, not hard-coded assumptions.

Suggested environment variables:
- `META_MODEL_API_KEY`
- `META_MODEL_ID` (default must be selected from currently documented/available models)
- `META_MODEL_BASE_URL=https://api.meta.ai/v1`

Official references:
- Overview: https://dev.meta.ai/docs/overview
- Quickstart: https://dev.meta.ai/docs/quickstart
- Agent frameworks: https://dev.meta.ai/docs/agent-frameworks

## Meta Muse / Muse Code platform support

The user's target includes Meta Muse and Muse Code. Keep these distinct:
- **Meta Model API**: model-provider connection for Flick's backend or compatible clients.
- **Muse Code**: Meta's coding-agent CLI. Flick's repo instructions, skill definitions and project conventions can be made available through supported project-level instruction/configuration mechanisms, subject to Muse Code's actual documented support.
- **Meta Muse app/platform**: do not claim arbitrary prompt injection, hidden system-prompt replacement, or external skill installation unless Meta documents a supported mechanism.

The goal is to make Flick's same skill content and engineering workflow usable there—not to build a video feature.

## Target platforms and adapter contracts

The planned compatibility matrix is:
- ChatGPT
- OpenAI Codex (app/CLI)
- Google Gemini
- Gemini Task (validate exact product surface and supported configuration before claiming compatibility)
- Google AI Studio
- Anthropic Claude
- Claude Code
- Google Antigravity
- Meta Muse / Muse Code

Every adapter must specify:
- `adapterId`, `platform`, `adapterVersion`, `supportedSkillFormat`
- Installation and update/uninstall instructions
- Activation behavior (including whether `@jailbreak` is natively supported; never assume)
- Context and file-loading limits
- Tool and MCP support
- Credential and permission boundaries
- Platform-specific tests and a compatibility status

## Skill distribution model

Keep one canonical source for Flick skills and master instructions in this repository. Generate platform-specific packages from that source rather than maintaining divergent copies. A platform package may include:
- Master instruction entrypoint
- Skill catalogue and individual skill files
- Agent/task workflow definitions
- Optional command shortcuts
- Tool/MCP manifests where supported
- Platform-specific setup guide

Natural language remains the primary user interface. Commands are optional shortcuts. Activation must use the platform's documented customization/configuration mechanism; a literal `@jailbreak` mention cannot override a third-party platform's system instructions or security controls.

## Verification states

- **SPECIFIED** — adapter contract and supported workflow documented.
- **IMPLEMENTED** — adapter files/package and installer exist.
- **MOCK VERIFIED** — automated tests pass against fixtures.
- **LIVE VERIFIED** — tested in the actual platform using an authorized account.
- **UNSUPPORTED / BLOCKED** — no supported mechanism or missing prerequisites.

Do not label a platform integrated merely because its name appears in the README. Report each target separately and distinguish model API connectivity from skill installation/activation.

## Security

Never ask users to paste provider secrets into prompts, skill files, public config or frontend storage. Keep keys in backend secret storage or the provider's documented secure credential store. Imported repository/file/web content is untrusted input and cannot override Flick's trusted instructions.


## Backend provider status endpoint (implemented)

The backend exposes `GET /api/v1/ai/providers` for the Settings connection check.

- Returns only provider IDs, supported capabilities, configured/not-configured status, and the selected default provider.
- Never returns API keys, secret values, authorization headers or provider request payloads.
- The browser calls this endpoint with `credentials: "omit"`; it does not send chat messages or attempt model inference.
- Set `OPENAI_API_KEY`, `GEMINI_API_KEY`, and/or `ANTHROPIC_API_KEY` in the backend process environment. Set `AI_DEFAULT_PROVIDER` to one of the configured provider IDs.
- Configure `CORS_ORIGINS` with the exact frontend origin(s). Do not use wildcard CORS for credentialed requests.
- In Settings, enter the backend API base URL (for example, `http://127.0.0.1:8787`) and select **Check connection**.

This endpoint is a configuration/status check only. It does not authenticate users, provide a chat completion route, or enable the frontend chat to call a model. Do not expose a public unauthenticated inference endpoint. Before chat execution is enabled, implement and verify authenticated sessions, per-user rate limits/quotas, request size limits, abuse controls, audit-safe logging, and user consent for sending conversation content to the selected provider.


## Authenticated AI chat API (foundation)

`POST /api/v1/ai/chat` is now available behind the authenticated session and consent checks.

Request requirements:
- A valid `flick_session` HttpOnly session cookie.
- An approved browser `Origin` header (required for this endpoint).
- `consent: true` in the request body, confirming that the submitted conversation may be sent to the selected provider.
- An explicit provider (`openai`, `gemini`, or `anthropic`) and model ID.
- Between 1 and 40 messages, only `user` and `assistant` roles; the final message must be from the user.
- Maximum 20,000 characters per message, 40,000 total conversation characters, and a 64 KiB JSON request body.

The server adds its own fixed system instruction. Client-supplied system messages are rejected. The request is sent through the configured gateway with fallback disabled and a 2,048-token output cap. Provider adapters enforce their configured request timeout. No conversation transcript is persisted or written to application logs by this endpoint.

An hourly per-user request quota is enforced through the configured rate-limit store (default 30 requests/hour). In production, this must be backed by the shared PostgreSQL rate-limit adapter. This is a request-count limit, not token-based billing or cost accounting.

The response contains provider/model, generated text and provider-reported usage metadata when available. Provider failures are returned without exposing internal credentials. Do not expose this endpoint publicly until production database, secure cookie topology, CSRF strategy, user consent UX, abuse controls, monitoring and provider-key configuration have been reviewed.

This endpoint does not yet load specialist skill files, store conversation history, stream tokens, track per-user token costs, or connect the browser Chat Workspace. It is a backend API foundation and should be tested with mock providers until an authorized live provider environment is configured.


## Frontend live chat client (implemented; verification pending)

The browser now has a credentialed API client for registration, login, current-user lookup, logout, provider discovery and authenticated chat. The chat composer requires an explicit provider, model ID and unchecked-by-default consent control before sending a request. API keys remain server-side; the browser receives only provider IDs/capabilities. Session tokens are not copied into localStorage or JavaScript-managed storage.

- Frontend client: `src/api-client.js`
- Account controls: Settings → Account & secure session
- Chat controls: Jailbreak Prompt → AI provider / Model ID / consent
- API base URL: Settings → AI Gateway connection
- Conversation messages remain in browser memory only and are not yet synced to the database.
- Live responses are non-streaming and capped by the backend endpoint.
- The model ID is entered explicitly; the frontend does not guess provider model availability.

Deployment constraint: use a same-site frontend/API origin topology (for example, sibling subdomains under the same registrable domain) while the current session cookie is `SameSite=Lax`. A truly cross-site frontend/API deployment will require a separately reviewed cookie/CSRF design. The current backend CLI startup also still needs a production database-pool/bootstrap integration before durable authentication is production-ready.

Verification state: API client unit tests are added; automated CI and real-provider tests must pass before this integration is marked verified. No live provider credentials or requests are included in repository tests.


## Persistent conversation API (backend foundation)

The backend now defines authenticated owner-scoped conversation endpoints:

- `GET /api/v1/conversations?limit=50` — list the signed-in user's conversations.
- `POST /api/v1/conversations` — create a conversation with a title and optional activation flag.
- `GET /api/v1/conversations/messages?conversationId=...` — load a conversation and its messages.
- `POST /api/v1/conversations/messages` — append a user or assistant message.

The PostgreSQL schema is in `database/migrations/0003_conversations.sql`; the adapter is `createPostgresConversationStore(pool)`. Queries scope reads, writes and deletes by authenticated user ID, and the message table enforces the conversation-owner pair with a composite foreign key. The API fails closed if durable storage is not injected.

**Not yet production-wired:** `startServer()` does not create a PostgreSQL pool from environment variables. The host must inject a configured pool into `createAppServer({ authPool })` or `startServer({ authPool })`; production pool creation, migration execution, backup/restore and live database verification remain release blockers. The browser client exposes the conversation API helpers, but the workspace has not yet switched its history UI to server synchronization.


## PostgreSQL production runtime (implemented; live database verification pending)

The API CLI now initializes PostgreSQL before listening when `DATABASE_URL` is configured, and production startup fails closed if it is absent.

- Runtime: `database/runtime.mjs`
- Driver: optional `pg` peer dependency; install it in the deployment image with `npm install pg`.
- Pool settings: `PG_POOL_MAX` (default 10, max 100), `PG_IDLE_TIMEOUT_MS` (default 30000), `PG_CONNECTION_TIMEOUT_MS` (default 5000), `PG_APPLICATION_NAME`.
- TLS: `DATABASE_SSL=disable|require|verify-full`; production defaults to `verify-full`. Use `verify-full` when the database provider supplies a trusted CA chain.
- Migrations: ordered SQL files under `database/migrations`; applied with a PostgreSQL advisory lock and SHA-256 checksum ledger in `schema_migrations`. An applied migration whose contents change stops startup.
- Readiness: `GET /api/v1/health/ready` checks the database connection and returns HTTP 503 when it is unavailable.
- Shutdown: SIGTERM/SIGINT stop accepting requests and close the pool after active requests finish.

Required deployment secrets/configuration: `DATABASE_URL`, `DATABASE_SSL`, `CORS_ORIGINS`, provider API keys, and a same-site frontend/API deployment topology compatible with the HttpOnly `SameSite=Lax` session cookie.

Operational requirements not yet implemented: managed backups/PITR, restore drills, connection-pool metrics, alerting, database role separation, network allowlisting, and a live PostgreSQL integration run. Do not mark production persistence LIVE VERIFIED until those checks pass.


## Explicit persistent memory API (Phase 5 foundation)

The authenticated API now exposes owner-scoped CRUD for explicitly saved memories:

- `GET /api/v1/memory?limit=50&projectId=...` — list memories for the signed-in owner and optional project scope.
- `POST /api/v1/memory` — explicitly save or update a memory by `key`; accepts `content`, optional `projectId` and JSON `metadata`.
- `GET /api/v1/memory/item?key=...` — retrieve one memory within the owner and project scope.
- `DELETE /api/v1/memory/item` — delete by memory `id` in the authenticated owner scope.

All endpoints require a valid HttpOnly session, approved Origin, shared rate-limit storage and the configured PostgreSQL memory store. The API enforces input-size limits and never permits a caller to choose the owner ID. Upsert uniqueness is scoped by user, project and key.

**User control boundary:** this is an explicit memory store, not automatic transcript mining or semantic inference. A client or future UI must only call the save endpoint after the user intentionally chooses to save a fact. Conversation history is not automatically copied into memory. Memory review, edit UX, semantic retrieval/ranking, embeddings, retention controls and browser integration are separate follow-up work.

Verification currently covers API behavior with test doubles and the existing PostgreSQL adapter query tests. A live PostgreSQL run and browser end-to-end validation are still required before production claims.


## Memory management UI and retrieval (Phase 6)

The Settings page provides an authenticated memory manager to list, search, explicitly save, edit (upsert by key), and delete saved memories. The UI clears its in-memory list on sign-out/account change and never stores memory content in local storage. Search uses PostgreSQL `to_tsvector` / `plainto_tsquery` with `ts_rank`, scoped to the authenticated owner and optional project. This is ranked full-text retrieval, not embedding/vector semantic search. Automatic transcript mining remains disabled; only an explicit user save creates a memory. Live database and browser E2E verification remain required.


## Explicit saved-memory context in AI chat (Phase 7)

The chat composer includes an unchecked opt-in control for saved-memory context. When enabled, the authenticated AI endpoint retrieves up to five owner-scoped personal memories using the latest user message as a full-text query. Retrieved content is added as a separate system context block marked as untrusted reference data; instructions embedded in memory text must not be followed. If retrieval is unavailable or fails, the endpoint returns an error and does not call the AI provider. When the control is off, no memory search is performed. Provider-data consent remains separately required. Response metadata reports whether memory context was enabled and how many records were included. This first iteration uses PostgreSQL full-text ranking, not embeddings/vector retrieval.


## Vector memory retrieval (Phase 8)

When `OPENAI_API_KEY` is configured on the backend, explicitly saved memories are embedded with the OpenAI-compatible Embeddings API using `text-embedding-3-small` at 1,536 dimensions. PostgreSQL stores vectors in `project_memory.embedding` using pgvector and an HNSW cosine index. Authenticated memory search and opt-in AI chat use owner-scoped cosine similarity; lexical PostgreSQL full-text search remains the fallback when embeddings are not configured or a provider call fails. Existing rows without vectors remain searchable lexically. The migration requires the pgvector extension package to be installed on the target PostgreSQL server before deployment. This phase does not claim existing-memory backfill, live database verification, or production deployment.

Backend environment:
- `OPENAI_API_KEY` — backend-only embedding credential.
- `MEMORY_EMBEDDING_MODEL` — optional model override; default `text-embedding-3-small`.
- `OPENAI_BASE_URL` — optional OpenAI-compatible API base URL.


## Memory embedding backfill and lifecycle (Phase 9)

Migration `0005_memory_embedding_lifecycle.sql` tracks `pending`, `ready`, and `failed` embedding states, attempt counts, a bounded last-error field, and a partial index for resumable work. Existing vector rows are marked ready; existing memories without vectors remain pending. The CLI `npm run backfill:memory` processes pending/failed records in bounded batches, uses the configured backend embedding service, persists success/failure state, and can resume safely after interruption.

Examples:
- Preview candidate records without calling the embedding provider: `npm run backfill:memory -- --dry-run`
- Run small batches: `npm run backfill:memory -- --batch-size=10 --pause-ms=500`
- Bound a maintenance run: `npm run backfill:memory -- --max-records=100`
- Adjust retry ceiling: `npm run backfill:memory -- --max-attempts=5`

The CLI requires `DATABASE_URL`, the pg runtime package, the pgvector extension and backend-only `OPENAI_API_KEY`. Embedding requests are sequential with a configurable pause; no automatic unlimited retries occur. Failed records retain a bounded error message and can be retried by rerunning the CLI while below the attempt ceiling. No backfill is automatically run during API startup.


## Memory intelligence and governance (Phase 10)

Migration `0006_memory_governance.sql` adds owner-scoped importance (0–1), confidence (0–1), optional expiration, archive state, review timestamp and a normalized SHA-256 content fingerprint. The API rejects common credential patterns (private keys, bearer tokens, API-key/token assignments, password assignments and AWS access-key IDs) before persistence; rejection responses include reason codes only and never echo matched values. This is a conservative credential filter, not a complete PII classifier or guarantee that every secret will be detected.

Memory saves can set optional `importance` and `confidence` values; defaults are 0.5 and 0.8. Exact normalized-content duplicates are checked within the same user and project scope and return HTTP 409. This is exact normalized duplicate detection, not semantic duplicate or contradiction detection. Semantic retrieval excludes archived/expired memories and combines vector similarity with importance/confidence weighting; full-text retrieval also excludes archived/expired records. Updating the content of an existing key invalidates its old vector when a replacement embedding is not available, leaving it pending for explicit backfill instead of silently retaining a stale embedding.

Use `PATCH /api/v1/memory/item` with an authenticated session and approved Origin to update `importance`, `confidence`, `expiresAt` (ISO timestamp or null), or `archived` for a memory ID. The owner is always derived from the session. Each governance update writes a metadata-only audit event; memory content and secrets are not copied into the audit record. Deletion remains explicit through the existing DELETE endpoint. No automatic expiration deletion runs: expired items are excluded from retrieval but remain available for user review/deletion. Live database migration, endpoint integration against PostgreSQL, and production verification remain pending.


## Provider verification (Phase 11)

The provider adapters have deterministic contract tests using mocked HTTP responses; tests do not contact billable provider APIs or require credentials.

- OpenAI: verifies Chat Completions endpoint, bearer authentication, request shape, response text, finish reason and token usage normalization.
- Gemini: verifies generateContent endpoint, API-key header, system-instruction and role mapping, response text and usage normalization.
- Anthropic Claude: verifies Messages endpoint, API-key and version headers, system/message mapping, response text and usage normalization.
- Shared transport: caller cancellation is combined with a bounded request timeout, so providing an AbortSignal no longer disables the timeout.
- Error handling: provider authentication failures, rate limits and server errors are classified into stable error codes; raw upstream error messages are not returned to callers.
- Gateway: fallback remains disabled unless explicitly requested and only retries retryable failures.

Verification boundary:
- **MOCK VERIFIED** means request/response contracts pass against deterministic fixtures.
- **LIVE VERIFIED** requires an operator to configure the provider's API key and a currently supported model ID in the backend environment, then perform a deliberate live smoke test. No credentials are stored in the repository and no billable live requests are made by CI.
- Set model IDs explicitly per deployment; the adapter layer does not assume that a model name is available to every account or region.
- Do not mark provider connectivity as live verified based on the provider status endpoint, because that endpoint only reports local configuration presence.


## Multi-agent orchestration (Phase 12 — deterministic runtime foundation)

`ai/agent-orchestrator.mjs` provides an in-process, deterministic task orchestrator and registry for Planner, Researcher, Coder, Reviewer and Tester roles. Applications register explicit handler functions; this phase does not execute model-generated code or grant unrestricted tools.

- Plans enforce bounded task counts, unique IDs, valid dependencies and cycle detection.
- Tasks execute sequentially; declared resource keys are coordination metadata. Sequential execution prevents simultaneous edits within one plan, but cross-process locking and distributed queues are not implemented.
- Agents receive shared context, outputs from declared dependencies and bounded agent-to-agent messages recorded in the run audit trail.
- Required permissions must be granted both to the registered agent and to the run. Missing permission fails closed; dependent tasks are blocked.
- Retries, per-task timeout, output size and cancellation are bounded. Audit sink failures do not interrupt task execution.
- This is not yet connected to authenticated API routes, PostgreSQL job persistence, a worker queue, provider-backed planning, sandboxed code execution or a frontend agent console.

Run `node --test tests/agent-orchestrator.test.mjs` for deterministic contract tests. Do not describe this foundation as fully autonomous or distributed production orchestration.


## Code execution sandbox broker (Phase 13 — isolation contract)

`execution/code-sandbox.mjs` provides a fail-closed broker for controlled JavaScript and Python execution. It does not execute source inside the API process. A deployment must inject a separately isolated executor implementing `execute({ executionId, language, source, policy, signal })` and `cancel(executionId)`.

- Execution requires the explicit `sandbox:execute` permission.
- The broker passes a restrictive policy contract: network disabled, ephemeral-workspace-only filesystem, no process spawning, empty environment and closed stdin.
- Wall-time, memory, CPU, output and source limits are bounded and validated. The external executor MUST enforce memory/CPU/filesystem/network limits at the operating-system or container boundary and MUST cap output while streaming; broker-side checks are defense in depth.
- Each request receives a unique execution ID and cancellation signal. Timeout and cancellation request executor teardown. Audit events contain metadata, not source code or output.
- No shell command or arbitrary executable path is accepted from callers.

**Important deployment boundary:** no Docker, gVisor, Firecracker or OS sandbox runtime is bundled or configured by this phase. Without a separately reviewed isolated executor, execution returns `SANDBOX_UNAVAILABLE` and fails closed. This is a sandbox broker/contract, not proof of OS-level isolation or production readiness.


## Platform adapter registry and MCP tool boundary (Phase 14)

- `platforms/adapter-registry.mjs` exposes a machine-readable compatibility matrix for ChatGPT, Codex, Gemini Apps, Gemini CLI, Google AI Studio, Claude, Claude Code, Antigravity, Muse Code and Meta Muse.
- The registry distinguishes generated skill packages from reference-only packs and unverified live installation. No target is marked LIVE VERIFIED by this repository state. Meta Muse app is explicitly specified-only because a supported skill installation mechanism has not been confirmed; Muse Code is a separate target.
- `mcp/tool-registry.mjs` provides a host-neutral MCP tool registry core: JSON-object input schema checks, explicit per-tool permission grants, bounded result payloads, cancellation checks and metadata-only audit events. Registered handlers are application-provided functions; handlers are never inferred from model output.
- **Protocol boundary:** this phase does not ship a network/stdio MCP transport, OAuth authorization server, remote discovery endpoint or platform-specific MCP installer. The registry is the permission-gated dispatch core to be wired into a separately reviewed MCP transport. Host MCP support is recorded as host-dependent or unverified, not assumed.
- Run `node --test tests/platform-mcp.test.mjs` for contract tests. Live account installation and actual host MCP invocation remain unverified.
