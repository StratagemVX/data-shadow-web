# DataShadow_Three_Minute_Narration.md (Version C — Emergency ~3-Minute Short Script)

**Participant:** Sharanagouda B · **Project ID:** `SNH-WD-03` · **Track:** Web Development (SpectoV SNH'26)
**Use:** Only if the submission platform requires a shorter ~3-minute video (`~335` spoken words after Scene 01).

---

- **Scene 01 (Original Recording, ~23s):** Use `user_intro_enhanced.wav`.
- **Scene 02 — Problem (~18s):** Many websites send your entire personal profile to a server just to run a simple check, like verifying your age. DataShadow asks whether the server needs that data at all.
- **Scene 03 & 04 — Solution & Architecture (~30s):** Built with React, TypeScript, Fastify, Zod, and PostgreSQL, DataShadow classifies every field locally from P0 to P4, with unknown fields defaulting to P3. A deterministic policy engine runs eligible tasks in a browser Web Worker at zero bytes, or sends only approved P0 and P1 fields to the backend.
- **Scene 06 — Local Demo (~20s):** In our first test, age eligibility runs completely inside the Web Worker. The Network Inspector confirms zero bytes of computation API traffic.
- **Scene 07 — Remote Demo (~22s):** For resource recommendations, the browser strips name, email, phone, and exact birth date, sending only age band, broad region, and interests—just 187 bytes, a 61.9 percent reduction from the 491-byte baseline.
- **Scene 08 — Hybrid Demo (~22s):** For hybrid reserve estimation, private income and savings stay in the browser while a 158-byte request fetches public regional numbers. The browser reconstructs the final result locally.
- **Scene 09 & 10 — Offline & Security (~25s):** Local tasks keep working offline while remote tasks defer safely, and raw profile exports are blocked at zero bytes. Strict Zod validation, scrypt hashing, and automated privacy tests enforce these boundaries without claiming perfect security.
- **Scene 11, 12 & 13 — Impact & Closing (~20s):** Modular TypeScript packages make this design reusable as a future developer SDK. Process locally, share minimally, and make privacy decisions visible. Thank you.
