# EVALUATOR_DEMO_SCRIPT.md — Live Jury Walkthrough

**URL:** `http://127.0.0.1:5173/lab` (no account or login required)
**Optional DevTools Check:** Press `F12` → **Network** tab → filter by `/api/v1/compute`

## Step-by-Step Live Demo (~2 minutes)

1. **Inspect Synthetic Profile (`/lab`, Panel 1):**
   - Point out that all 13 fields (including `fullName`, `email`, `dateOfBirth`, `monthlyIncome`, `syntheticNationalId`) are synthetic and held only in volatile React state (`491 B` UTF-8 baseline).
2. **Run Scenario A (`local-eligibility`):**
   - Click **Run computation**.
   - Show `0 B` outbound payload (`100%` reduction), `LOCAL` execution in Web Worker, and `0` requests in Browser DevTools.
3. **Run Scenario B (`resource-recommendations`):**
   - Select Scenario B and click **Run computation**.
   - Show `187 B` outbound payload (`61.9%` reduction) and `Server received request keys (6): operationId, policyVersion, ageBand, broadRegion, interests, consentGranted`.
   - Open the **Trust Boundary** tab to show `5. Browser Reconstruction` inside the user device boundary.
4. **Run Scenario C (`hybrid-estimate`):**
   - Select Scenario C and click **Run computation**.
   - Show `158 B` outbound payload (`67.8%` reduction) with `monthlyIncome` (`5200`) and `monthlySavings` (`1150`) kept strictly in the browser while target reserve (`19656 USD-eq`) is reconstructed locally.
   - Click **Preview receipt** to inspect the sanitized Privacy Receipt (`SHA-256` payload digest, `11` locally retained fields).
5. **Test Policy Guard (`raw-profile-export`) & Offline Mode:**
   - Select `Policy Guard · Blocked` and click **Run computation** → blocked at `0 B` egress.
   - Click **Simulate offline** in the top bar → Scenario A (`local-eligibility`) succeeds at `0 B`, while remote operations defer cleanly.
