# DESIGN_SYSTEM.md — `@datashadow/design-system` Implementation Guide

This document describes the implemented `@datashadow/design-system` workspace package (`packages/design-system/`) and its application stylesheet (`apps/web/src/styles/app.css`). Visual principles and token values are specified in [DESIGN.md](DESIGN.md).

## 1. Package Structure

```text
packages/design-system/
├── src/
│   ├── tokens.css        # Light & dark CSS custom properties, typography, focus rings, reduced-motion
│   ├── components.tsx    # React primitives: Button, Panel, StatusBadge, Notice, StatCell
│   └── index.ts          # Public TypeScript exports
└── package.json
```

## 2. Token Architecture (`tokens.css`)

- **Theme switching:** Controlled via `data-theme="light"` (default `:root`) and `data-theme="dark"` on `document.documentElement`, persisted in `datashadow_theme_v1` in `localStorage`.
- **Surfaces & Borders:** `--bg-canvas`, `--bg-surface`, `--bg-raised`, `--bg-nav`, `--border-subtle`, `--border-strong`.
- **Typography:** System-local sans (`--font-sans`) and monospace (`--font-mono`) stacks with `.tabular-nums` and `.mono` utility classes. Zero external font CDN requests.
- **Focus & Motion:** `:focus-visible` renders a `2px solid var(--focus-ring)` outline with `2px` offset. `@media (prefers-reduced-motion: reduce)` collapses transitions and animations to `0.01ms`.

## 3. Component Primitives (`components.tsx`)

| Component | Props | Usage |
| --- | --- | --- |
| `Button` | `variant` (`primary`, `secondary`, `ghost`, `danger`), `size` (`sm`, `md`) | All interactive actions; `secondary` preferred for toolbar and inline actions to maintain clear button boundaries |
| `Panel` | `title`, `description`, `actions`, `as` (`section`, `div`, `article`) | Primary content container with `1px solid var(--border-subtle)` hairline and `8px` radius |
| `StatusBadge` | `tone` (`neutral`, `accent`, `warning`, `danger`, `info`), `mono` | Sensitivity tiers (`P0`–`P4`), execution modes, and trust boundary status |
| `Notice` | `tone` (`accent`, `warning`, `danger`, `info`), `title`, `role` (`status`, `alert`) | Inline validation errors, offline deferral alerts, and guided mode notices |
| `StatCell` | `label`, `value`, `meta`, `tone` | Key numeric indicators with `tabular-nums` alignment |

## 4. Responsive Layout & Table Standards (`app.css`)

- **Shell breakpoints:**
  - `>= 1024px`: Fixed `248px` left navigation rail (`--bg-nav`) + fluid workspace capped at `1440px`.
  - `< 1024px`: Collapsible drawer sidebar triggered by `.mobile-menu-btn`.
  - `<= 768px`: Single-column `.two-col`, `.flow-nodes`, and `.form-grid`; `2×2` `.stat-grid`; `16px` page padding.
  - `<= 480px`: Single-column `.stat-grid`; `20px` page title; wrapped timeline metadata.
- **Accessible Scrollable Tables (`.table-scroll`):**
  - Every data table is wrapped in `<div className="table-scroll" tabIndex={0} aria-label="...">` so keyboard users can focus and scroll overflowing tables (satisfying WCAG 2.1.1 / Axe `scrollable-region-focusable`).
  - Inside `@media (max-width: 768px)`, `.table-scroll .ds-table` enforces `min-width: 580px` so mobile viewports scroll horizontally rather than crushing columns to unreadable widths.
