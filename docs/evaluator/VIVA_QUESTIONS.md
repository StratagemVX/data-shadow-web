# Evaluator Viva Questions & Answers (52 Questions)

1. **What problem does DataShadow Web solve?**
   Traditional web applications transmit complete personal profiles to servers even when computation only needs a local check or coarse attribute. DataShadow processes sensitive fields (`P2–P4`) in the browser and sends only allowlisted `P0/P1` representations when remote data is necessary.
2. **What is the primary tagline of DataShadow Web?**
   Your Data. Your Device. Your Control.
3. **Why does DataShadow avoid external generative AI APIs?**
   Sending user fields to external LLM services introduces third-party data egress and non-determinism. DataShadow's classifier, policy engine, and minimizer are 100% deterministic TypeScript modules.
4. **How are sensitivity levels `P0–P4` defined?**
   `P0` Public, `P1` Low-sensitivity/derived, `P2` Personal identifying information (name, email, phone, city), `P3` Highly sensitive (exact DOB, address, income/savings, unknown defaults), `P4` Restricted secrets/credentials (government IDs, passwords, tokens).
5. **What happens when an unknown field enters the classifier?**
   `classifyField` in `packages/privacy-engine/src/classifier.ts` defaults unknown fields restrictively to `P3` (`MINIMIZED_ONLY`) and flags them as ambiguous for user review.
6. **How does the classifier catch accidental PII inside free-text fields?**
   It cross-checks field values against bounded, linear-time regular expressions (`EMAIL_VALUE_RE`, `PHONE_VALUE_RE`, `SECRET_KEY_RE`) and elevates `customNote` to `P2` or `P4` when triggered.
7. **Can users correct ambiguous classifications?**
   Yes. Each row in the Privacy Lab classification table includes an Override selector (`Auto` or `P0–P4`), and overriding an outbound field above `maxOutboundSensitivity` causes the policy engine to block transmission.
8. **Are raw sensitive values shown in plain text in the inspector?**
   No. `maskSensitiveValue` masks `P2–P4` values by default; evaluators can explicitly toggle "Unmask previews" in the UI.
9. **What are the five computation classifications?**
   `LOCAL_ONLY`, `LOCAL_PREFERRED`, `REMOTE_REQUIRED`, `HYBRID`, and `BLOCKED`.
10. **What are the five execution modes returned by `evaluateExecutionDecision`?**
    `LOCAL`, `MINIMIZED_REMOTE`, `HYBRID`, `DEFERRED_OFFLINE`, and `BLOCKED`.
11. **In what priority order does the execution decision engine evaluate rules?**
    (1) Reject `BLOCKED` operations; (2) Prefer `LOCAL` for `LOCAL_ONLY` or `LOCAL_PREFERRED`; (3) Enforce `maxOutboundSensitivity` and allowlist presence; (4) Require explicit consent; (5) Handle offline deferral or cached reference fallback; (6) Execute minimized remote/hybrid.
12. **How does Scenario A work?**
    `local-eligibility` evaluates `dobToEligibility(dateOfBirth, 18)` inside `apps/web/src/workers/privacy.worker.ts`, generating `0 B` of outbound computation traffic.
13. **How does Scenario B work?**
    `resource-recommendations` derives `ageBand` and `broadRegion` locally, sends only `{ operationId, policyVersion, ageBand, broadRegion, interests, consentGranted }` to PostgreSQL, and personalizes matched public resources in the browser.
14. **How does Scenario C work mathematically?**
    Local private calculations compute savings rate $S / I$ in the Web Worker. The server returns public regional constants $(m, \rho, r)$ for `(referenceCategory, broadRegion)`. The browser computes $\text{Target} = I \times m \times \rho$, $\text{RecommendedMonthly} = I \times r$, and $\text{Gap} = \text{RecommendedMonthly} - S$ without sending $I$ or $S$.
15. **How does Scenario D behave when disconnected?**
    Local operations (`local-eligibility`, `local-savings-projection`) continue running in the Web Worker; `hybrid-estimate` can use cached public reference coefficients (`datashadow_public_ref_cache_v1`) with displayed timestamp; `resource-recommendations` transitions to `DEFERRED_OFFLINE` without persisting raw PII.
16. **What happens when network connectivity returns?**
    The `online` event (or restoring simulated offline mode) sets `revalidationRequired = true`, requiring the user to confirm active policy and consent before executing deferred remote calls.
