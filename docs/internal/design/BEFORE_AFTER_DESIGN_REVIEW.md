# BEFORE_AFTER_DESIGN_REVIEW.md — Visual & Functional Comparison

**Baseline:** `docs/screenshots/design-before/` (and `docs/screenshots/before/`, `docs/screenshots/before-unslop/`)
**Refined:** `docs/screenshots/design-after/`

## Key Visual & UX Improvements Verified in Screenshots

1. **Homepage (`/`) — `overview.png`:**
   - *Before:* Long technical headline (`"Browser-first computation with explicit server data minimization"`), repeated `Run in Privacy Lab` button in the left panel, and all-caps trust-boundary headers.
   - *After:* Direct headline (`"Keep personal data where it belongs."`), concise 2-line subtitle, single primary CTA (`Open Privacy Lab`), and calm sentence-case boundary titles (`Trust boundary — User device (browser)`).
2. **Privacy Lab (`/lab`) — `lab.png`:**
   - *Before:* Out-of-order panel numbering (`1 -> 3 -> 4 -> 5 -> 6 -> 2`), no top-level stage indicator, and passive receipt description.
   - *After:* Live 6-stage pipeline strip (`1 Input` through `6 Reconstruction`), sequential `1`–`6` panel numbering, and active-voice receipt copy.
3. **Mobile & Tablet (`320px`, `360px`, `390px`, `768px`) — `mobile/light/*.png`:**
   - *Before:* Data tables crushed narrow columns to 3-character strips; `ghost` toolbar buttons looked like plain text; `20px` panel padding cramped `320px` forms.
   - *After:* Readable `580px` min-width scrollable tables with `tabIndex={0}`, `secondary` button borders on all toolbar actions, `14px` mobile panel padding, and `0` horizontal overflow across `88` viewport/route checks.
