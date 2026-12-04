# DataShadow Web

**Your Data. Your Device. Your Control.**

A browser-first privacy architecture that processes sensitive information locally and shares only what computation requires.

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Problem Statement & Motivation](#2-problem-statement--motivation)
3. [Proposed Solution & Objectives](#3-proposed-solution--objectives)
4. [Innovation & Product Differentiators](#4-innovation--product-differentiators)
5. [Scope & Functional / Nonfunctional Requirements](#5-scope--functional--nonfunctional-requirements)
6. [Requirements Traceability Matrix](#6-requirements-traceability-matrix)
7. [Complete Feature List & Routes](#7-complete-feature-list--routes)
8. [Technology Stack & Selection Rationale](#8-technology-stack--selection-rationale)
9. [System Architecture & Trust Boundaries](#9-system-architecture--trust-boundaries)
10. [Diagrams (Data Flow, Sequence, Component, Database ER)](#10-diagrams)
11. [Folder Structure & Module Descriptions](#11-folder-structure--module-descriptions)
12. [Core Algorithms & Mathematical Formulas](#12-core-algorithms--mathematical-formulas)
13. [Worked Examples & Data Reduction Calculations](#13-worked-examples--data-reduction-calculations)
14. [Privacy Lab User Guide & Screenshots](#14-privacy-lab-user-guide--screenshots)
15. [Network Inspector & Offline Architecture](#15-network-inspector--offline-architecture)
16. [API Reference & Database Design](#16-api-reference--database-design)
17. [Authentication, Authorization & Secret Management](#17-authentication-authorization--secret-management)
18. [Threat Model, OWASP Mapping & Security Evidence](#18-threat-model-owasp-mapping--security-evidence)
19. [Privacy Policy, Retention & Error Handling](#19-privacy-policy-retention--error-handling)
20. [Installation, Development, Docker & CI/CD](#20-installation-development-docker--cicd)
21. [Testing & Measured Performance Results](#21-testing--measured-performance-results)
22. [Traditional vs. DataShadow Comparison](#22-traditional-vs-datashadow-comparison)
23. [Evaluator Walkthrough & 5-Minute Demo Script](#23-evaluator-walkthrough--5-minute-demo-script)
24. [Ten-Perspective Evaluation Summary & Viva Q&A](#24-ten-perspective-evaluation-summary--viva-qa)
25. [Scalability, SaaS Strategy & Commercial Use Cases](#25-scalability-saas-strategy--commercial-use-cases)
26. [Limitations, Residual Risks & Troubleshooting](#26-limitations-residual-risks--troubleshooting)
27. [Contributing, License, Attribution & Responsible Disclosure](#27-contributing-license-attribution--responsible-disclosure)

---

## 1. Executive Summary

DataShadow Web challenges the centralized web assumption that user profiles must be transmitted to servers before any computation occurs. Instead, sensitive personal fields (`P2–P4`) remain inside ephemeral browser memory and execute inside a local Web Worker whenever possible. When server data is genuinely required—such as querying a public resource catalog or retrieving regional benchmark coefficients—the browser derives coarse `P0/P1` representations via an explicit outbound allowlist, validates them against strict server-side Zod schemas, and reconstructs personalized results locally on the user's device.

---

## 2. Problem Statement & Motivation

### SpectoV Hackathon Problem Statement
Traditional web applications send complete user data to servers because architectures default to centralized processing. DataShadow Web demonstrates:
1. Sensitive-field identification (`P0–P4`).
2. Computation classification (`LOCAL_ONLY`, `LOCAL_PREFERRED`, `REMOTE_REQUIRED`, `HYBRID`, `BLOCKED`).
3. Automatic local vs. remote execution decisions.
4. Data transformation before transmission.
5. Functional operation under restricted connectivity.
6. Reconstruction of server-side results without exposing raw sensitive data.
7. Data minimization and measurable byte reduction.
8. Scalable full-stack web architecture.
9. Future SaaS integration capabilities.

### Problems with Centralized Architectures
- Collecting raw birth dates, street addresses, emails, and financial numbers on servers increases breach blast radius, compliance burden, and unnecessary third-party exposure.
- Network unavailability breaks even simple client-capable logic when apps couple UI flows to server round-trips.

---

## 3. Proposed Solution & Objectives

DataShadow Web routes every computation through four deterministic browser modules before any network socket opens:
1. **Sensitive-Data Classifier (`@datashadow/privacy-engine`)**: Tags each field `P0–P4`, defaults unknown fields restrictively to `P3`, detects pattern mismatches, and masks previews by default.
2. **Operation Registry (`@datashadow/computation-engine`)**: Catalogs approved computations, required inputs, allowlists, and offline behavior.
3. **Policy & Decision Engine (`@datashadow/policy-engine`)**: Produces an explainable `DecisionRecord` evaluating sensitivity, policy caps, explicit consent, and connectivity.
4. **Allowlist Minimizer & Reconstructor**: Serializes only permitted `P0/P1` fields and merges public server responses back with local context in the browser.

---

## 4. Innovation & Product Differentiators

All ten differentiators are driven by live application state:
1. **Privacy Decision Timeline** (`apps/web/src/pages/PrivacyLabPage.tsx`) — Ordered millisecond trace across device, network, and server boundaries.
2. **Data Leakage Prevention Indicator** — Scans outbound payload previews against all raw `P2–P4` synthetic profile strings.
3. **Live Payload Comparison** — Compares UTF-8 bytes of the hypothetical full profile (`491 B` for Preset 0) against the actual transmitted payload (`0 B`, `187 B`, `158 B`).
4. **Downloadable Sanitized Privacy Receipt** — Exports a JSON audit receipt with SHA-256 payload hash and zero raw PII.
5. **Interactive Policy Playground** (`/policies`) — Live policy cap and consent toggles updating the execution matrix immediately.
6. **Real Offline Demonstration** (`/offline`) — Real Service Worker caching (`sw.js`) + offline simulation + consent revalidation on reconnect.
7. **Trust Boundary Visualizer** (`TrustBoundaryDiagram.tsx`) — Live device/network/server boundary diagram.
8. **Sanitized Execution Replay** (`/activity`) — Replays session execution receipts without retaining personal inputs.
9. **Privacy SDK Playground** (`/docs`) — Interactive JSON tester calling `@datashadow/privacy-engine`.
10. **Security & Privacy Evidence Centre** (`/security`) — Verified control matrix, retention disclosure, and limitations.

---

## 5. Scope & Functional / Nonfunctional Requirements

### Functional Scope
- Unauthenticated Privacy Lab with 4 mandatory scenarios (A: Local Eligibility, B: Minimized Recommendations, C: Hybrid Estimation, D: Offline Mode) + Blocked Policy Guard.
- Strict Fastify + PostgreSQL API (`apps/api`) with optional pseudonymous accounts (`/login`, `/settings`) for persisting consent preferences.

### Nonfunctional Requirements
- **Determinism:** Zero external generative AI APIs; reproducible classification and policy decisions.
- **Accessibility:** WCAG 2.2 AA (`0` `axe-core` violations across all 11 routes).
- **Responsiveness:** Verified across `360px`, `390px`, `768px`, `1024px`, `1440px`, and `1920px` with zero horizontal overflow.
- **Security:** OWASP ASVS Level 2 aligned controls, strict Zod `.strict()` schemas, scrypt + SHA-256 session tokens, CSRF header validation, Helmet CSP.

---

## 6. Requirements Traceability Matrix

See [PRODUCT_SPECIFICATION.md](PRODUCT_SPECIFICATION.md) for the complete 9-row traceability table mapping `REQ-01` through `REQ-09` to source modules and automated test files.

---

## 7. Complete Feature List & Routes

| Route | Component | Purpose |
| --- | --- | --- |
| `/` | `OverviewPage.tsx` | Product introduction, summary metrics, live trust boundary preview, 4 scenarios |
| `/lab` | `PrivacyLabPage.tsx` | Primary interactive workbench, walkthrough, classifier, decision engine, receipt, inspector |
| `/architecture` | `ArchitecturePage.tsx` | Trust boundaries `TB-1` through `TB-5` and permitted flows |
| `/classifications` | `ClassificationsPage.tsx` | `P0–P4` specification and live deterministic classifier tester |
| `/policies` | `PoliciesPage.tsx` | Interactive Policy Playground and live 5-operation decision matrix |
| `/activity` | `ActivityPage.tsx` | Sanitized Execution Replay and PostgreSQL `execution_metadata` feed |
| `/offline` | `OfflinePage.tsx` | Offline simulation, Service Worker cache inventory, public reference cache timestamp |
| `/security` | `SecurityPage.tsx` | Public security assurance controls table, data disposition, and limitations |
| `/docs` | `DocsPage.tsx` | Privacy SDK Playground, API summary, and OpenAPI 3.1 links |
| `/settings` | `SettingsPage.tsx` | Consent switches, theme toggle, localStorage inventory, session/account deletion |
| `/login` | `LoginPage.tsx` | Optional pseudonymous account registration, login, and session revocation |

---

## 8. Technology Stack & Selection Rationale

| Layer | Technology | Rationale |
| --- | --- | --- |
| Frontend | React 19, TypeScript (`strict`), Vite 6, `lucide-react` | Strict static typing, fast Worker bundling, single 1.5-stroke icon family |
| Design System | `@datashadow/design-system` (CSS tokens, light/dark) | Zero external font/CSS trackers; deterministic WCAG 2.2 AA contrast |
| Backend | Node.js 22 LTS, Fastify 5, Zod 4.6.7, `@fastify/swagger` | High-throughput typed validation (`.strict()`) and live OpenAPI 3.1 docs |
| Database | PostgreSQL SQL via `pg` (prod/Docker) & `@electric-sql/pglite` (local/CI) | Identical parameterized SQL and schema constraints without requiring external cloud DBs |
| Testing | Vitest 5.1.2, Playwright 1.51.1, `@axe-core/playwright` | Unit, integration, privacy boundary, security, offline network blocking, and WCAG 2.2 AA verification |
| Infrastructure | Docker Compose, PostgreSQL 16, Caddy 2.9, GitHub Actions | Reproducible production HTTPS reverse proxy with zero exposed DB ports |

---

## 9. System Architecture & Trust Boundaries

- **TB-1 (User Device / Browser):** Input -> Classifier -> Policy Engine -> Execution Decision -> Web Worker (local) or Allowlist Minimizer (outbound).
- **TB-2 (Network):** HTTPS + CORS allowlist + rate limits + 16 KB compute body cap.
- **TB-3 (API Server):** Fastify independently validates every payload with `.strict()` Zod schemas and verifies session/CSRF tokens. Client-side decisions never act as server authorization.
- **TB-4/5 (PostgreSQL):** Stores versioned policies, public catalogs, regional coefficients, optional scrypt credentials, and sanitized metadata. **No `raw_personal_profiles` table exists.**

---

## 10. Diagrams

### System & Data Flow Diagram

```mermaid
flowchart TD
  U[Synthetic Profile Input] --> C[Browser Classifier P0-P4]
  C --> P[Policy & Decision Engine]
  P -->|LOCAL_ONLY / LOCAL_PREFERRED| W[Web Worker Local Execution]
  P -->|REMOTE_REQUIRED / HYBRID| M[Allowlist Minimization P0-P1]
  P -->|BLOCKED| BLK[Blocked Before Egress - 0 B]
  P -->|OFFLINE| OFF[Cached Public Ref or Safe Deferral]
  M -->|HTTPS + Zod .strict| API[Fastify API Server]
  API --> DB[(PostgreSQL)]
  DB --> API
  API --> R[Browser-Side Reconstruction]
  W --> R
```

### Sequence Diagram (Scenario C — Hybrid Estimation)

```mermaid
sequenceDiagram
  participant User
  participant Browser as Browser + Web Worker
  participant API as Fastify API
  participant DB as PostgreSQL

  User->>Browser: Enter synthetic income ($5200), savings ($1150), city (Seattle)
  Browser->>Browser: Classify P0-P4 & evaluate Policy (HYBRID)
  Browser->>Browser: Compute local savings rate in Web Worker
  Browser->>API: POST /api/v1/compute/reference-values {referenceCategory, broadRegion} (158 B)
  API->>DB: SELECT * FROM reference_coefficients WHERE category=$1 AND broad_region=$2
  DB-->>API: {baselineMultiplier: 3.5, regionalIndex: 1.08, recommendedRatio: 0.2}
  API-->>Browser: Public regional coefficients (545 B)
  Browser->>Browser: Reconstruct target reserve (19656) & monthly gap (-110) locally
```

### Component Diagram

```mermaid
flowchart LR
  WEB[apps/web] --> DS[packages/design-system]
  WEB --> PE[packages/privacy-engine]
  WEB --> POL[packages/policy-engine]
  WEB --> COMP[packages/computation-engine]
  API[apps/api] --> CON[packages/contracts]
  API --> PE
  API --> POL
  API --> COMP
  PE --> CON
  POL --> CON
  COMP --> CON
```

### Database ER Diagram

See [docs/DATABASE.md](docs/DATABASE.md) for the complete Mermaid ER diagram and field-by-field Data Dictionary.

---

## 11. Folder Structure & Module Descriptions

```text
datashadow-web/
├── apps/
│   ├── api/                  # Fastify 5 API server, PostgreSQL/PGlite client, auth, routes
│   └── web/                  # React 19 + Vite PWA, Web Worker, 11 routes, visualizers
├── packages/
│   ├── contracts/            # Shared Zod .strict() schemas & TypeScript contracts
│   ├── privacy-engine/       # P0-P4 classifier, minimizer, UTF-8 byte metrics, synthetic presets
│   ├── policy-engine/        # Privacy policies & automatic execution decision engine
│   ├── computation-engine/   # Operation registry, local calculators, browser reconstructors
│   └── design-system/        # Light/dark tokens and accessible React UI primitives
├── database/
│   └── migrations/001_init.sql
├── tests/
│   ├── unit/                 # 16 unit tests (classifier, minimization, decision, math)
│   ├── integration/          # 3 API + PGlite DB + Auth/CRUD tests
│   ├── privacy/              # 4 boundary & Service Worker exclusion tests
│   ├── security/             # 4 tenant isolation, CSRF, headers, secret tests
│   └── e2e/                  # 4 Playwright E2E, offline, WCAG 2.2 AA & responsive tests
├── docs/                     # Architecture, privacy, API, DB, offline, testing, evaluator docs & screenshots
├── infrastructure/           # Dockerfiles & Caddyfile HTTPS reverse proxy
├── scripts/                  # security-scan.mjs & generate-sbom.mjs
└── .github/workflows/ci.yml  # Full CI verification pipeline
```

---

## 12. Core Algorithms & Mathematical Formulas

1. **Sensitivity Classification (`classifyField`):**
   - Known schema lookup -> field-name regex (`CREDENTIAL_NAME_RE`, `FINANCIAL_NAME_RE`, `PII_NAME_RE`) -> unknown restrictive fallback (`P3`) -> value-pattern elevation (`EMAIL_VALUE_RE`, `PHONE_VALUE_RE`, `SECRET_KEY_RE`, never downgrading higher tiers) -> optional user override.
2. **Execution Decision Priority (`evaluateExecutionDecision`):**
   - (1) Reject `BLOCKED` operations -> (2) Prefer `LOCAL` for `LOCAL_ONLY`/`LOCAL_PREFERRED` -> (3) Enforce `maxOutboundSensitivity` & outbound allowlist -> (4) Require explicit consent -> (5) Offline safe deferral / timestamped cached reference fallback -> (6) Execute `MINIMIZED_REMOTE` or `HYBRID`.
3. **UTF-8 Byte Reduction Formula:**
   $$\text{Data Reduction \%} = \frac{\text{Baseline UTF-8 Bytes} - \text{Transmitted UTF-8 Bytes}}{\text{Baseline UTF-8 Bytes}} \times 100$$
4. **Hybrid Estimation Reconstruction Formula (`reconstructHybridEstimate`):**
   - Local private inputs: monthly income $I$, monthly savings $S$ (retained on device).
   - Server public constants for `(referenceCategory, broadRegion)`: multiplier $m$, regional index $\rho$, recommended ratio $r$.
   - $\text{Target Reserve} = I \times m \times \rho$
   - $\text{Recommended Monthly Savings} = I \times r$
   - $\text{Monthly Savings Gap} = (I \times r) - S$

---

## 13. Worked Examples & Data Reduction Calculations

Using Synthetic Preset 0 (`Aarav Nair`, baseline UTF-8 size = `491 B`):
- **Scenario A (`local-eligibility`):** Evaluates `1997-08-14` locally (`>= 18` -> `true`). Transmitted = `0 B`. Reduction = `100.0%`.
- **Scenario B (`resource-recommendations`):** Sends `{ operationId, policyVersion, ageBand: "25-34", broadRegion: "North America", interests: ["privacy-tools", "developer-security"], consentGranted: true }` = `187 B`. Reduction = `((491 - 187) / 491) × 100 = 61.9%`.
- **Scenario C (`hybrid-estimate`):** Sends `{ operationId, policyVersion, referenceCategory: "emergency-reserve-baseline", broadRegion: "North America", consentGranted: true }` = `158 B`. With $I = 5200, S = 1150$ retained locally and server returning $m = 3.5, \rho = 1.08, r = 0.2$: Target Reserve = $5200 \times 3.5 \times 1.08 = 19656\text{ USD-eq}$, Recommended Monthly = $1040\text{ USD-eq}$, Monthly Gap = $-110\text{ USD-eq}$. Reduction = `((491 - 158) / 491) × 100 = 67.8%`.

---

## 14. Privacy Lab User Guide & Screenshots

### Overview Console (Desktop 1440px)
![DataShadow Web Overview](docs/screenshots/overview-desktop.png)

### Privacy Lab Workbench (Desktop 1440px)
![DataShadow Privacy Lab Desktop](docs/screenshots/privacy-lab-desktop-1440.png)

### Interactive Policy Playground (Desktop 1440px)
![DataShadow Policies Playground](docs/screenshots/policies-desktop.png)

### Privacy Lab Dark Theme (Desktop 1440px)
![DataShadow Privacy Lab Dark](docs/screenshots/privacy-lab-dark-1440.png)

### Privacy Lab Mobile Layout (390px)
![DataShadow Privacy Lab Mobile](docs/screenshots/privacy-lab-mobile-390.png)

### Engineering, Verification & Notices
- **Architecture & Verification Reports:** [PRODUCT_SPECIFICATION.md](PRODUCT_SPECIFICATION.md), [DESIGN.md](DESIGN.md), [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md), [PRIVACY_VERIFICATION_REPORT.md](PRIVACY_VERIFICATION_REPORT.md), [SECURITY_AUDIT_REPORT.md](SECURITY_AUDIT_REPORT.md), [ACCESSIBILITY_REPORT.md](ACCESSIBILITY_REPORT.md), [PERFORMANCE_REPORT.md](PERFORMANCE_REPORT.md), [KNOWN_LIMITATIONS.md](KNOWN_LIMITATIONS.md)
- **Third-Party Notices & Attribution:** [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)
- **Internal Design Audit Archive:** `docs/internal/design/` (and screenshot evidence in `docs/screenshots/`)

---

## 15. Network Inspector & Offline Architecture

- **Network & Privacy Inspector:** Displays method (`LOCAL_WORKER`, `POST`, `BLOCKED`, `DEFERRED`), route, status, request/response UTF-8 byte sizes, duration, policy ID, approved fields, and removed fields. Evaluators can independently cross-verify traffic in Browser DevTools (`F12` -> Network -> filter `/api/v1/compute`).
- **Offline PWA (`apps/web/public/sw.js`):** Caches static assets and public governance/reference `GET` routes only. Never caches `POST` requests, compute responses, `/api/v1/auth/*`, or `/api/v1/account/*`. Restoring connectivity triggers mandatory policy & consent revalidation (`revalidationRequired`). See [docs/OFFLINE.md](docs/OFFLINE.md).

---

## 16. API Reference & Database Design

- Full API Reference: [docs/API.md](docs/API.md) (and live OpenAPI UI at `/api/v1/docs`)
- Full Database ER Diagram & Data Dictionary: [docs/DATABASE.md](docs/DATABASE.md)

---

## 17. Authentication, Authorization & Secret Management

- Optional account registration/login (`/login`) uses `crypto.scrypt` (`N=32768, r=8, p=1`) + per-user random 16-byte salts + `crypto.timingSafeEqual`.
- Session tokens use `crypto.randomBytes(32)` stored in `HttpOnly`, `SameSite=Lax`, and `Secure` (production) cookies; only their **HMAC-SHA-256** digest (`hashSessionToken`) is stored in PostgreSQL `sessions.token_hash`.
- Downloadable Privacy Receipts include a **SHA-256** integrity digest (`minimizedPayloadSha256`) of the minimized outbound JSON payload (an integrity check, not an independently authenticated audit signature).
- Account mutations require a valid `X-CSRF-Token` matching the session record and enforce `WHERE user_id = $1`.
- Production startup validates `SESSION_SECRET` length (`>= 32`) and rejects placeholders (`apps/api/src/config.ts`).

---

## 18. Threat Model, OWASP Mapping & Security Evidence

- STRIDE Threat Model: [THREAT_MODEL.md](THREAT_MODEL.md)
- OWASP ASVS / API Checklist: [SECURITY_CHECKLIST.md](SECURITY_CHECKLIST.md)
- Security Audit Report: [SECURITY_AUDIT_REPORT.md](SECURITY_AUDIT_REPORT.md)
- Privacy Verification Report: [PRIVACY_VERIFICATION_REPORT.md](PRIVACY_VERIFICATION_REPORT.md)
- CycloneDX 1.5 SBOM (`309` components): [docs/security/sbom.cdx.json](docs/security/sbom.cdx.json)

---

## 19. Privacy Policy, Retention & Error Handling

- Raw synthetic profiles stay strictly in volatile React memory and clear on page reload or clicking **Reset lab** / **Clear session memory**.
- Only explicit user consent toggles and public reference caches (`datashadow_public_ref_cache_v1`) can persist locally, and are inspectable/clearable under `/settings`.
- API errors return generic JSON envelopes (`error`, `message`) without stack traces or database strings. See [docs/PRIVACY.md](docs/PRIVACY.md).

---

## 20. Installation, Development, Docker & CI/CD

### Prerequisites
- Node.js `22+` LTS and npm `10+` (verified on Windows `v22.14.0` / `npm 11.14.1`; works cross-platform on macOS and Linux).
- Optional: Docker & Docker Compose for PostgreSQL 16 + Caddy HTTPS deployment.

### Step-by-Step Local Setup

**macOS / Linux (bash/zsh):**
```bash
cp .env.example .env
npm ci
npm run build
npm run db:migrate
npm run db:seed
```

**Windows (PowerShell):**
```powershell
Copy-Item .env.example .env
npm ci
npm run build
npm run db:migrate
npm run db:seed
```

> **Database note:** By default `.env.example` uses `DATABASE_URL=pglite://./.data/pglite` (embedded WASM PostgreSQL) so local development and automated tests run identical PostgreSQL SQL without requiring a running Docker daemon. For full PostgreSQL 16 container verification, use `docker compose up --build -d` (see [PRODUCTION_VERIFICATION_REPORT.md](PRODUCTION_VERIFICATION_REPORT.md)).

Run backend API and frontend dev server in two terminals:
```bash
# Terminal 1 (API on http://127.0.0.1:3001)
npm run dev:api

# Terminal 2 (Frontend on http://127.0.0.1:5173)
npm run dev:web
```

### Production Build & Docker
```bash
npm run build
docker compose up --build -d
```
See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) and [.github/workflows/ci.yml](.github/workflows/ci.yml) for full CI/CD details.

---

## 21. Testing & Measured Performance Results

All automated suites passed after final edits (`win32 x64`, Node `v22.14.0`, Chromium `159.0.8154.6`):

- `npm run typecheck && npm run build` — Passed (`0` errors across 7 workspaces)
- `npm run test:unit` — `16/16` passed
- `npm run test:integration` — `3/3` passed (real Fastify + PGlite PostgreSQL SQL)
- `npm run test:privacy` — `4/4` passed
- `npm run test:security` — `4/4` passed
- `npm run test:e2e` — `4/4` passed (Scenarios A–D, offline blocking, `0` `axe-core` WCAG 2.2 AA violations across all 11 routes, `0` horizontal overflow from `360px` to `1920px`)
- `npm audit` — `0` vulnerabilities across `242` packages
- `npm run security:scan` — `0` secret or unsafe sink findings

See [docs/TESTING.md](docs/TESTING.md) and [PERFORMANCE_REPORT.md](PERFORMANCE_REPORT.md) for measured latencies and bundle sizes.

---

## 22. Traditional vs. DataShadow Comparison

| Dimension | Traditional Centralized App (Hypothetical Baseline) | DataShadow Web (Measured) |
| --- | --- | --- |
| Profile fields transmitted (Scenario A) | All 13 fields (`491 B` UTF-8) | `0 B` (executed in Web Worker) |
| Profile fields transmitted (Scenario B) | All 13 fields (`491 B` UTF-8) | `187 B` (`61.9%` reduction; P0/P1 allowlist) |
| Profile fields transmitted (Scenario C) | All 13 fields (`491 B` UTF-8) | `158 B` (`67.8%` reduction; income/savings kept local) |
| Raw PII table in PostgreSQL | Typically persisted | **None** (`0` raw profile tables) |
| Restricted connectivity | Fails on server dependency | Local scenarios continue; remote defers safely |

---

## 23. Evaluator Walkthrough & 5-Minute Demo Script

Follow the 9-step demonstration script in [docs/evaluator/DEMO_GUIDE.md](docs/evaluator/DEMO_GUIDE.md), or click **Run evaluator walkthrough** on `/lab`.

---

## 24. Ten-Perspective Evaluation Summary & Viva Q&A

- Full 10-perspective audit: [docs/evaluator/EVALUATION_REPORT.md](docs/evaluator/EVALUATION_REPORT.md)
- Evaluator scorecard: [EVALUATOR_SCORECARD.md](EVALUATOR_SCORECARD.md)
- 52 Technical Viva Questions & Answers: [docs/evaluator/VIVA_QUESTIONS.md](docs/evaluator/VIVA_QUESTIONS.md)

---

## 25. Scalability, SaaS Strategy & Commercial Use Cases

- **Implemented now:** Modular `@datashadow/*` packages, versioned policies in PostgreSQL, Policy Playground, Privacy SDK Playground, and optional account consent storage.
- **Commercial SaaS roadmap (planned):** Publish `@datashadow/privacy-engine` and `@datashadow/policy-engine` as versioned public npm packages, tenant-scoped organization policy registries, signed policy distribution, and CI privacy-budget gates for fintech, healthcare pre-screening, HR eligibility forms, and compliant analytics portals.

---

## 26. Limitations, Residual Risks & Troubleshooting

See [docs/KNOWN_LIMITATIONS.md](docs/KNOWN_LIMITATIONS.md) for documented memory-GC, client-XSS, quasi-identifier linkage, and offline first-load limitations.

**Troubleshooting:**
- If `PORT 3001` or `5173` is already bound, adjust `API_PORT` in `.env` and `VITE_API_BASE_URL` accordingly.
- If running Playwright locally for the first time, run `npx playwright install chromium`.

---

## 27. Contributing, License, Attribution & Responsible Disclosure

- **License:** MIT ([LICENSE](LICENSE))
- **Third-Party Design Attribution:** Interface craft, spacing scale, neutral ramp discipline, and anti-slop review principles adapted from [`heydamir/unslop`](https://github.com/heydamir/unslop) (pinned commit `620163eedb3529d9cd23a3994ed8d287d06f760d`) by Damir Sokolovsky (`@heydamir`), licensed under **CC BY 4.0**. See [DESIGN_REFERENCES.md](DESIGN_REFERENCES.md) and [THIRD_PARTY_DEPENDENCIES.md](THIRD_PARTY_DEPENDENCIES.md).
- **Development Transparency:** Built with AI-assisted coding and verification workflows; the runtime DataShadow Web application contains zero external generative AI calls and executes all privacy, policy, and minimization rules deterministically.
- **Responsible Disclosure & Contributing:** See [SECURITY.md](SECURITY.md) and [CONTRIBUTING.md](CONTRIBUTING.md).
