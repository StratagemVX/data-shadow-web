# Accessibility Report — DataShadow Web

**Target Standard:** WCAG 2.2 AA (`wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`)
**Tooling:** `@axe-core/playwright` v4.10.2 + Playwright keyboard focus verification in headless Chromium.

## Automated & Manual Verification Summary
- **Playwright + Axe E2E suite (`npm run test:e2e`):** `4 passed (38.0s)` on the built `@datashadow/web` preview (`http://127.0.0.1:4173`) and API (`http://127.0.0.1:3001`).
- **Light-theme `axe-core` scan:** `0` violations across all 11 routes (`/`, `/lab`, `/architecture`, `/classifications`, `/policies`, `/activity`, `/offline`, `/security`, `/docs`, `/settings`, `/login`).
- **Dark-theme `axe-core` scan:** `0` violations across `/`, `/lab`, `/policies`, `/security`.
- **Keyboard-only navigation & scrollable regions:** Verified `Tab` reaches and focuses the `Skip to main content` link (`#main-content`) first; all form controls, override selects, and mode toggles are keyboard operable with 2px `--focus-ring`. Resolved an `axe-core` `scrollable-region-focusable` (`wcag211` / `wcag213`) finding on `.table-scroll` by scoping `min-width: 580px` to `@media (max-width: 768px)` and adding `tabIndex={0}` with descriptive `aria-label` attributes on all `.table-scroll` containers.
- **Responsive reflow:** `0` horizontal overflow verified at `360px`, `390px`, `768px`, `1024px`, `1440px`, and `1920px`.
- **Reduced motion:** `@media (prefers-reduced-motion: reduce)` disables CSS transitions.

## Remaining Limitations
- Zero automated `axe-core` violations do not constitute full manual screen-reader (NVDA/JAWS/VoiceOver) certification across every dynamic state.
- Interface copy is English-only (`lang="en"`).
