# PRODUCT_SPECIFICATION.md — DataShadow Web

**Product Name:** DataShadow Web
**Tagline:** Your Data. Your Device. Your Control.
**Description:** A browser-first privacy architecture that processes sensitive information locally and shares only what computation requires.

---

## 1. Problem-Statement Requirements Traceability Matrix

| Req ID | Problem Statement Requirement | Implemented Feature / Module | Verification Test |
| --- | --- | --- | --- |
| REQ-01 | Sensitive-field identification | `packages/privacy-engine` deterministic classifier (`P0`–`P4`), field schema + pattern + unknown-default (`P3`) + ambiguity override | `tests/unit/privacy-engine.test.ts` |
| REQ-02 | Computation classification | `packages/computation-engine` operation registry (`LOCAL_ONLY`, `LOCAL_PREFERRED`, `REMOTE_REQUIRED`, `HYBRID`, `BLOCKED`) | `tests/unit/computation-engine.test.ts` |
| REQ-03 | Automatic local vs. remote execution decisions | `packages/policy-engine` deterministic decision engine evaluating sensitivity, consent, connectivity, transformations, and max exposure | `tests/unit/policy-engine.test.ts` |
| REQ-04 | Data transformation before transmission | `packages/privacy-engine` minimizer (DOB -> eligibility, exact age -> age band, city -> broad region, numeric -> bracket, allowlist projection) | `tests/unit/minimization.test.ts`, `tests/privacy/network-leakage.spec.ts` |
| REQ-05 | Functional operation under restricted connectivity | `apps/web/public/sw.js` + connectivity monitor (`navigator.onLine` + real probe outcomes) + local Web Worker execution + safe deferral | `tests/e2e/offline.spec.ts` |
| REQ-06 | Reconstruction of server-side results without exposing raw sensitive data | `packages/computation-engine` browser reconstructor combining local private calculation + remote public resources/coefficients | `tests/unit/reconstruction.test.ts`, `tests/e2e/privacy-lab.spec.ts` |
| REQ-07 | Data minimization & comparison | Live UTF-8 byte payload comparison, Data Leakage Prevention Indicator, downloadable sanitized Privacy Receipt | `tests/unit/byte-metrics.test.ts`, `tests/e2e/privacy-lab.spec.ts` |
| REQ-08 | Scalable full-stack web architecture | Fastify 5 API + strict Zod contracts + PostgreSQL (`pg` / PGlite) + OpenAPI + Docker Compose + CI | `tests/integration/api.test.ts`, `tests/security/security.test.ts` |
| REQ-09 | Future SaaS integration capabilities | Reusable `@datashadow/*` workspace packages, versioned policies, interactive Policy Playground, Privacy SDK Playground, optional account consent API | `apps/web` (`/policies`, `/docs`, `/settings`) |

---

## 2. Ten Product Differentiators (All Driven by Real State)

1. **Privacy Decision Timeline:** Step-by-step ordered trace of actual classification, policy rule evaluation, decision mode selection, transformation, transmission, and reconstruction timestamps.
2. **Data Leakage Prevention Indicator:** Real-time verification banner inspecting every outbound field against `P0–P4` rules and flagging zero-leakage vs. blocked transmission.
3. **Live Payload Comparison:** Side-by-side UTF-8 byte comparison between hypothetical full-profile serialization and actual allowlisted outbound payload.
4. **Downloadable Sanitized Privacy Receipt:** Client-generated JSON receipt containing operation ID, policy version, decision record, transformations, UTF-8 byte metrics, and SHA-256 hash of minimized payload — zero raw PII/P4 fields.
5. **Interactive Policy Playground:** Lets evaluators toggle consent flags, maximum allowed sensitivity exposure, or strict offline rules and immediately observe how the decision engine changes execution mode.
6. **Real Offline Demonstration:** Live connectivity toggle / real browser offline handling with Service Worker public-reference caching, timestamped staleness notice, and consent revalidation on reconnect.
7. **Trust Boundary Visualizer:** Live-connected SVG/HTML architecture diagram mapping raw inputs inside the Device Boundary, Web Worker local execution, allowlist minimization crossing the Network Boundary, and Server Boundary processing.
8. **Sanitized Execution Replay:** Replays past session operations from sanitized in-memory/server metadata without storing or re-exposing raw sensitive values.
9. **Privacy SDK Playground:** Interactive developer tester inside `/docs` calling the actual `@datashadow/privacy-engine` and `@datashadow/policy-engine` functions on custom JSON fields.
10. **Security & Privacy Evidence Centre (`/security`):** Transparent audit status table showing exact implemented controls, verification dates, test results, and known limitations.
