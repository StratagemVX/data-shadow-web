# Technical Architecture — DataShadow Web

## 1. Architectural Overview

DataShadow Web separates **browser-local sensitive execution** from **purpose-limited server lookups** using shared TypeScript contracts across a modular monorepo:

- `packages/contracts` — Shared Zod schemas, `P0–P4` sensitivity taxonomy, operation classes, decision records, and Privacy Receipt types.
- `packages/privacy-engine` — Deterministic field classifier, data minimizer, UTF-8 byte counter, SHA-256 digest helper, and synthetic profile generator.
- `packages/policy-engine` — Rule catalog and automatic execution decision engine.
- `packages/computation-engine` — Operation registry, local Web Worker calculators, and browser-side result reconstructors.
- `packages/design-system` — Theme tokens (light & dark) and accessible React UI primitives.
- `apps/api` — Fastify 5 API with strict Zod validation, OpenAPI 3.1, scrypt/session auth, and PostgreSQL (`pg` / PGlite) persistence.
- `apps/web` — React 19 + Vite console, Web Worker execution, and Service Worker offline support.

## 2. Logical Processing Pipeline

```mermaid
flowchart TD
  A[Synthetic Personal Data Input] --> B[Sensitivity Classifier P0-P4]
  B --> C[Operation Registry & Policy Engine]
  C --> D{Execution Decision Engine}
  D -->|LOCAL_ONLY / LOCAL_PREFERRED| E[Web Worker Local Execution]
  D -->|REMOTE_REQUIRED / HYBRID| F[Allowlist Data Minimization]
  D -->|BLOCKED| X[Blocked Before Egress]
  D -->|OFFLINE| Y[Cached Public Ref or Safe Deferral]
  F --> G[HTTPS POST + Server Zod .strict Validation]
  G --> H[PostgreSQL Public Catalog / Reference Lookup]
  E --> I[Browser Result Reconstruction]
  H --> I
```

## 3. Architectural Decision Records (ADRs)

- **ADR-01 (PostgreSQL Dual-Driver Abstraction):** `apps/api/src/db.ts` executes identical SQL migrations and parameterized queries against `pg.Pool` in production/Docker and `@electric-sql/pglite` (WASM PostgreSQL) when `DATABASE_URL` uses `pglite://` or `memory://`, eliminating mock repositories during local evaluation and CI.
- **ADR-02 (Deterministic Classifier over Heuristic-Only / LLM):** Field classification uses explicit schema definitions, linear-time regexes, and `P3` unknown defaults to avoid non-determinism, ReDoS risk, and external AI transmission.
- **ADR-03 (Allowlist Serialization):** Outbound requests are constructed exclusively from explicit allowlists (`buildAllowlistedPayload` and typed request builders) rather than deleting blocklisted properties from a cloned profile.
- **ADR-04 (Volatile Memory Default):** Synthetic profiles stay in React state and never persist to `localStorage` or `IndexedDB`, avoiding residual PII artifacts in browser storage.
