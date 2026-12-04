# Evaluator Demonstration Guide (5-Minute Script)

1. **Open DataShadow Web (`/`)** — Confirm the overview screen loads without requiring login or credentials.
2. **Enter Privacy Lab (`/lab`)** — Inspect the preloaded synthetic profile (e.g., `Aarav Nair (Synthetic)`) and note masked previews by default in the Sensitive-Field Classification table (`P0`–`P4`).
3. **Run Scenario A (Local Eligibility)** — Select `Scenario A · Local-only` (`local-eligibility`), click **Run computation**, and inspect the Network Inspector (`0 B` sent, `LOCAL_WORKER`).
4. **Run Scenario B (Minimized Recommendations)** — Select `Scenario B · Minimized remote`, observe the outbound preview (`ageBand`, `broadRegion`, `interests` only), click **Run computation**, and inspect the personalized local match list alongside the UTF-8 byte reduction bar.
5. **Run Scenario C (Hybrid Estimation)** — Select `Scenario C · Hybrid`, verify `monthlyIncome` and `monthlySavings` are absent from the outbound payload, run computation, and inspect the mathematical breakdown combining local numbers with PostgreSQL regional coefficients.
6. **Test Policy Guard** — Select `Policy Guard · Blocked` (`raw-profile-export`) and verify the policy engine blocks transmission with `0 B` sent.
7. **Test Offline Mode (`/offline` or top bar `Simulate offline`)** — Toggle offline mode, run `local-eligibility` (succeeds), run `resource-recommendations` (defers safely), then restore connectivity and verify the **Revalidate policy & consent** prompt appears.
8. **Download Sanitized Privacy Receipt** — Click **Download Privacy Receipt** to verify the JSON receipt contains SHA-256 payload digest and byte metrics with zero raw PII.
9. **Inspect Security & Architecture (`/security`, `/architecture`, `/docs`)** — Review trust boundaries, control verification statuses, and test custom JSON in the Privacy SDK Playground.
