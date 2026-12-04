# UI & UX Audit — DataShadow Web

**Audit Scope:** All 11 routes (`/` through `/login`) across `360px`, `390px`, `768px`, `1024px`, `1440px`, and `1920px` viewports, benchmarked against `DESIGN.md` and `heydamir/unslop` (CC BY 4.0).

## Slop Patterns Avoided / Eliminated
- Zero hue-to-hue gradient buttons, ambient glows, glassmorphism, floating decorative cards, or emoji labels.
- Single consistent icon library (`lucide-react`, `16px`/`18px`, `1.5` stroke).
- Quiet `#101820` navigation rail + `#F7F8FA` / `#FFFFFF` paper-slate surfaces with `#087F75` reserved for primary actions and local-device boundaries.
- Monospace `tabular-nums` enforced on all UTF-8 byte counters, latencies, and percentages.

## Visual Defects Found & Fixed During Screenshot Inspection
1. **Desktop mobile menu button leakage (`overview-desktop.png`):** `.ds-btn` (`display: inline-flex`) had higher source order than `.mobile-menu-btn { display: none }`. Fixed via `@media (min-width: 1024px) { .mobile-menu-btn { display: none; } }` in `apps/web/src/styles/app.css`.
2. **Mobile 360px horizontal overflow (`tests/e2e/datashadow.spec.ts`):** Grid children and long monospace JSON/strings expanded grid tracks past `360px`. Fixed by adding `min-width: 0` on `.ds-panel`, `.stack-*`, `.lab-grid > *`, `.two-col > *`, and `white-space: pre-wrap; word-break: break-word` on `.code-block`.
3. **Mobile 390px timeline badge vertical wrapping (`privacy-lab-mobile-390.png`):** Narrow `28px` first grid column wrapped the 3rd child badge (`DEVICE · 0 ms`). Fixed by placing `.timeline-item > :last-child` in column 2 (`grid-column: 2; justify-self: start`).
4. **Desktop classification table clipping (`privacy-lab-desktop-1440.png`):** Moved the Sensitive-field classification inspector out of the half-width left column into a full-width panel below `.lab-grid` so all 5 columns fit cleanly on desktop.
5. **Mobile 390px table column crushing (`docs/screenshots/before/mobile/light/`):** On `390px` viewports, tables on `/lab`, `/classifications`, `/policies`, `/security`, and `/docs` crushed columns to 3-character widths before scrolling. Fixed by scoping `.table-scroll .ds-table { min-width: 580px; }` inside `@media (max-width: 768px)` and adding `-webkit-overflow-scrolling: touch` in `apps/web/src/styles/app.css`.
6. **Privacy Lab reading-order numbering (`apps/web/src/pages/PrivacyLabPage.tsx`):** Moving the inspector table below `.lab-grid` left sections numbered `1 -> 3 -> 4 -> 5 -> 6 -> 2`. Renumbered panels in true top-to-bottom DOM and visual order (`1` through `6`).
7. **Low-affordance ghost actions (`apps/web/src/components/AppShell.tsx`, `apps/web/src/pages/OverviewPage.tsx`):** Upgraded `Simulate offline`, `Clear session memory`, and `Read API & SDK docs` from `ghost` to `secondary` button styling for clear interactive affordance.

## Before & After Visual Evidence
- **Before screenshots:** `docs/screenshots/before/{desktop,mobile}/{light,dark}/*.png` (44 PNGs)
- **After screenshots:** `docs/screenshots/after/{desktop,tablet,mobile}/{light,dark}/*.png` (66 PNGs across `1440×900`, `768×1024`, and `390×844`)
