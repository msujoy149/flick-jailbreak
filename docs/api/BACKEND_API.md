# Backend API — v1 Foundation

**Status:** Implemented foundation; authentication, persistence and live AI routes are intentionally deferred to their own phases.

## Runtime

- Runtime: Node.js 20 or newer.
- Implementation: Node.js built-in HTTP server; no runtime package dependencies.
- Default bind: `127.0.0.1:8787`.
- API prefix: `/api/v1`.
- Configuration: `API_HOST`, `API_PORT`, `CORS_ORIGINS`, `NODE_ENV`.

Start locally:

```bash
npm run dev:api
```

## Routes

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/v1/health/live` | Process liveness |
| GET | `/api/v1/health/ready` | Current readiness checks |
| GET | `/api/v1/meta` | Service and API version metadata |
| GET | `/api/v1/routes` | Public route catalogue |
| OPTIONS | Versioned routes | CORS preflight |

All successful responses use a `data` envelope. Errors use:

```json
{
  "error": {
    "code": "ROUTE_NOT_FOUND",
    "message": "The requested API route does not exist.",
    "requestId": "request-uuid"
  }
}
```

Every response includes an `x-request-id`. Responses are non-cacheable. The server applies basic browser security headers and only reflects origins explicitly listed in `CORS_ORIGINS`. The default allowlist is limited to local development origins; configure the exact deployed frontend origin before deployment. Do not use wildcard CORS with credentials.

## Scope boundaries

This phase establishes the API process, versioning, route conventions, health probes, error contract, request correlation and CORS policy. It does **not** claim to implement authentication, user accounts, database persistence, chat history, API-key storage, AI provider calls, model routing, agent execution or production deployment. Those are separate roadmap phases.

No secrets are required to start this API foundation. Provider credentials must be introduced later through server-side secret management and must never be committed to the repository or returned by API routes.

## Verification

Run:

```bash
npm run check
npm run build
```

The backend test suite covers liveness, readiness, metadata, route discovery, 404/405 errors, CORS allow/deny behavior, preflight and security headers.
