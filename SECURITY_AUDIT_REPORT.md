# Security Audit Report — DataShadow Web

**Verification Date:** 2026-12-04
**Machine-Readable Matrix:** `docs/security/security-verification-matrix.json`

## Executed Security Checks
1. **`npm audit` (all 242 packages):** `0` vulnerabilities.
2. **`npm run security:scan` (`scripts/security-scan.mjs`):** `0` secret patterns or unsafe execution sinks (`dangerouslySetInnerHTML`, `eval`, `new Function`).
3. **`npm run sbom` (`scripts/generate-sbom.mjs`):** CycloneDX 1.5 SBOM with `309` components at `docs/security/sbom.cdx.json`.
4. **`npm run test:security` (`tests/security/security.test.ts` — 4/4 passed):**
   - Unauthenticated `/api/v1/account/settings` rejected with `401`.
   - Cross-account isolation and timing-safe `X-CSRF-Token` enforced across two synthetic users; logout revokes session (`401`).
   - CORS rejects untrusted origins (`403`), Helmet security headers present, and compute payloads > 16 KB rejected (`413`).
   - Production configuration rejects placeholder `SESSION_SECRET`.
5. **Password Hashing Hardening:** `apps/api/src/auth.ts` upgraded to `crypto.scrypt` with `N=32768, r=8, p=1` and per-user 16-byte random salt.

## Unexecuted External Scanners & Residual Risks
- `gitleaks`, `trivy`, `semgrep`, and `vale` binaries were not installed locally; Gitleaks, Trivy, CodeQL, and Dependabot are configured in `.github/workflows/security.yml` and `.github/dependabot.yml` for CI.
- Independent third-party penetration testing is planned prior to commercial SaaS launch.