17. **Why does DataShadow use `TextEncoder` instead of `string.length` for payload sizes?**
    `JSON.stringify(payload).length` counts UTF-16 code units, whereas `new TextEncoder().encode(...).length` measures exact UTF-8 wire bytes.
18. **How is data reduction percentage calculated?**
    $\text{Reduction \%} = ((\text{baseline UTF-8 bytes} - \text{transmitted UTF-8 bytes}) / \text{baseline UTF-8 bytes}) \times 100$.
19. **Does a high byte reduction percentage mean formal anonymity?**
    No. Both UI copy and Privacy Receipts explicitly state that byte reduction measures payload minimization relative to full-profile serialization, not k-anonymity or zero leakage.
20. **How does DataShadow distinguish pseudonymization, encryption, and anonymity?**
    Documented in `docs/PRIVACY.md`: minimization reduces attributes; pseudonymization swaps direct IDs for handles/nonces (still linkable); encryption protects transit/credentials; anonymity is a formal cohort property DataShadow does not claim.
21. **Why is `buildAllowlistedPayload` safer than deleting forbidden keys?**
    Blocklists fail open when new profile fields are added. Allowlist construction copies only explicitly permitted keys.
22. **Can a malicious client bypass browser minimization and hit the Fastify API directly?**
    Yes, which is why client-side policy is treated strictly as UX/minimization, not server authorization. Fastify enforces Zod `.strict()` schemas on every endpoint and returns HTTP 400 (`INVALID_MINIMIZED_PAYLOAD`) if any raw or unknown key is sent.
23. **Does PostgreSQL store a `raw_personal_profiles` table?**
    No. `database/migrations/001_init.sql` contains only `users`, `sessions`, `privacy_policies`, `operation_definitions`, `public_resources`, `reference_coefficients`, `consent_preferences`, `execution_metadata`, and `audit_events`.
24. **How does the database layer work both with Docker PostgreSQL and without Docker?**
    `apps/api/src/db.ts` executes identical SQL migrations and parameterized queries via `pg.Pool` for `postgresql://` URLs and `@electric-sql/pglite` (WASM PostgreSQL) for `pglite://` or `memory://`.
25. **Are database queries vulnerable to SQL injection?**
    No. All queries use positional SQL parameters (`$1`, `$2`, ...) without string interpolation.
26. **How are passwords stored if a user registers an optional account?**
    Hashed with `crypto.scrypt` (`N=16384, r=8, p=1`) and a unique 16-byte random salt per user, verified with `crypto.timingSafeEqual`.
27. **How are session tokens stored and verified?**
    32-byte CSPRNG tokens (`crypto.randomBytes(32)`) are stored in `HttpOnly`, `SameSite=Lax` cookies; only their HMAC-SHA-256 digest (`hashSessionToken`) is stored in `sessions.token_hash`.
28. **How is CSRF prevented on authenticated account mutations?**
    `PATCH /api/v1/account/settings` and `DELETE /api/v1/account/data` verify an `X-CSRF-Token` header against the session-bound `csrf_token` using `crypto.timingSafeEqual`.
29. **How is cross-tenant isolation enforced?**
    Account routes derive `userId` exclusively from the verified server-side session lookup and scope SQL statements with `WHERE user_id = $1`.
30. **Why is `SESSION_SECRET` validated at startup?**
    `apps/api/src/config.ts` throws a fatal startup error in `production` if `SESSION_SECRET` is missing, under 32 characters, or matches known placeholders.
