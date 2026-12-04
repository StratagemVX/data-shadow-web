# Privacy Verification Report — DataShadow Web

**Verification Date:** 2026-12-04
**Test Evidence:** `tests/unit/privacy-engine.test.ts`, `tests/privacy/privacy-boundaries.test.ts`, `tests/e2e/datashadow.spec.ts`.

## Verified Privacy Invariants

1. **Zero Outbound Computation Payload for Local-Only Scenarios:** Playwright `page.on('request')` confirmed `0` HTTP requests to `/api/v1/compute/*` during `local-eligibility` (both online and offline).
2. **Prohibited Synthetic Field Absence in Remote/Hybrid Payloads:** Automated assertions verified that `fullName`, `email`, `dateOfBirth`, `syntheticNationalId`, `city`, `monthlyIncome`, and `monthlySavings` are absent from `POST /api/v1/compute/recommendations` and `POST /api/v1/compute/reference-values`.
3. **Server-Side Rejection of Over-Scoped Payloads:** Direct API calls carrying `email`, `dateOfBirth`, `monthlyIncome`, `syntheticNationalId`, or `consentGranted: false` returned HTTP `400 INVALID_MINIMIZED_PAYLOAD`.
4. **PostgreSQL Schema Isolation:** Queried `pg_tables` at runtime and verified zero raw personal profile tables exist.
5. **Service Worker Cache Exclusion:** Verified `apps/web/public/sw.js` excludes non-`GET` requests and `/api/v1/compute`, `/api/v1/auth`, and `/api/v1/account`.
6. **Measured UTF-8 Payload Reduction (Synthetic Preset 0, 491 B baseline):**
   - Scenario A (`local-eligibility`): `0 B` outbound (`100.0%` reduction)
   - Scenario B (`resource-recommendations`): `187 B` outbound (`61.9%` reduction)
   - Scenario C (`hybrid-estimate`): `158 B` outbound (`67.8%` reduction)
