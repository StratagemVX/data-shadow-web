# Security Checklist — DataShadow Web

Aligned with applicable controls from OWASP ASVS 5.0.0 Level 2 and OWASP API Security Top 10 (2023).

| ID | Control Area | Requirement | Implementation | Verification Evidence | Status |
| --- | --- | --- | --- | --- | --- |
| SEC-01 | Secret Management | No secrets in source control, frontend bundles, or `.env.example` | `.env` gitignored; `.env.example` uses placeholders; `apps/api/src/config.ts` validates `SESSION_SECRET` in production | `npm run security:scan`; `tests/security/security.test.ts` | Implemented and verified |
| SEC-02 | Input Validation | Central strict schema validation rejecting unknown properties | `packages/contracts` Zod `.strict()` schemas enforced on `/api/v1/compute/*` and `/api/v1/account/*` | `tests/privacy/privacy-boundaries.test.ts` | Implemented and verified |
| SEC-03 | Output Filtering | Return only explicitly permitted response fields | Explicit response DTOs (`RecommendationsResponseSchema`, `ReferenceValuesResponseSchema`) | `tests/integration/api.test.ts` | Implemented and verified |
| SEC-04 | Authentication | Established password hashing and opaque CSPRNG session tokens | `crypto.scrypt` + per-user random salt + `timingSafeEqual`; 32-byte token hashed via HMAC-SHA-256 in `sessions` | `tests/integration/api.test.ts`, `tests/security/security.test.ts` | Implemented and verified |
| SEC-05 | Session Cookies | `HttpOnly`, `SameSite=Lax`, `Secure` in production, expiry & revocation | `@fastify/cookie` + `sessions.expires_at` & `revoked_at` updated on `/logout` | `tests/security/security.test.ts` | Implemented and verified |
| SEC-06 | CSRF Protection | Protect cookie-authenticated state mutations | `X-CSRF-Token` verified via `crypto.timingSafeEqual` against session-bound `csrf_token` | `tests/security/security.test.ts` | Implemented and verified |
| SEC-07 | Authorization | Server-side default deny & ownership verification | `/api/v1/account/*` resolves `userId` from session and scopes SQL `WHERE user_id = $1` | `tests/security/security.test.ts` | Implemented and verified |
| SEC-08 | Database Security | Parameterized queries; no raw personal profile table | Positional `$1..$n` SQL across `pg`/`pglite`; `pg_tables` verified free of raw profile tables | `tests/privacy/privacy-boundaries.test.ts` | Implemented and verified |
| SEC-09 | Browser Security Headers | Restrictive CSP, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `nosniff` | `@fastify/helmet` + `infrastructure/Caddyfile`; static scan rejects `dangerouslySetInnerHTML`/`eval` | `tests/security/security.test.ts`, `npm run security:scan` | Implemented and verified |
| SEC-10 | CORS | Explicit origin allowlist, no wildcard `*` with credentials | `@fastify/cors` configured from `CORS_ORIGIN` env var | `tests/security/security.test.ts` | Implemented and verified |
| SEC-11 | Resource Limits | Request body size limit, rate limiting, timeouts | `bodyLimit: 16384` (compute), `@fastify/rate-limit`, `requestTimeout: 10000` | `tests/security/security.test.ts` | Implemented and verified |
| SEC-12 | Logging & Errors | No raw sensitive fields, cookies, tokens, or stack traces in logs/responses | Pino redaction rules + sanitized error handler in `apps/api/src/app.ts` | Code review (`apps/api/src/app.ts`) | Implemented and verified |
| SEC-13 | Offline Cache Isolation | Never cache private payloads, raw profiles, or auth responses in Service Worker | `apps/web/public/sw.js` caches static assets + explicit `GET` governance/reference routes only | `tests/privacy/privacy-boundaries.test.ts` | Implemented and verified |
| SEC-14 | Dependency Hygiene | Lockfile pinning, `npm audit`, CycloneDX SBOM, secret scan | `package-lock.json`, `npm audit` (0 vulnerabilities), `docs/security/sbom.cdx.json` (309 components) | `npm audit`, `npm run sbom`, `npm run security:scan` | Implemented and verified |
| SEC-15 | Independent Audit | External penetration testing and production deployment review | Scheduled prior to commercial SaaS launch | — | Planned |
