# Final Release Checklist — DataShadow Web

| Release Criterion | Status | Evidence |
| --- | --- | --- |
| All 9 core SpectoV requirements implemented | Verified | `PRODUCT_SPECIFICATION.md`, `/lab`, `/policies`, `/offline` |
| Functional local, remote, and hybrid execution | Verified | `tests/unit/*`, `tests/integration/api.test.ts`, `tests/e2e/datashadow.spec.ts` |
| Working privacy-preserving browser reconstruction | Verified | `packages/computation-engine/src/reconstructor.ts` |
| Measured UTF-8 data minimization (`100%`, `61.9%`, `67.8%`) | Verified | `tests/unit/privacy-engine.test.ts`, `tests/e2e/datashadow.spec.ts` |
| Mandatory `P2–P4` override downgrade prevention | Verified | `packages/privacy-engine/src/classifier.ts`, `tests/unit/privacy-engine.test.ts` |
| Supported offline functionality & SW cache isolation | Verified | `apps/web/public/sw.js`, `tests/privacy/privacy-boundaries.test.ts`, `tests/e2e/datashadow.spec.ts` |
| No intentionally exposed credentials or unsafe sinks | Verified | `npm run security:scan` (`0` findings), `.gitignore`, `.env.example` |
| Authentication & authorization (`scrypt N=32768`, CSRF, tenant isolation) | Verified | `apps/api/src/auth.ts`, `tests/security/security.test.ts` |
| Production Docker PostgreSQL 16 verification | Explicitly Disclosed Limitation | Verified on `PGlite` SQL; Docker daemon inactive on host (`PRODUCTION_VERIFICATION_REPORT.md`) |
| Professional original UI & WCAG 2.2 AA (`light` + `dark`) | Verified | `0` `axe-core` violations across 11 routes + dark mode (`tests/e2e/datashadow.spec.ts`) |
| Reproducible dependency lockfile & zero audit vulns | Verified | `package-lock.json`, `npm audit` (`0` vulnerabilities), `docs/security/sbom.cdx.json` |
