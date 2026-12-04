# DESIGN_PHILOSOPHY.md — Privacy Made Visible

**Core Principle:** *Privacy made visible.* Every visual element in DataShadow Web exists to show where personal data resides, where computation runs, what crosses the network boundary, and why.

## Visual & Behavioral Pillars

1. **Calm, Auditable Surfaces:** Deep slate navigation (`#101820`) anchors the workspace while neutral paper/slate panels (`#F7F8FA` / `#FFFFFF`) keep focus on live byte counters, sensitivity tiers (`P0`–`P4`), and trust boundaries.
2. **Evidence Over Decoration:** No gradients, ambient glows, glassmorphism, or decorative illustrations. Live state comes from real Web Worker executions, Zod-validated Fastify responses, and UTF-8 byte measurements.
3. **Signature Elements:**
   - **6-Stage Privacy Execution Pipeline** (`Input -> Classification -> Decision -> Minimization -> Execution -> Reconstruction`) in `/lab`.
   - **Trust Boundary Visualizer** (`Trust boundary — User device (browser)` vs. `Network Boundary (TB-2)` vs. `Trust boundary — API server & PostgreSQL`).
   - **Live Payload Comparison & Privacy Receipt** comparing the `491 B` full-profile baseline against actual outbound bytes.
4. **Voluntary, Unpressured Consent:** Consent toggles and policy presets use neutral, equal-weight controls without dark patterns.
