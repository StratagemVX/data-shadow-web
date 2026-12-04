# FINAL_DESIGN_REPORT.md — DataShadow Web

**Verification Date:** 2026-12-04
**Live Application:** `http://127.0.0.1:5173/` (Web) & `http://127.0.0.1:3001/` (API)

## Summary of Design Iterations
- **Iteration 1 (Foundation):** Refined homepage value proposition (`"Keep personal data where it belongs."`), removed repeated homepage CTA, replaced promotional footer tagline with `"Browser-first trust boundary"`, and standardized sentence-case boundary headers.
- **Iteration 2 (Product Craftsmanship):** Added the live 6-stage Privacy Execution Pipeline strip in `/lab`, fixed panel reading-order numbering (`1`–`6`), upgraded low-affordance `ghost` buttons to `secondary`, and aligned SQL identifier casing (`raw_personal_profiles`).
- **Iteration 3 (Refinement & Verification):** Fixed mobile `390px` table column crushing, resolved `axe-core` `scrollable-region-focusable` findings (`tabIndex={0}` + `aria-label`), tightened `<= 480px` mobile padding, and verified `88` viewport/route checks (`320px`–`1920px`) with `0` horizontal overflow.

## Twelve-Perspective Synthesis & Remaining Limitations
- **Strengths:** Calm `#101820` + `#F7F8FA` + `#087F75` palette, zero gradients/glows, `tabular-nums` byte instrumentation, live Web Worker vs. Fastify/Zod `.strict()` separation, and honest `/security` assurance table.
- **Remaining Limitations:** Recorded in [KNOWN_LIMITATIONS.md](KNOWN_LIMITATIONS.md) (browser JS GC zeroization, `P1` quasi-identifier linkage risk, external scanners `gitleaks`/`trivy`/`semgrep`/`vale` run in CI rather than locally, PGlite verified locally while Docker Postgres daemon was inactive, English-only UI, and planned third-party pen test).
