# Production Verification Report — DataShadow Web

**Verification Date:** 2026-12-04

## 1. Local Embedded PostgreSQL (`@electric-sql/pglite`) — Verified
- **Migration:** `database/migrations/001_init.sql` executed cleanly via `npm run db:migrate`.
- **Seed Data:** `apps/api/src/seed.ts` populated `privacy_policies` (`2` rows), `operation_definitions` (`5` rows), `public_resources` (`12` rows), and `reference_coefficients` (`15` rows).
- **Schema Isolation:** `tests/privacy/privacy-boundaries.test.ts` verified `pg_tables` contains zero `raw_personal_profiles` tables.
- **Parameterized Queries:** All queries in `apps/api/src/routes/*.ts`, `auth.ts`, and `seed.ts` use `$1..$n` positional parameters.

## 2. Docker Compose & PostgreSQL 16 Production Stack — Not Live-Verified on Host
- **Configuration Reviewed:**
  - `docker-compose.yml`: PostgreSQL 16 (`postgres:16-alpine`) bound strictly to the internal bridge network (`internal`) with no host port mapping; Caddy (`caddy:2.9-alpine`) terminates TLS and reverse-proxies `/api/*` to `api:3001`.
  - `infrastructure/Dockerfile.api`: Runs as non-root `node` user (`USER node`), runs `migrate.js`, `seed.js`, and `server.js`.
  - `infrastructure/Caddyfile`: Sets `Strict-Transport-Security`, `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`.
- **Execution Status:** Docker Desktop Linux engine pipe (`//./pipe/dockerDesktopLinuxEngine`) was not running on this host, so `docker compose up` was **not** executed live. Production PostgreSQL container networking, volume persistence, and backup/restore procedures remain unverified at runtime until run in an active Docker environment.