31. **What security headers are applied to responses?**
    `@fastify/helmet` and `infrastructure/Caddyfile` apply `Content-Security-Policy` (`default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and production HSTS.
32. **How are logs prevented from leaking cookies or credentials?**
    Fastify's Pino logger redacts `req.headers.cookie`, `req.headers.authorization`, `req.headers["x-csrf-token"]`, `*.password`, `*.token`, and `*.sessionSecret`, and `execution_metadata` stores only byte counts and timing.
33. **What prevents oversized payloads or denial-of-service floods?**
    Compute routes enforce `bodyLimit: 16384` (16 KB), `requestTimeout: 10000`, `@fastify/rate-limit`, and non-backtracking regexes.
34. **What does the Service Worker cache, and what does it exclude?**
    `apps/web/public/sw.js` caches static assets and explicit public `GET` governance/reference routes (`/api/v1/operations`, `/api/v1/policies`, `/api/v1/reference-catalog`). It bypasses all non-`GET` requests and `/api/v1/compute/*`, `/api/v1/auth/*`, `/api/v1/account/*`.
35. **Why does clearing browser memory not guarantee immediate RAM zeroization?**
    JavaScript engines control physical heap reclamation via garbage collection; dropping React state clears application references immediately, as documented on `/settings` and `docs/KNOWN_LIMITATIONS.md`.
36. **What is inside a downloadable Privacy Receipt?**
    Operation ID, execution mode, policy rule/version, approved vs. blocked field names, transformation IDs, UTF-8 byte metrics, SHA-256 hash of the minimized payload, and accuracy disclosures—zero raw PII.
37. **How does the Interactive Policy Playground work?**
    On `/policies`, toggling `maxOutboundSensitivity` (`P0` vs `P1`), `requireExplicitConsentForRemote`, or user consent flags re-runs `evaluateExecutionDecision` live across all 5 operations.
38. **How does the Privacy SDK Playground work?**
    On `/docs`, editing the JSON object executes `classifyProfile` and `measureUtf8Bytes` directly from `@datashadow/privacy-engine`.
39. **How can a judge verify network isolation independently of the built-in inspector?**
    Open Browser DevTools (`F12` -> Network tab) and filter by `/api/v1/compute`, or run the Playwright test suite which intercepts live `page.on('request')` events.
40. **Why does the UI use `lucide-react` exclusively and avoid gradients/glows?**
    Following `DESIGN.md` and the CC-BY-4.0 `unslop` design methodology (`heydamir/unslop`), quiet chrome and a single consistent icon set improve readability and avoid generic AI-template visual noise.
41. **How is accessibility verified?**
    Automated `axe-core` WCAG 2.2 AA scans across all 11 routes inside Playwright, semantic landmarks (`nav`, `main`, `aside`), skip link, visible 2px focus rings, `tabular-nums`, and `prefers-reduced-motion` support.
42. **Which responsive widths are tested?**
    `360px`, `390px`, `768px`, `1024px`, `1440px`, and `1920px` with automated horizontal overflow assertions.
43. **Does the Privacy Lab require user registration?**
    No. All four core scenarios and all governance explorers run unauthenticated.
44. **What happens if a user deletes their optional account via `/settings`?**
    `DELETE /api/v1/account/data` deletes the row in `users`, cascading deletions to `sessions`, `consent_preferences`, `execution_metadata`, and `audit_events`, and clears the session cookie.
45. **How is OpenAPI documentation kept synchronized with code?**
    `@fastify/swagger` inspects live Fastify route registrations and exposes `/api/v1/openapi.json` and `/api/v1/docs`.
46. **How is dependency supply-chain security checked?**
    Lockfile pinning (`package-lock.json`), `npm audit`, `scripts/security-scan.mjs`, and CycloneDX 1.5 SBOM generation (`scripts/generate-sbom.mjs`).
47. **What are the primary residual privacy risks?**
    Quasi-identifier combination (`ageBand` + `broadRegion` + rare `interests`), compromised client browser/extensions, and lack of formal k-anonymity guarantees.
48. **What happens if a user has `allowMinimizedRemoteRecommendations = false`?**
    `evaluateExecutionDecision` selects `BLOCKED` (`require-explicit-consent`) rather than silently downgrading consent.
49. **How can DataShadow evolve into a commercial SaaS product?**
    Publish `@datashadow/privacy-engine` and `@datashadow/policy-engine` as versioned npm SDKs, support tenant-scoped policy registries in PostgreSQL, and add signed policy distribution and automated CI privacy regression gates.
50. **Why is Web Worker execution used for local computation?**
    Offloads deterministic local calculation from the UI main thread and isolates local evaluation cleanly in a dedicated worker context.
51. **What if a browser does not support Web Workers (or in Node unit tests)?**
    `apps/web/src/workers/workerClient.ts` falls back gracefully to the identical pure TypeScript functions from `@datashadow/computation-engine`.
52. **Where is third-party attribution documented?**
    In `LICENSE`, `DESIGN.md`, `DESIGN_REFERENCES.md`, `README.md`, and the application footer (`heydamir/unslop`, CC BY 4.0).
