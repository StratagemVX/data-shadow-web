# DESIGN.md — DataShadow Web Design System

Design discipline informed by **unslop** by Damir Sokolovsky (`heydamir/unslop`, pinned commit `620163eedb3529d9cd23a3994ed8d287d06f760d`, CC BY 4.0), Fluent 2 accessibility standards, Carbon Design System density patterns, and Cloudflare Zero Trust / Linear console clarity.

---

## 1. Visual Direction

- **Product:** DataShadow Web — a browser-first privacy console that classifies sensitive fields locally, decides where computations run, minimizes outbound payloads, and reconstructs results on the user's device.
- **Character:** Calm, exact, auditable.
- **World:** Privacy engineering instrumentation and network inspection benches — crisp paper/slate surfaces, hairline dividers, tabular figures, and explicit trust boundaries.
- **Moments:**
  1. The interactive **Trust Boundary & Live Data Flow Diagram** showing the dashed device boundary vs. server boundary with live packet states (`LOCAL`, `MINIMIZED`, `BLOCKED`, `REMOTE`, `RECONSTRUCTED`).
  2. The **Live Payload Comparison & Network Inspector** comparing UTF-8 baseline profile bytes against actual transmitted bytes side by side.
- **Signature:** A persistent **Trust Boundary Badge / Indicator** (`On device · 0 B sent` vs. `Minimized remote · X B sent` vs. `Blocked by policy`) paired with monospace UTF-8 byte counters across the Privacy Lab and inspector.

---

## 2. Color Tokens

All foreground/background pairs are selected to meet **WCAG 2.2 AA** (>= 4.5:1 for normal text, >= 3:1 for large text and UI boundaries). No hue-to-hue gradients, glows, or ambient color blobs.

### Light Theme (Default Console)

| Token | Value | Role |
| --- | --- | --- |
| `--bg-canvas` | `#F7F8FA` | Page background |
| `--bg-surface` | `#FFFFFF` | Primary panel & card surface |
| `--bg-raised` | `#F1F4F7` | Active row, table header, input well |
| `--bg-nav` | `#101820` | Left navigation rail & top structural chrome |
| `--bg-nav-hover` | `#1B2632` | Navigation item hover |
| `--bg-nav-active` | `#22303F` | Navigation active item |
| `--text-primary` | `#17212B` | Primary headings & body text (contrast > 14:1 on `#FFFFFF`) |
| `--text-secondary` | `#475569` | Secondary labels & explanations (contrast > 7:1 on `#FFFFFF`) |
| `--text-muted` | `#5B6777` | Meta labels & timestamps (contrast > 5.4:1 on `#FFFFFF`) |
| `--text-on-nav` | `#F1F5F9` | Text inside `#101820` navigation rail |
| `--text-on-nav-muted` | `#9FB0C2` | Section labels inside `#101820` navigation rail |
| `--border-subtle` | `#DDE3E9` | Hairline dividers & panel borders |
| `--border-strong` | `#B8C4D0` | Input borders & active table dividers |
| `--accent-primary` | `#087F75` | Primary action & local-privacy indicator (white text contrast: 4.94:1) |
| `--accent-primary-hover` | `#06675F` | Hover state for primary accent |
| `--accent-surface` | `#E7F4F2` | Subtle local-execution highlight background |
| `--accent-ink` | `#065F57` | Accent text on light surfaces (contrast > 6.8:1) |
| `--status-warning` | `#9A630F` | Warning / minimized-remote / P2-P3 text on light (`#FEF7E6` bg) |
| `--status-warning-bg` | `#FEF7E6` | Warning surface |
| `--status-danger` | `#B42318` | Restricted P4 / blocked operation / error text (`#FEF3F2` bg) |
| `--status-danger-bg` | `#FEF3F2` | Danger surface |
| `--focus-ring` | `#087F75` | 2px solid focus outline with 2px offset |

### Dark Theme

