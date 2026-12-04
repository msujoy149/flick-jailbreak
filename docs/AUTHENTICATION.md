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
