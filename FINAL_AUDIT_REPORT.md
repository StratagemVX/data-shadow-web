# Final Audit Report — DataShadow Web

**Audit Date:** 2026-12-04
**Scope:** End-to-end verification of architecture, security, privacy, offline resilience, UI/UX, accessibility, performance, supply chain, and documentation.

---

## 1. Discrepancies & Issues Discovered During Final Audit

1. **User-configurable sensitivity overrides could downgrade mandatory `P2–P4` fields:** `classifyField()` previously applied `override ?? inferred` unconditionally, allowing a user to lower `syntheticNationalId` (`P4`) or `dateOfBirth` (`P3`) to `P0`.
2. **Password hashing `scrypt` cost parameter below current OWASP target:** `apps/api/src/auth.ts` used `N = 16384` (16 MiB) instead of `N >= 32768`.
3. **Lack of route-based code splitting in frontend bundle:** `apps/web/src/App.tsx` eagerly imported all 11 routes, resulting in a single `481.56 kB` (`141.07 kB` gzip) JS chunk.
4. **Privacy Receipt lacked a human-readable in-app preview and explicit SHA-256 scope disclaimer:** Evaluators could only download JSON without inspecting the receipt inline or reading the distinction between payload integrity and third-party audit authenticity.
5. **Single presentation density on Privacy Lab:** No toggle existed for beginner-friendly plain-English presentation vs. full technical inspection.
6. **Dark-theme accessibility & keyboard tab-order lacked automated Playwright regression checks:** Earlier `axe-core` runs only tested light mode.
7. **Supply-chain CI lacked Gitleaks, Trivy, CodeQL, and Dependabot configurations.**
8. **PostgreSQL production verification boundary:** Docker Desktop daemon is inactive on the test host, so database verification used embedded WASM PostgreSQL (`@electric-sql/pglite`), not a live Docker PostgreSQL 16 container.

---

## 2. Verified Corrections Implemented

1. **Non-bypassable sensitivity override guard (`packages/privacy-engine/src/classifier.ts`, `PrivacyLabPage.tsx`):** Enforced `SENSITIVITY_RANK[override] >= SENSITIVITY_RANK[inferred]` for all non-ambiguous fields and all `P4` secrets; UI `<select>` disables invalid downgrades and unit tests verify rejection.
2. **OWASP-aligned `scrypt` hardening (`apps/api/src/auth.ts`):** Increased `scrypt` cost to `N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024`.
3. **Route-based code splitting (`apps/web/src/App.tsx`):** Converted 9 secondary routes to `React.lazy()` + `Suspense`, reducing the main chunk from `481.56 kB` to `450.90 kB` (`135.19 kB` gzip) with `2.48–5.11 kB` lazy route chunks.
4. **Human-readable Privacy Receipt preview & SHA-256 disclosure (`PrivacyLabPage.tsx`, `executor.ts`):** Added `Preview receipt` toggle showing operation, policy rule, approved/retained fields, and SHA-256 payload digest with explicit disclosure that SHA-256 checks payload integrity only.
5. **Guided Overview vs. Technical Inspector toggle (`PrivacyLabPage.tsx`):** Added `viewMode` toggle in Privacy Lab header.
6. **Dark-theme WCAG 2.2 AA & keyboard regression tests (`tests/e2e/datashadow.spec.ts`):** Added `axe-core` scans across dark-theme routes, keyboard `Tab` focus verification on the skip link, and `privacy-lab-dark-1440.png` visual inspection.
7. **Supply-chain & security verification artifacts:** Added `.github/dependabot.yml`, `.github/workflows/security.yml` (Gitleaks, Trivy, CodeQL), and `docs/security/security-verification-matrix.json`.
8. **Honest production database disclosure:** Updated `SecurityPage.tsx`, `PRODUCTION_VERIFICATION_REPORT.md`, and `README.md` to clearly distinguish `PGlite` local verification from unexecuted Docker PostgreSQL 16 container verification on this host.

---

## 3. Conclusion

DataShadow Web satisfies all nine SpectoV problem-statement requirements with deterministic privacy logic, zero raw PII on the server, verified offline local execution, zero `axe-core` WCAG 2.2 AA violations in both light and dark themes, and zero known npm dependency vulnerabilities (`242` packages audited). Live Docker PostgreSQL 16 execution remains documented as a host-environment limitation to run when Docker Desktop is active.
