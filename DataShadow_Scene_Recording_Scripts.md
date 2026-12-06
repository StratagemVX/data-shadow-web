# DataShadow_Scene_Recording_Scripts.md — Individual Recording Scripts (Scenes 02–13)

**Scene 01 (Already Recorded & Enhanced):** `DataShadow_Video_Project/audio/user_intro_enhanced.wav` (`22.9s`, `-15.5 LUFS`)

Record each scene below as a separate audio/video file (e.g. `scene_02.mp4` or `.wav`/`.m4a`) in a quiet room at your natural speaking pace. No need to rush — each video scene will automatically adjust to match your exact speaking duration.

---

## Scene 02 — Problem and Real-World Context (~25–30s)
**Visual on screen:** Traditional centralized flow vs. DataShadow browser-first flow.

> Consider a website that only needs to check whether someone meets an age requirement. A centralized design might send the person's complete profile, including their name, date of birth, email address, and phone number, to a server. Yet the calculation only needs a small part of that information. Unnecessary collection increases data exposure and depends on constant server connectivity. DataShadow asks a simpler question: does the server need that information at all?

---

## Scene 03 — Introducing the Solution (~20s)
**Visual on screen:** 5-stage pipeline (`Classify → Decide → Minimize → Compute → Reconstruct`).

> DataShadow reverses the default approach. Sensitive information is classified directly inside the browser. A deterministic policy engine decides whether each operation runs locally, remotely, or as a hybrid. When server processing is required, only an approved, purpose-specific representation leaves your device.

---

## Scene 04 — Technical Architecture (~35–40s)
**Visual on screen:** `TB-1` Browser Boundary, `TB-2` Network Boundary, `TB-3` Fastify API, `TB-4/5` PostgreSQL/PGlite.

> The frontend is built with React, TypeScript, and Vite. Sensitive fields are classified into five levels, from P0 public information to P4 restricted credentials, with unknown fields defaulting to P3. The policy engine evaluates sensitivity, consent, and connectivity. Web Workers run local calculations off the main thread. Remote requests pass through allowlist transformations before reaching the Fastify backend, where Zod validates every field strictly and PostgreSQL-compatible storage provides public reference data. The browser then combines the response with local context to reconstruct the final result.

---

## Scene 05 — Website Walkthrough (~20–25s)
**Visual on screen:** Live walkthrough of `/`, `/classifications`, `/policies`, and `/lab`.

> The application gives users a clear workspace to understand and control personal-data processing. The Privacy Lab makes classification, execution decisions, outbound network requests, and reconstructed results visible in real time. Other sections explain privacy policies, architecture boundaries, offline behavior, and security verification, and everything in the core demo works without creating an account.

---

## Scene 06 — Local Computation Demonstration (~25–30s)
**Visual on screen:** Scenario A (`local-eligibility`) running in `/lab` + `Network Inspector` tab showing `0 B`.

> Our first demonstration is local eligibility checking. The browser holds a synthetic personal profile in memory and classifies its sensitive fields. Because eligibility can be evaluated completely on-device, the policy engine selects local execution. The Web Worker calculates the result without sending the profile to the server, and the Network Inspector confirms zero bytes of computation API payload.

---

## Scene 07 — Minimized Remote Computation (~25–30s)
**Visual on screen:** Scenario B (`resource-recommendations`) running in `/lab` + `Payload Comparison` tab (`187 B` vs `491 B`).

> Some operations need catalog data stored on a server. In this recommendation scenario, the browser converts profile details into broader categories—like age band, broad region, and topic interests—while stripping direct identifiers. The server receives only a 187-byte minimized request, returns matching public resources, and the browser personalizes the recommendations locally.

---

## Scene 08 — Hybrid Computation and Reconstruction (~25–30s)
**Visual on screen:** Scenario C (`hybrid-estimate`) running in `/lab` + `Trust Boundary` tab (`158 B`).

> The third demonstration shows hybrid computation. Private financial inputs like synthetic monthly income and savings stay inside the browser, while the server supplies public regional benchmark coefficients using a 158-byte request. The browser then combines both locally to calculate the target reserve estimate, so the server never sees your private income or savings.

---

## Scene 09 — Offline Functionality and Blocked Transmission (~25s)
**Visual on screen:** Offline mode (`setOffline`) + Blocked `raw-profile-export` policy guard (`0 B`).

> DataShadow also handles restricted connectivity. Once loaded, local computations continue working even when the network is disconnected, while remote operations defer cleanly instead of faking results. At the same time, the privacy policy blocks disallowed raw profile exports at zero bytes, so connectivity changes never weaken privacy rules.

---

## Scene 10 — Security and Verification (~25–30s)
**Visual on screen:** `/security` Security Assurance page & controls table.

> On the security side, the backend enforces strict Zod schemas, scrypt password hashing, HttpOnly session cookies, and CSRF protection for optional accounts, while Service Worker caching excludes private compute and auth routes. Automated privacy tests verify that prohibited fields never appear in outbound payloads. Our Security Assurance page clearly separates verified controls from planned audits, without claiming perfect security.

---

## Scene 11 — Measurable Impact (~25–30s)
**Visual on screen:** Horizontal bar chart (`491 B` vs `187 B`, `158 B`, `0 B`).

> Against a hypothetical 491-byte full-profile baseline, local computation sends zero bytes—a 100 percent payload reduction. Minimized remote recommendations send 187 bytes, a 61.9 percent reduction, and hybrid estimation sends 158 bytes, a 67.8 percent reduction. These figures measure reduced request-body size, not formal anonymity.

---

## Scene 12 — Scalability and Real-World Applications (~20–25s)
**Visual on screen:** 4 `@datashadow/*` packages + Education, Finance, Healthcare, Enterprise SaaS roadmap.

> Because the privacy classifier, policy engine, and computation engine are separated into modular TypeScript packages, this architecture can extend into a reusable developer SDK for web forms, education platforms, financial tools, and enterprise SaaS applications.

---

## Scene 13 — Professional Closing (~15s)
**Visual on screen:** DataShadow Web closing card (`Privacy made visible`, GitHub repo, Live Demo URL).

> DataShadow shifts the question from how to protect all collected data, to why that data needs to be collected in the first place. Process locally, share minimally, and make privacy decisions visible. Thank you.