| Token | Value | Role |
| --- | --- | --- |
| `--bg-canvas` | `#0E1318` | Page background |
| `--bg-surface` | `#151C24` | Card & panel surface |
| `--bg-raised` | `#1D2631` | Active row & input surface |
| `--bg-nav` | `#0A0E12` | Left navigation rail |
| `--bg-nav-hover` | `#161E27` | Navigation hover |
| `--bg-nav-active` | `#1E2936` | Navigation active |
| `--text-primary` | `#EEF2F6` | Primary text (contrast > 14:1 on `#151C24`) |
| `--text-secondary` | `#A9B6C5` | Secondary text (contrast > 7.5:1 on `#151C24`) |
| `--text-muted` | `#8D9CAD` | Meta text (contrast > 5.3:1 on `#151C24`) |
| `--border-subtle` | `rgba(238, 242, 246, 0.10)` | Hairlines |
| `--border-strong` | `rgba(238, 242, 246, 0.20)` | Input & focus borders |
| `--accent-primary` | `#14B8A6` | Dark-theme primary indicator & interactive highlight |
| `--accent-ink` | `#5EEAD4` | Accent text on `#151C24` |
| `--accent-surface` | `rgba(20, 184, 166, 0.14)` | Local-execution tint |
| `--status-warning` | `#FBBF24` | Minimized-remote / warning text on dark |
| `--status-warning-bg` | `rgba(245, 158, 11, 0.14)` | Warning background |
| `--status-danger` | `#F87171` | Restricted P4 / blocked text on dark |
| `--status-danger-bg` | `rgba(239, 68, 68, 0.14)` | Danger background |

---

## 3. Typography

- **Interface sans-serif:** `"Segoe UI", "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif` (system-local, zero external font tracker requests).
- **Technical monospace:** `"Cascadia Code", "JetBrains Mono", "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace` — used for JSON payloads, policy IDs, UTF-8 byte sizes, timestamps, and field names.
- **Weights:** `400` (body), `500` (labels, buttons, table headers), `600` (headings & key metrics only). Never `700–900`.
- **Tabular figures:** `font-variant-numeric: tabular-nums` enforced on all byte counts, latencies, percentages, and table numeric columns.
- **Casing:** Sentence case across navigation, buttons, and section headers. No wide-tracked uppercase headers.

| Role | Size | Line height | Weight |
| --- | --- | --- | --- |
| Page title (`h1`) | `24px` (`20px` mobile) | `1.25` | `600` |
| Section heading (`h2`) | `18px` | `1.35` | `600` |
| Panel title (`h3`) | `15px` | `1.4` | `600` |
| Body | `14px` | `1.55` | `400` |
| Compact / Table | `13px` | `1.45` | `400` / `500` |
| Meta / Code / Mono | `12px` | `1.5` | `400` / `500` |

---

## 4. Spacing, Radii, and Elevation

- **4px grid:** All spacing uses `4, 8, 12, 16, 20, 24, 32, 48, 64` px.
- **Shell layout:** Fixed `248px` left navigation rail on desktop (`>= 1024px`), collapsible drawer on tablet/mobile (`< 1024px`), fluid main workspace capped at `1440px` max width, `24px` page padding (`16px` on `< 640px`).
- **Radii (nested):** Panels `8px`, inner cards/inputs `6px`, compact controls/tags `4px`. No full pill buttons or exaggerated rounded cards.
- **Elevation:** Depth comes from surface contrast + `1px solid var(--border-subtle)` hairlines. Only dialogs/menus use a subtle neutral shadow (`0 4px 16px rgba(16, 24, 32, 0.10)`).

---

## 5. Iconography & Motion

- **Single icon set:** `lucide-react` exclusively, `16px` or `18px`, `strokeWidth={1.5}`. No emojis in navigation, headings, or labels.
- **Motion:** Functional transitions only (`transition: background-color 150ms ease-out, border-color 150ms ease-out, color 150ms ease-out`). Diagram flow highlights animate only during actual execution. Respect `@media (prefers-reduced-motion: reduce)` by disabling all transitions.

---

## 6. Breakpoints

- Mobile small: `360px`, `390px` (single column, stacked panels, collapsible nav drawer)
- Tablet: `768px` (two-column summary grids, horizontal scroll wrappers for wide tables)
- Desktop: `1024px`, `1440px`, `1920px` (persistent sidebar + split Privacy Lab workbench)
