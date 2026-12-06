# DataShadow_Complete_Professional_Narration.md (Version A — Complete 5–6 Minute Script)

**Participant:** Sharanagouda B · **Project ID:** `SNH-WD-03` · **Track:** Web Development (SpectoV SNH'26)

> **Scene 01 (`scene_01`):** Preserves Sharanagouda B's original enhanced recording (`user_intro_enhanced.wav`, `22.9s`).

## Scene 02 — Problem Statement
Consider a web application that only needs to check whether a user meets an age requirement. A conventional centralized design often transmits the person's complete profile—including name, date of birth, email address, and phone number—to a backend server. Even though the calculation needs only a small fraction of that information, unnecessary collection increases server storage liability, breach impact, and dependence on network availability. DataShadow challenges this default assumption by asking whether the server needs that data at all.

## Scene 03 — Proposed Solution
DataShadow reverses the default architecture. Sensitive fields are classified directly inside the browser before any network request is constructed. A deterministic Privacy Policy Engine evaluates sensitivity, user consent, and connectivity to decide whether each operation executes locally, remotely, or as a hybrid. When server computation is required, only an approved, purpose-specific representation leaves the user's device.

## Scene 04 — Technical Architecture
The frontend is built with React, TypeScript, and Vite. Incoming fields are classified into five deterministic tiers from P0 public information to P4 restricted credentials, with unknown fields defaulting restrictively to P3. A browser Web Worker runs supported local calculations off the main thread. When a remote call is permitted, allowlist transformations strip direct identifiers before sending JSON to the Fastify backend, where Zod .strict() schemas validate every property and PostgreSQL-compatible storage (locally verified via PGlite) serves public reference data. The browser then combines the response with local context to reconstruct the final result.

## Scene 05 — Website Walkthrough
The live web application provides an interactive workspace for inspecting every privacy boundary. From the Overview console, evaluators can inspect the P0–P4 classification rules, adjust rules in the Policy Playground, and run all scenarios in the Privacy Lab without creating an account.

## Scene 06 — Local Computation
In Scenario A, the browser holds a 13-field synthetic profile in memory and evaluates age and residency eligibility. Because the policy engine routes this operation to local Web Worker execution, the calculation completes on-device and the Network Inspector confirms zero bytes of outbound computation API traffic.

## Scene 07 — Remote Computation
In Scenario B, resource recommendations require catalog entries stored on the server. Using data minimization, the browser strips name, email, phone, and exact date of birth, sending only age band, broad region, and topic interests—a 187-byte payload. The server returns matching public guides, and the browser personalizes the output locally.

## Scene 08 — Hybrid Computation
In Scenario C, hybrid computation keeps private monthly income and savings inside the browser while sending a 158-byte request for public regional benchmark coefficients. Browser-side reconstruction combines both locally to calculate the target reserve estimate without exposing private financial inputs to the server.

## Scene 09 — Offline Mode and Blocked Transmission
Under restricted connectivity, supported local operations continue running inside the browser while remote-dependent operations defer safely instead of fabricating results. Disallowed operations such as raw profile export are blocked by policy at zero bytes.

## Scene 10 — Security and Privacy
DataShadow applies zero-trust validation: Fastify and Zod .strict() reject unminimized payloads, optional accounts use scrypt password hashing, HttpOnly cookies, and CSRF tokens, and Service Worker caching excludes compute and auth routes. The Security Assurance page distinguishes verified controls from planned external audits without claiming perfect security.

## Scene 11 — Measurable Results
Measured against a hypothetical 491-byte full-profile baseline in UTF-8, local computation transmits 0 bytes (100% reduction), minimized remote recommendations transmit 187 bytes (61.9% reduction), and hybrid estimation transmits 158 bytes (67.8% reduction). These metrics quantify reduced request-body size rather than formal anonymity.

## Scene 12 — Scalability and Future Applications
Because the privacy classifier, policy engine, and computation engine are separated into modular TypeScript workspace packages, the architecture provides a practical foundation for future developer SDKs and SaaS integrations across education, finance, healthcare intake, and enterprise forms.

## Scene 13 — Conclusion
DataShadow shifts the question from how to protect all collected data to why that data needs to be collected in the first place. Process locally, share minimally, and make privacy decisions visible. Thank you.
