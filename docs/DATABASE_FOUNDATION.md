# Database & Persistent Memory Foundation

## Scope

This phase adds a PostgreSQL-compatible persistence boundary for authentication and user-scoped project memory. It does not provision a hosted database, expose new public routes, or claim production deployment readiness.

## Included

- Initial SQL migration for users, hashed authentication sessions, and project memory.
- PostgreSQL store adapters implementing the existing authentication store contract.
- User-scoped project-memory save, get, list, and delete operations.
- Parameterized SQL, unique normalized-email index, foreign-key cascade, and session/memory indexes.
- Automated adapter tests using a deterministic fake query pool.

## Runtime connection

The adapters accept an injected PostgreSQL Pool-compatible object. The application must create that pool using a maintained PostgreSQL driver and a secret DATABASE_URL supplied by the deployment environment. Do not commit credentials. Driver selection, connection creation, migrations execution, hosted database provisioning, backup policy, and live PostgreSQL integration tests remain separate deployment gates.

## Apply migration

Apply database/migrations/0001_initial.sql through the approved migration process. Apply each migration once per environment and record the applied migration version. Do not run schema changes automatically on every application boot.

## Security and data ownership

- Password hashes and salts remain server-side; session tokens are represented in storage only by their SHA-256 digest.
- Every project-memory read and mutation requires an authenticated userId and includes it in the SQL predicate.
- SQL values are parameterized; dynamic SQL identifiers are not accepted.
- Retrieved memory is untrusted context and must never override trusted system instructions.
- Production requires TLS to the database, least-privilege credentials, encrypted backups, retention/deletion policy, and operational monitoring.

## Verification

Run npm run check. Adapter tests validate query contracts and owner scoping with a fake pool. They do not replace a live PostgreSQL integration test. Until a database is provisioned and that test is added, the production database connection is NOT VERIFIED.
