# KNOWN_LIMITATIONS.md — DataShadow Web

This document records verified technical, privacy, security, operational, and testing limitations of DataShadow Web as of `2026-12-04`.

## 1. Privacy & Cryptographic Boundaries

- **JavaScript memory zeroization:** Synthetic personal profiles are held in volatile React state and cleared on page reload or clicking **Clear session memory**. Standard browser JavaScript runtimes cannot guarantee immediate physical RAM zeroization prior to garbage collection.
- **Compromised client environment:** Browser-first computation cannot defend against a compromised browser extension, malicious user script, or OS-level keylogger/memory reader already running on the user's device.
- **Quasi-identifier linkage risk:** Combining multiple `P1` derived fields (for example, age band + macro-region + rare topic interests) can still narrow down an individual in small populations. DataShadow enforces field-level minimization and does not claim formal *k*-anonymity or differential privacy.
- **Network Inspector scope:** The in-app Network and Privacy Inspector observes instrumented DataShadow computation events (Web Worker calls, blocked policy guards, deferred offline operations, and `/api/v1/compute/*` requests). It does not intercept third-party browser extension traffic or OS-level sockets; independent verification uses Browser DevTools (`F12` → Network).

## 2. Security & Verification Scope

- **External security scanners not installed locally:** `gitleaks`, `trivy`, `semgrep`, and `vale` were not installed on the local verification host. Equivalent CI workflows (`Gitleaks`, `Trivy`, `CodeQL`, `Dependabot`) are defined in `.github/workflows/security.yml` and `.github/dependabot.yml`, and local verification used `scripts/security-scan.mjs`, `npm audit`, and `scripts/generate-sbom.mjs` (CycloneDX 1.5).
- **No external penetration test or SOC 2 audit:** All security checks to date are internal automated tests (`tests/security/security.test.ts`) and static scans; independent third-party penetration testing is planned before production deployment.
- **Development `.env` placeholder:** The local `.env` template uses a development `SESSION_SECRET`. Production startup enforces non-placeholder secrets (`apps/api/src/config.ts`), verified in `tests/security/security.test.ts`.

## 3. Infrastructure & Runtime

- **Embedded PGlite vs. Docker PostgreSQL 16:** Database migrations (`001_init.sql`), seed scripts, integration tests, and E2E tests were executed against embedded `@electric-sql/pglite`. The production Docker Compose stack (`docker-compose.yml` with PostgreSQL 16 + Caddy HTTPS) is configured but was not executed live because the Docker daemon was inactive on the host.
- **Service Worker initial load:** Offline execution of cached static assets and cached public reference catalogs (`apps/web/public/sw.js`) requires at least one prior online page load to populate the Service Worker cache.
- **Language support:** Interface copy and documentation are currently English-only (`lang="en"`).
