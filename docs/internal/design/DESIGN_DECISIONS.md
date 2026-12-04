# DESIGN_DECISIONS.md — Architectural & Visual Tradeoffs

| Decision | Reason | Implementation | Evidence |
| --- | --- | --- | --- |
| System-local sans & monospace fonts (`--font-sans`, `--font-mono`) | Zero external font CDN requests; preserves privacy offline and online | `packages/design-system/src/tokens.css` | `0` external font requests in DevTools |
| Single primary CTA on Homepage (`Open Privacy Lab`) | Eliminates repeated CTAs and focuses first-time evaluators on the core workbench | `apps/web/src/pages/OverviewPage.tsx` | `docs/screenshots/design-after/desktop/light/overview.png` |
| Sentence-case trust boundary titles & active-voice microcopy | Improves readability and aligns with Microsoft Writing Style Guide | `TrustBoundaryDiagram.tsx`, `PrivacyLabPage.tsx`, `OverviewPage.tsx` | `docs/screenshots/design-after/` |
| Mobile `.ds-table` `min-width: 580px` inside `@media (max-width: 768px)` | Prevents 3-character column crushing on `320px`–`390px` while keeping desktop tables unclipped | `apps/web/src/styles/app.css` | `88/88` viewport/route overflow checks passed |
| Keyboard-focusable `.table-scroll` (`tabIndex={0}` + `aria-label`) | Ensures keyboard-only users can scroll overflowing tables (WCAG 2.1.1) | All table pages & `NetworkInspectorPanel.tsx` | `0` `axe-core` violations across 11 routes |
| Sequential `1`–`6` Privacy Lab panel numbering + 6-stage pipeline strip | Aligns DOM/visual reading order and clarifies `Input -> Reconstruction` flow | `apps/web/src/pages/PrivacyLabPage.tsx` | `docs/screenshots/design-after/desktop/light/lab.png` |
