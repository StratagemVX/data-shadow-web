# Threat Model — DataShadow Web

**Methodology:** STRIDE (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege)
**Scope:** Browser client (`apps/web`), shared privacy/policy/computation engines (`packages/*`), Fastify API server (`apps/api`), PostgreSQL database (`database/`), and local/Docker deployment boundary.

---

## 1. Assets

| Asset ID | Asset | Sensitivity | Storage / Location |
| --- | --- | --- | --- |
| A1 | Raw synthetic personal fields (name, email, phone, DOB, exact address, private numeric income/savings) | P2–P3 | Browser memory only (never persisted server-side) |
| A2 | Restricted secrets & identifiers (synthetic national IDs, session secrets, API credentials) | P4 | Browser memory (never sent to computation API); server env / Secret store |
| A3 | Approved derived representations (age band, broad region, interest categories, numeric bracket) | P0–P1 | Transient HTTPS request body |
| A4 | Privacy policy rules & operation registry | P0–P1 | Shared code + PostgreSQL `privacy_policies`, `operation_definitions` |
| A5 | Account credentials & session records (optional authentication) | P4 / P2 | PostgreSQL `users`, `sessions` (scrypt password hash, SHA-256 session token hash) |
| A6 | Public reference data & recommendation catalog | P0 | PostgreSQL `public_resources`, `reference_coefficients`; Service Worker public cache |
| A7 | Sanitized execution metadata & audit events | P1 | PostgreSQL `execution_metadata`, `audit_events` |

---

## 2. Actors

- **Unauthenticated Evaluator / End User:** Runs Privacy Lab scenarios locally and against public computation endpoints without creating an account.
- **Authenticated User (Optional Account):** Manages persistent consent preferences and sanitized activity metadata across sessions.
- **Malicious Network Observer / MITM:** Attempts to intercept or replay HTTP traffic between browser and API.
- **Compromised Client Script / XSS Payload:** Attempts to read memory, storage, or bypass browser-side minimization.
- **Malicious API Client:** Sends raw P2–P4 fields, unknown properties, oversized payloads, or unapproved operations directly to the API, bypassing browser-side checks.
- **Unauthorized Cross-Tenant User:** Attempts to read, modify, or delete another user's `/api/v1/account/*` records.

---

## 3. Trust Boundaries & Entry Points

```
[TB-1: Browser Device Boundary]
  User Input -> Sensitivity Classifier -> Policy & Decision Engine -> Web Worker (Local)
                                                                   -> Minimization & Allowlist (Outbound)
       |
       |  (TB-2: Network Boundary — HTTPS / CORS / Origin / CSRF / Rate Limit)
       v
[TB-3: API Server Boundary]
  Fastify Server -> Strict Zod Schema (unknown keys rejected) -> Independent Policy Verification -> Purpose-Limited Handler
       |
       |  (TB-4: Database Boundary — Parameterized SQL / Least-Privilege Role)
       v
[TB-5: PostgreSQL Storage]
  Approved metadata, policies, public resources, hashed sessions (NO raw personal profile table)
```

**Critical Security Invariant:** Client-side classification and policy decisions are privacy UX and data-minimization controls, **never** server-side authorization. TB-3 independently validates every inbound request schema, rejects unknown fields, enforces operation allowlists, and checks session ownership.

---

## 4. STRIDE Threat Analysis

