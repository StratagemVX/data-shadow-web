# PRESENTATION_SPEAKER_NOTES.md — DataShadow Web (SNH'26 SpectoV)

**Target Duration:** ~5 minutes (`300` seconds) across 6 slides.

## Slide 01 — Basic Information (~20 seconds)
- Introduce **DataShadow Web: Zero-Trust Personal Data Architecture** for the **Web Development** track.
- Pose the central question: *Why should a server receive personal information when the required computation can happen inside the user's browser?*
- Point to the boundary visual on the right: raw `P2`–`P4` fields stay inside the browser boundary (`TB-1`), while only approved `P0`/`P1` derived values cross to the Fastify API.

## Slide 02 — Problem & Context (~45 seconds)
- Clarify that traditional centralized applications are not universally insecure, but they often over-collect personal fields because computation defaults to the server.
- Highlight the operational consequences: larger server storage exposure, higher breach blast radius, and dependence on constant connectivity.
- Walk through the bottom comparison diagram: DataShadow inserts deterministic `P0`–`P4` classification and local Web Worker execution before any network crossing.

## Slide 03 — Solution Overview (~75 seconds)
- Trace the top spine inside `TB-1`: User Input (13 synthetic fields in volatile memory) → Deterministic Classifier (unknown fields default restrictively to `P3`) → 5-Operation Registry → Policy & Consent Engine.
- Explain the three branches:
  1. **Local (`0 B`):** Web Worker executes age/residency eligibility and savings runway offline with zero outbound bytes.
  2. **Remote (`Minimized`):** Allowlist minimizer strips `P2`–`P4`; Fastify + Zod `.strict()` validates `P0`/`P1` inputs; PostgreSQL stores policies and public catalog only (no `raw_personal_profiles` table).
  3. **Hybrid / Offline:** Private finances stay local while public regional coefficients are fetched (or read from Service Worker cache offline), then **Browser Reconstruction** happens strictly inside `TB-1`.

## Slide 04 — Track-Specific Guidance: Web Development (~65 seconds)
- Walk through the 7-step horizontal workflow (`React 19 UI → Privacy Engine → P0/P1 JSON → Fastify + Zod → PostgreSQL → Minimal Response → Browser Merge`).
- Reference the two live screenshots from `http://127.0.0.1:5173/lab` running Scenario B:
  - Top crop: `491 B` baseline minimized to `187 B` (`61.9%`), Data Leakage Guard clean, `MINIMIZED_REMOTE` decision.
  - Bottom crop: Server received only 6 keys (`operationId`, `policyVersion`, `ageBand`, `broadRegion`, `interests`, `consentGranted`) and the browser merged the 3 public catalog matches locally for Aarav in Seattle.

## Slide 05 — Impact & Demo Summary (~75 seconds)
- Present the verified UTF-8 computation payload sizes: `491 B` full-profile baseline vs. `187 B` (`61.9%` reduction, Scenario B), `158 B` (`67.8%` reduction, Scenario C), and `0 B` (`100.0%` reduction, Scenario A).
- State clearly: byte reduction measures payload minimization against a 13-field baseline and does not imply formal *k*-anonymity.
- Summarize the 7-step live evaluator demo flow and close on the design principle: *"The safest unnecessary data is the data a server never collects."*

## Slide 06 — Web Development Track Checklist (~20 seconds)
- Confirm all 9 Web Development checklist items are implemented and verified (`27/27` Vitest tests, `4/4` Playwright + `axe-core` WCAG 2.2 AA E2E tests), noting that database queries are verified locally on embedded PGlite while Docker Compose PostgreSQL 16 + Caddy HTTPS is configured for production.
