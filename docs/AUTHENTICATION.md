# Authentication Foundation

This phase introduces a provider-independent authentication service boundary.

## Implemented

- Email normalization and validation.
- Minimum 12-character password policy.
- Per-user random salt and Node.js scrypt password hashing.
- Opaque random session tokens; only SHA-256 token digests are stored.
- Session expiry, authentication lookup, logout/revocation, and expired-session cleanup.
- Public user projections that exclude password hashes and salts.
- HttpOnly, SameSite=Lax session-cookie helpers, with Secure enabled by the caller in production.
- Automated tests for registration, validation, duplicate accounts, login, credential errors, session lifecycle, and cookie attributes.

## Important deployment limitation

The current `createMemoryAuthStore()` is an in-process test/development adapter. It loses users and sessions when the process restarts and is not suitable for production or multiple server instances. Do not expose registration/login as production-ready until the database phase supplies a durable transactional store, unique email constraint, migrations, and integration tests.

The current API server has not yet mounted authentication routes. This phase establishes and tests the service layer only; route integration, CSRF strategy, login throttling, email verification, password reset, and production persistence remain explicit follow-up work.

## Run

```sh
npm run check
```


## HTTP API integration (foundation)

The API server now exposes these routes when an auth service is explicitly injected through `createAppServer({ authService })`:

- `POST /api/v1/auth/register` — accepts a JSON object containing email, password and optional displayName; returns a public user projection.
- `POST /api/v1/auth/login` — validates credentials and sets an HttpOnly, SameSite=Lax `flick_session` cookie. Production mode adds Secure.
- `GET /api/v1/auth/me` — validates the session cookie and returns the public user projection.
- `POST /api/v1/auth/logout` — revokes the session and clears the cookie.
- Auth request bodies are limited to 16 KiB; malformed JSON is rejected.
- Auth endpoints reject explicitly unapproved Origin headers. CORS methods now include POST.
- When no auth service is injected, auth routes return 503 rather than silently using ephemeral in-memory accounts.

## Not production-ready yet

The HTTP route wiring is a testable foundation, not a production authentication deployment. The server does not yet instantiate a durable PostgreSQL connection from environment configuration. Do not inject `createMemoryAuthStore()` into a public deployment. Before production exposure, add distributed login/register throttling, CSRF protections appropriate to the deployed frontend topology, email verification and recovery, durable database pool/migration startup, session rotation/revocation policy, and deployment-level security review. The current per-process design does not provide cross-instance rate limits.

No authenticated AI inference/chat route has been enabled. No conversation content is sent to a model yet. Before enabling inference, require authenticated user identity, explicit per-request provider/data consent, per-user quotas and abuse controls, bounded request/response sizes, provider timeouts, safe audit logging, and verified storage/retention policy.
