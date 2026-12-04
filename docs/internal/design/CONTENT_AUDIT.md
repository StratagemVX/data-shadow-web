# Content Audit — DataShadow Web

**Standard:** `CONTENT_STYLE_GUIDE.md` (Microsoft Writing Style Guide plain English, active voice, transparent technical terminology).

## Checks Applied Across UI & Documentation
- **Zero exclamation marks or hype words:** Removed promotional adjectives ("revolutionary", "seamless", "100% secure", "AI-powered", "military-grade").
- **Terminology precision:**
  - Data reduction bars explicitly state *"UTF-8 byte reduction (not formal anonymity)"*.
  - Data Leakage Guard states *"Verified clean: 0 of 6 raw P2–P4 identifiers present in outbound payload"* rather than claiming zero possible inference.
  - Network Inspector explicitly states it observes instrumented DataShadow operations rather than OS-level traffic, and provides Browser DevTools steps.
  - Security Assurance page (`/security`) lists concrete status tags (`Implemented and verified`, `Planned`) without fabricated scores or certificates.
- **Accessibility copy:** All form controls have explicit labels, sentence-case headings, and descriptive `aria-label` attributes on overrides, scrollable table regions, and icon-only controls.

## Copy Defects Found & Fixed in Source Code
1. **Promotional sidebar tagline (`apps/web/src/components/AppShell.tsx`):** Replaced `"Your Data. Your Device. Your Control."` with `"Browser-first trust boundary"`.
2. **Internal requirement jargon (`apps/web/src/pages/OverviewPage.tsx`):** Replaced `"Each scenario maps directly to a problem-statement requirement."` with `"Run each scenario in the Privacy Lab to inspect classification, outbound bytes, and server minimization."`.
3. **Schema identifier & status accuracy (`apps/web/src/pages/SecurityPage.tsx`):** Corrected `RawPersonalProfiles` to `raw_personal_profiles` (matching `database/migrations/001_init.sql` and `ArchitecturePage.tsx`) and updated the Docker Compose stack status to `"Configured (not live-verified)"`.
4. **Heading capitalization (`apps/web/src/pages/PrivacyLabPage.tsx`):** Standardized panel headings to sentence case (`Privacy receipt`, `Privacy decision timeline`).