| ID | Category | Target | Threat Description | Mitigation | Verification Method | Residual Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | Information Disclosure | TB-1 -> TB-2 | Browser accidentally serializes raw P2–P4 profile fields in outbound recommendation or hybrid estimation request | Explicit outbound allowlist builder in `packages/privacy-engine`; P4 hard-blocked; automated network assertions in Playwright & unit tests | Unit + Playwright network payload inspection | Compromised browser extension or XSS on same origin can still read in-memory state |
| T2 | Tampering / Bypass | TB-2 -> TB-3 | Attacker bypasses browser UI and sends raw `email`, `dateOfBirth`, `nationalId`, or extra fields directly to `/api/v1/compute/*` | Fastify central Zod validation with `.strict()` (rejects unexpected properties with HTTP 400); no generic eval/compute endpoint | Integration & security test suite | Legitimate-looking minimized fields within schema bounds can still be submitted by automated clients (rate-limited) |
| T3 | Information Disclosure | TB-1 (Cache / Storage) | Service Worker caches private computation responses, auth responses, or raw personal profiles | Service Worker (`sw.js`) caches only static build assets and explicit public `GET` catalog/reference endpoints; `POST`, `/api/v1/account/*`, and auth routes bypass cache (`network-only`) | Playwright offline cache audit | Browser memory may retain state until tab close or GC even after user clicks "Clear data" |
| T4 | Spoofing | TB-3 (Auth) | Attacker guesses or steals session identifiers or sends forged login requests | `crypto.randomBytes(32)` opaque session tokens; only SHA-256 token hash stored in DB; `HttpOnly`, `SameSite=Lax`, `Secure` (prod) cookies; `crypto.scrypt` password hashing; rate-limited `/login` | Security integration tests | XSS on the app origin could still issue authenticated requests while session is active (mitigated by strict CSP) |
| T5 | Elevation of Privilege | TB-3 (Account API) | Authenticated User A accesses or deletes User B's consent settings or execution metadata | All `/api/v1/account/*` handlers derive `userId` strictly from verified server session and scope SQL `WHERE user_id = $1`; CSRF token header required on cookie mutations | Cross-account isolation test with two synthetic users | Admin/DB operator with direct database access can read operational metadata tables |
| T6 | Repudiation / Leakage | TB-3 (Logs & Errors) | Server logs or HTTP error responses leak raw request bodies, session cookies, stack traces, or DB connection strings | Structured Fastify logging with explicit path redaction (`req.headers.cookie`, `req.headers.authorization`, `password`); generic 4xx/5xx error envelopes in production | Security log-redaction test | Operational timestamps and IP rate-limit counters exist transiently in memory |
| T7 | Denial of Service | TB-2 -> TB-3 | Oversized JSON payloads, regex backtracking, or request floods exhaust API CPU/memory | Fastify `bodyLimit` (16 KB for compute routes), `@fastify/rate-limit`, request timeout (`10000ms`), deterministic O(n) pattern matchers without catastrophic backtracking | Security rate-limit & payload-limit test | Distributed L7 DDoS beyond single-instance rate limit requires edge/reverse-proxy WAF |
| T8 | Information Disclosure (Inference) | TB-1 -> TB-3 | Combination of minimized attributes (`ageBand` + `broadRegion` + `interests`) narrows candidate identity | Documented as residual linkage risk; coarse age bands (10–15 yr spans) and macro-regions only; no persistent linkage token sent on unauthenticated compute calls | Privacy documentation & UI notice | High-uniqueness combinations in sparse populations cannot achieve formal k-anonymity without population suppression |
| T9 | Tampering (XSS / Framing) | TB-1 (Browser) | Attacker injects script or frames DataShadow in a clickjacking iframe | Restrictive Content-Security-Policy (`default-src 'self'; script-src 'self'; object-src 'none'; frame-ancestors 'none'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, no `dangerouslySetInnerHTML` | HTTP header verification test & static scan | Dependency supply-chain compromise mitigated via lockfile pinning and audit |

---

## 5. Permitted Information Flows

1. **Local-Only Flow (`LOCAL_ONLY`):** Raw fields (P0–P4) stay in browser memory -> Web Worker computes eligibility -> result displayed. **Zero computation bytes cross TB-2.**
2. **Remote Recommendation Flow (`REMOTE_REQUIRED`):** User interests (P1) + age band (derived P1 from P3) + broad region (derived P1 from P3) -> allowlist validated -> `POST /api/v1/compute/recommendations` -> DB queries `public_resources` -> public resource catalog returned -> browser merges with local context.
3. **Hybrid Estimation Flow (`HYBRID`):** Private numeric inputs stay in browser Web Worker -> only category key (`P0/P1`) sent to `POST /api/v1/compute/reference-values` -> server returns public reference coefficients -> browser combines local private input with public coefficients to compute final estimate.
4. **Blocked Flow (`BLOCKED`):** Any request attempting to transmit P4 fields or unminimized P3 fields is rejected at TB-1 (decision engine) and, if forged externally, rejected with HTTP 400/403 at TB-3.
