# UNSLOP_AUDIT_REPORT.md — DataShadow Web

**Methodology:** [heydamir/unslop](https://github.com/heydamir/unslop) (pinned commit `620163eedb3529d9cd23a3994ed8d287d06f760d`, License: **CC BY 4.0**, Author: Damir Sokolovsky `@heydamir`) combined with Microsoft Fluent 2 accessibility standards, IBM Carbon density principles, Cloudflare Zero Trust console framing, and the Microsoft Writing Style Guide.

**Target Application:** DataShadow Web (`http://127.0.0.1:5173/`, built preview `http://127.0.0.1:4173/`, API `http://127.0.0.1:3001/`)
**Routes Audited:** All 11 routes (`/`, `/lab`, `/architecture`, `/classifications`, `/policies`, `/activity`, `/offline`, `/security`, `/docs`, `/settings`, `/login`) across `320px`, `360px`, `390px`, `768px`, `1024px`, `1280px`, `1440px`, and `1920px` in light and dark themes.
**Before / After Screenshots:** `docs/screenshots/before/` & `docs/screenshots/before-unslop/` vs. `docs/screenshots/after-unslop/`

---

## 1. Confirmed Flaws & Implemented Corrections

### USL-001 — Mobile 390px Table Column Crushing
- **Page / Component:** `/lab`, `/classifications`, `/policies`, `/security`, `/docs` (`.table-scroll` / `.ds-table`)
- **Screenshot Reference:** `docs/screenshots/before/mobile/light/{lab,classifications,policies,security,docs}.png`
- **Original Appearance:** On `390px` viewports, tables compressed narrow columns (`Preview`, `Class`, `Execution rule`, `Status`) into 3-character-wide wrapped strips before triggering horizontal scroll.
- **Identified Problem:** `.ds-table` had `width: 100%` with no `min-width`, forcing the browser to crush columns to minimum intrinsic word-break widths.
- **Severity:** High (usability & readability)
- **Applicable Unslop Principle:** Dense technical data must remain legible without layout distortion across breakpoints.
- **Recommended & Implemented Correction:** Scoped `.table-scroll .ds-table { min-width: 580px; }` inside `@media (max-width: 768px)` and added `-webkit-overflow-scrolling: touch` to `.table-scroll`.
- **Modified Source Files:** `apps/web/src/styles/app.css`
- **Verification Result:** Verified in `docs/screenshots/after-unslop/mobile/light/*.png` and `88/88` viewport/route checks (`0` horizontal overflow).

### USL-002 — Scrollable Table Regions Not Keyboard Focusable (WCAG 2.1.1)
- **Page / Component:** All table panels across `/architecture`, `/classifications`, `/policies`, `/security`, `/docs`, `/activity`, `/lab`
- **Original Appearance:** `<div className="table-scroll">` lacked `tabIndex` and an accessible label.
- **Identified Problem:** `@axe-core/playwright` reported `scrollable-region-focusable` (`serious`, `wcag211` / `wcag213`) when a table overflowed horizontally without focusable content.
- **Severity:** High (accessibility)
- **Applicable Unslop Principle:** Interactive and scrollable data containers must be keyboard operable.
- **Recommended & Implemented Correction:** Added `tabIndex={0}` and descriptive `aria-label` attributes to all `.table-scroll` wrappers and kept desktop `.two-col` tables within container width.
- **Modified Source Files:** `apps/web/src/pages/ArchitecturePage.tsx`, `ClassificationsPage.tsx`, `PoliciesPage.tsx`, `SecurityPage.tsx`, `DocsPage.tsx`, `ActivityPage.tsx`, `PrivacyLabPage.tsx`, `apps/web/src/components/NetworkInspectorPanel.tsx`
- **Verification Result:** `npm run test:e2e` `axe-core` scan passed with `0` violations across all 11 routes in light and dark themes.

### USL-003 — Privacy Lab Reading-Order Numbering Mismatch
- **Page / Component:** `/lab` (`apps/web/src/pages/PrivacyLabPage.tsx`)
- **Screenshot Reference:** `docs/screenshots/before/desktop/light/lab.png`, `docs/screenshots/before/mobile/light/lab.png`
- **Original Wording:** Panels were numbered `1` -> `3` -> `4` -> `5` -> `6` -> `2`.
- **Identified Problem:** Moving the 5-column inspector table to full width below `.lab-grid` left its heading numbered `2.` after `6.`, breaking reading order on both desktop and mobile.
- **Severity:** Medium (information hierarchy)
- **Applicable Unslop Principle:** Visual hierarchy and numbering must match actual DOM and reading order.
- **Recommended & Implemented Correction:** Renumbered panels sequentially (`1` through `6`) and standardized headings to sentence case (`Privacy receipt`, `Privacy decision timeline`).
- **Modified Source Files:** `apps/web/src/pages/PrivacyLabPage.tsx`
- **Verification Result:** Verified in `docs/screenshots/after-unslop/desktop/light/lab.png` and `mobile/light/lab.png`.

### USL-004 — Missing 6-Stage Pipeline Indicator in Privacy Lab
- **Page / Component:** `/lab` (`apps/web/src/pages/PrivacyLabPage.tsx`, `apps/web/src/styles/app.css`)
- **Original Appearance:** Evaluators had to read through multiple panels to trace the 6-stage execution sequence.
- **Identified Problem:** No single at-a-glance indicator connected `Input -> Classification -> Decision -> Minimization -> Execution -> Reconstruction` to live session state.
- **Severity:** Medium (evaluator comprehension)
- **Applicable Unslop Principle:** Replace decorative status pills with functional state indicators tied to real execution data.
- **Recommended & Implemented Correction:** Added `.pipeline-strip` (`nav[aria-label="Privacy execution pipeline"]`) reflecting live `latestOutcome` state.
- **Modified Source Files:** `apps/web/src/pages/PrivacyLabPage.tsx`, `apps/web/src/styles/app.css`
- **Verification Result:** Verified in `docs/screenshots/after-unslop/desktop/light/lab.png` and `mobile/light/lab.png`.

### USL-005 — Repeated Primary Call to Action on Homepage
- **Page / Component:** `/` (`apps/web/src/pages/OverviewPage.tsx`)
- **Screenshot Reference:** `docs/screenshots/before-unslop/desktop/light/overview.png`
- **Original Appearance:** Hero displayed `Open Privacy Lab` + `Inspect architecture`, and the `Live trust boundary model` panel below repeated `Run in Privacy Lab`.
- **Identified Problem:** Repeated CTA button immediately below the hero primary action.
- **Severity:** Low (visual restraint)
- **Applicable Unslop Principle:** Avoid repeated calls to action; maintain one clear primary action per view.
- **Recommended & Implemented Correction:** Removed the duplicate `Run in Privacy Lab` button from the `Live trust boundary model` panel header.
- **Modified Source Files:** `apps/web/src/pages/OverviewPage.tsx`
- **Verification Result:** Verified in `docs/screenshots/after-unslop/desktop/light/overview.png`.

### USL-006 — Low-Affordance Ghost Buttons in Topbar, Overview & Policies
- **Page / Component:** `AppShell.tsx`, `OverviewPage.tsx`, `PoliciesPage.tsx`
- **Screenshot Reference:** `docs/screenshots/before/mobile/light/overview.png`
- **Original Appearance:** `Simulate offline`, `Clear session memory`, `Read API & SDK docs`, and `Reset default` used `variant="ghost"`, blending into static text on mobile and desktop.
- **Identified Problem:** Interactive controls lacked clear 1px button boundaries.
- **Severity:** Medium (interaction clarity)
- **Applicable Unslop Principle:** Controls must have clear affordances without relying on color alone.
- **Recommended & Implemented Correction:** Upgraded those controls to `variant="secondary"`.
- **Modified Source Files:** `apps/web/src/components/AppShell.tsx`, `apps/web/src/pages/OverviewPage.tsx`, `apps/web/src/pages/PoliciesPage.tsx`
- **Verification Result:** Verified in `docs/screenshots/after-unslop/` across desktop, tablet, and mobile.

### USL-007 — Promotional Tagline, Hackathon Jargon & Schema Name Mismatch
- **Page / Component:** `AppShell.tsx`, `OverviewPage.tsx`, `SecurityPage.tsx`
- **Original Wording:** `"Your Data. Your Device. Your Control."`, `"Each scenario maps directly to a problem-statement requirement."`, `"RawPersonalProfiles"`, `"Implemented (not live-verified)"`.
- **Identified Problem:** Slogan-style footer copy, internal hackathon phrasing, and inconsistent SQL table casing (`RawPersonalProfiles` vs `raw_personal_profiles` in `001_init.sql`).
- **Severity:** Medium (content accuracy & tone)
- **Applicable Unslop Principle:** Plain English, active voice, exact technical identifiers, zero marketing fluff.
- **Recommended & Implemented Correction:** Updated to `"Browser-first trust boundary"`, `"Run each scenario in the Privacy Lab to inspect classification, outbound bytes, and server minimization."`, `raw_personal_profiles`, and `"Configured (not live-verified)"`.
- **Modified Source Files:** `apps/web/src/components/AppShell.tsx`, `apps/web/src/pages/OverviewPage.tsx`, `apps/web/src/pages/SecurityPage.tsx`
- **Verification Result:** Verified in `docs/screenshots/after-unslop/` and live browser inspection.

### USL-008 — Cramped Mobile Panel Padding at 320px–480px
- **Page / Component:** Global layout (`apps/web/src/styles/app.css`)
- **Original Appearance:** `16px` page padding + `20px` panel padding consumed `72px` horizontally at `320px` width.
- **Identified Problem:** Left only `248px` for form inputs and tables on `320px` screens.
- **Severity:** Low (mobile ergonomics)
- **Applicable Unslop Principle:** Responsive spacing should adapt proportionally on compact screens.
- **Recommended & Implemented Correction:** Set `.app-content { padding: 12px; }`, `.app-topbar { padding: 8px 12px; }`, and `.ds-panel { padding: 14px; }` inside `@media (max-width: 480px)`.
- **Modified Source Files:** `apps/web/src/styles/app.css`
- **Verification Result:** Verified `0` horizontal overflow across `88` viewport/route checks (`320px`–`1920px`).

---

## 2. Ten Independent Design Review Perspectives

| Perspective | What Works | Remaining Gap / Unresolved Concern |
| --- | --- | --- |
| **Senior Microsoft Product Designer** | Calm `#101820` rail, `#F7F8FA`/`#FFFFFF` surfaces, zero gradients/glows, crisp 1px borders | Main JS chunk (`451.66 kB`) could be split further if chart/editor libraries are added later |
| **SpectoV Hackathon Evaluator** | 6-stage pipeline strip, live byte counters, Scenario A–D, and downloadable Privacy Receipt make the core value verifiable in < 60s | Requires reading `KNOWN_LIMITATIONS.md` or `/security` to understand formal *k*-anonymity is not claimed |
| **First-Time Nontechnical User** | Guided overview mode hides raw JSON tables by default; `Run evaluator walkthrough` automates a full demo | `P0`–`P4` notation still requires a brief glance at `/classifications` or field tooltips |
| **Enterprise SaaS Customer** | `/security` separates verified controls from planned controls honestly; PostgreSQL schema omits raw PII tables | External SOC 2 / third-party pen test is `Planned`, not yet completed |
| **Cybersecurity Architect** | `scrypt` (`N=32768`), `HttpOnly` + `SameSite=Lax`, timing-safe `X-CSRF-Token`, Zod `.strict()`, CSP headers | `gitleaks`, `trivy`, `semgrep` run in CI only (not installed on local host) |
| **Privacy Engineer** | Deterministic browser classifier defaults unknown fields to `P3`; local worker emits `0 B` | Browser JS memory cannot guarantee immediate physical zeroization before GC |
| **Frontend Architect** | Clean React 19 + TS monorepo (`@datashadow/design-system`, `privacy-engine`, `policy-engine`, `computation-engine`) | `vite preview` in E2E requires port `3001` API CORS allowlist to include `4173` |
| **Accessibility Specialist** | `0` `axe-core` WCAG 2.2 AA violations across all 11 routes; keyboard-focusable `.table-scroll` (`tabIndex={0}`); `prefers-reduced-motion` | Manual NVDA/VoiceOver screen-reader testing across every dynamic state is not yet automated |
| **Technical Content Editor** | Active-voice, plain-English copy aligned with Microsoft Writing Style Guide; zero hype adjectives | `vale` CLI was not installed locally for automated prose linting |
| **Mobile User** | Collapsible drawer nav, readable `580px` min-width scrollable tables, `0` horizontal overflow down to `320px` | Long JSON code blocks in `/docs` and `/lab` require vertical scrolling on `320px` screens |
