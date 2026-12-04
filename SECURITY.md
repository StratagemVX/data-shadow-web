# Security Policy — DataShadow Web

## Security Architecture Summary

DataShadow Web isolates personal data processing across five explicit trust boundaries:

1. **Browser Device Boundary (TB-1):** Raw synthetic profiles (`P2–P4`) live only in volatile React state and execute inside a dedicated Web Worker (`apps/web/src/workers/privacy.worker.ts`).
2. **Network Boundary (TB-2):** Only allowlisted `P0–P1` derived fields cross the network over HTTPS with explicit CORS allowlisting, rate limiting, and 16 KB compute body limits.
3. **API Server Boundary (TB-3):** Fastify 5 validates every inbound payload using strict Zod schemas (`.strict()` rejects unexpected fields), checks server-side session hashes and `X-CSRF-Token` headers for account mutations, and redacts sensitive headers/fields from logs.
4. **Database Boundary (TB-4 / TB-5):** PostgreSQL stores only versioned policies, public resource catalogs, regional reference coefficients, optional account credentials (`scrypt` salted hashes), and sanitized execution byte metadata. No `raw_personal_profiles` table exists.

## Supported Security Controls

- **Password & Session Security:** `crypto.scrypt` (`N=16384, r=8, p=1`) with per-user 16-byte random salt and `crypto.timingSafeEqual`; `crypto.randomBytes(32)` session tokens stored solely as HMAC-SHA-256 hashes in `sessions` with `HttpOnly`, `SameSite=Lax`, and `Secure` (production) cookies.
- **Browser Hardening:** `@fastify/helmet` and `infrastructure/Caddyfile` apply `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and production HSTS.
- **Secret Management:** `.env` is excluded via `.gitignore`. Production startup fails fast if `SESSION_SECRET` is missing, shorter than 32 characters, or matches placeholder strings.

## Reporting a Vulnerability

Do not open public GitHub issues for suspected security vulnerabilities.

1. Prepare a reproducible report describing affected endpoint/module, impact, and steps using synthetic data only.
2. Contact the project maintainers privately via your hackathon / repository security contact channel (`security@datashadow.example.invalid` — replace with active maintainer contact before public deployment).
3. Maintainers acknowledge reports within 48 hours and target remediation validation with regression tests prior to public disclosure.
