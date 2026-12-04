# Performance Report — DataShadow Web

## Test Environment
- **Hardware / OS:** Windows (`win32`, `x64`)
- **Node.js:** `v22.14.0`
- **Database:** Embedded PostgreSQL (`@electric-sql/pglite` v0.2.17)
- **Browser:** Playwright Headless Chromium `159.0.8154.6`

## Frontend Bundle Optimization (`vite build`)
After introducing `React.lazy()` + `Suspense` route-based code splitting in `apps/web/src/App.tsx`:
- **Initial main JS chunk (`index-*.js`):** **`451.11 kB` (`135.19 kB` gzip)**.
- **Lazy route chunks:** `ClassificationsPage` (`2.53 kB` / `1.01 kB` gzip), `LoginPage` (`3.11 kB` / `1.31 kB` gzip), `ArchitecturePage` (`3.82 kB` / `1.43 kB` gzip), `SettingsPage` (`4.16 kB` / `1.53 kB` gzip), `PoliciesPage` (`4.55 kB` / `1.54 kB` gzip), `DocsPage` (`4.60 kB` / `1.62 kB` gzip), `OfflinePage` (`4.76 kB` / `1.80 kB` gzip), `ActivityPage` (`5.14 kB` / `1.76 kB` gzip), `SecurityPage` (`5.17 kB` / `2.07 kB` gzip).
- **Web Worker (`privacy.worker-*.js`):** `94.94 kB`.
- **Stylesheet (`index-*.css`):** `14.51 kB` (`3.52 kB` gzip).

## Computation & API Latency (Node `v22.14.0`)
| Operation | Execution Location | Outbound Payload (UTF-8) | Full-Profile Reduction (491 B) | Measured Latency |
| --- | --- | --- | --- | --- |
| Field Classification (13 fields) | Browser (`privacy-engine`) | `0 B` | — | `1.07 ms` |
| Scenario A (`local-eligibility`) | Browser Web Worker | `0 B` | `100.0%` | `0.30 ms` (local fn) |
| Scenario B (`resource-recommendations`) | Browser + Fastify + PGlite | `187 B` | `61.9%` | `55.02 ms` (API inject) |
| Scenario C (`hybrid-estimate`) | Browser + Fastify + PGlite | `158 B` | `67.8%` | `8.03 ms` (API inject) / `74.2 ms` (Chromium E2E) |
