# DataShadow_Easy_Voice_Recording_Script.md (Version B — Primary Recording Script)

**Participant:** Sharanagouda B · **Project ID:** `SNH-WD-03` · **Track:** Web Development (SpectoV SNH'26)
**Speaking Pace:** Comfortable `110–125` words per minute
**Pause Markers (do not speak aloud):** `[/]` = short breath pause (`~0.4s`) · `[//]` = longer pause (`~0.8s`) · **Bold** = words to emphasize

> **Scene 01 (`scene_01`)** is already recorded in your original voice (`DataShadow_Video_Project/audio/user_intro_enhanced.wav`). Start recording from **Scene 02** below.

---

## SCENE 02

**SCENE NUMBER:** 02
**SCENE TITLE:** Problem Statement — Why Websites Collect Too Much Data
**ESTIMATED RECORDING DURATION:** `30–35 seconds` (`~62 words`)
**AUDIO FILE NAME:** `scene_02.mp4` (or `.wav` / `.m4a`)
**WHAT APPEARS ON THE SCREEN:** Comparison diagram showing a traditional centralized flow (all 13 fields sent to a server) vs. DataShadow's browser-first flow.

**VOICE RECORDING SCRIPT:**
> Think about a website that only needs to check your **age**. [/]
>
> Many websites send your **entire profile** to a server. [/]
> That includes your name, birth date, email, and phone number. [//]
>
> **Why** send all of that, when the check only needs **one** small fact? [/]
>
> Collecting extra data increases **risk** if a server is ever breached. [/]
> DataShadow asks a simple question. [/]
> Does the server **really** need this data at all?

**IMPORTANT WORDS TO EMPHASIZE:** age, entire profile, Why, one, risk, really
**PRONUNCIATION GUIDE:** DataShadow (`Day-tah Sha-dow`)
**NATURAL PAUSE LOCATIONS:** After "age", after "phone number", after "breached"
**TRANSITION TO THE NEXT SCENE:** Moves directly into how DataShadow reverses this default.

---

## SCENE 03

**SCENE NUMBER:** 03
**SCENE TITLE:** Proposed Solution — Browser-First Privacy
**ESTIMATED RECORDING DURATION:** `22–26 seconds` (`~48 words`)
**AUDIO FILE NAME:** `scene_03.mp4` (or `.wav` / `.m4a`)
**WHAT APPEARS ON THE SCREEN:** 5-stage pipeline graphic (`1. Classify → 2. Decide → 3. Minimize → 4. Compute → 5. Reconstruct`).

**VOICE RECORDING SCRIPT:**
> DataShadow reverses the **usual** way websites work. [//]
>
> First, your browser checks which fields are **sensitive**. [/]
> Next, our **Privacy Policy Engine** decides where the work should happen. [/]
> That means **local** in your browser, **remote** on the server, or **both**. [//]
>
> If the server is needed, we only send the **minimum** data required.

**IMPORTANT WORDS TO EMPHASIZE:** usual, sensitive, Privacy Policy Engine, local, remote, both, minimum
**PRONUNCIATION GUIDE:** DataShadow (`Day-tah Sha-dow`)
**NATURAL PAUSE LOCATIONS:** After "work", after "both"
**TRANSITION TO THE NEXT SCENE:** Introduces the technical components inside the browser and server.

---

## SCENE 04

**SCENE NUMBER:** 04
**SCENE TITLE:** Technical Architecture — Inside the Browser and Server
**ESTIMATED RECORDING DURATION:** `40–45 seconds` (`~85 words`)
**AUDIO FILE NAME:** `scene_04.mp4` (or `.wav` / `.m4a`)
**WHAT APPEARS ON THE SCREEN:** Four-boundary architecture diagram (`TB-1` Browser, `TB-2` Network, `TB-3` Fastify API, `TB-4/5` PostgreSQL/PGlite).

**VOICE RECORDING SCRIPT:**
> Let us look at how the system is **built**. [//]
>
> The frontend uses **React**, **TypeScript**, and **Vite**. [/]
> Inside the browser, every field gets a sensitivity level from **P zero** to **P four**. [/]
> Unknown fields default to **P three**, so nothing leaks by mistake. [//]
>
> A **Web Worker** runs local math in the background without freezing the page. [/]
> When a server call is needed, **Fastify** and **Zod** check every field strictly. [/]
> Our **Postgres Q L** database stores only public data and policies, never raw profiles. [//]
>
> Finally, your browser combines the answer with your local data.

**IMPORTANT WORDS TO EMPHASIZE:** built, React, TypeScript, Vite, P zero, P four, P three, Web Worker, Fastify, Zod, Postgres Q L
**PRONUNCIATION GUIDE:** TypeScript (`Type-Script`), PostgreSQL (`Post-gres-Q-L`), Zod (`Zod`), P0–P4 (`P-zero` to `P-four`)
**NATURAL PAUSE LOCATIONS:** After "built", after "mistake", after "profiles"
**TRANSITION TO THE NEXT SCENE:** Moves from the architecture diagram to the live running website.

---

## SCENE 05

**SCENE NUMBER:** 05
**SCENE TITLE:** Website Walkthrough — Exploring DataShadow Web
**ESTIMATED RECORDING DURATION:** `25–30 seconds` (`~52 words`)
**AUDIO FILE NAME:** `scene_05.mp4` (or `.wav` / `.m4a`)
**WHAT APPEARS ON THE SCREEN:** Live screen recording navigating `/`, `/classifications`, `/policies`, and `/lab`.

**VOICE RECORDING SCRIPT:**
> Now, let us look at the **live website**. [//]
>
> The homepage explains the trust boundary right away. [/]
> You can inspect **classification rules**, adjust **privacy policies**, and open the **Privacy Lab**. [//]
>
> In the Privacy Lab, you can see what stays on your device and what crosses the network. [/]
> And you can test **everything** without creating an account.

**IMPORTANT WORDS TO EMPHASIZE:** live website, classification rules, privacy policies, Privacy Lab, everything
**PRONUNCIATION GUIDE:** UI (`U-I`)
**NATURAL PAUSE LOCATIONS:** After "live website", after "Privacy Lab"
**TRANSITION TO THE NEXT SCENE:** Leads into the first live test: Local Computation.

---

## SCENE 06

**SCENE NUMBER:** 06
**SCENE TITLE:** Local Computation — Zero Bytes Sent
**ESTIMATED RECORDING DURATION:** `28–33 seconds` (`~62 words`)
**AUDIO FILE NAME:** `scene_06.mp4` (or `.wav` / `.m4a`)
**WHAT APPEARS ON THE SCREEN:** Live `/lab` running Scenario A (`local-eligibility`) and opening the `Network Inspector` tab showing `0 B`.

**VOICE RECORDING SCRIPT:**
> Here is our **first** live test: checking age eligibility. [//]
>
> We load a **synthetic** sample profile in the browser. [/]
> Because this check only needs the birth date, the policy engine chooses **local** execution. [//]
>
> The **Web Worker** runs the calculation right on your device. [/]
> Look at the **Network Inspector**. [/]
> **Zero bytes** of computation data were sent to the server.

**IMPORTANT WORDS TO EMPHASIZE:** first, synthetic, local, Web Worker, Network Inspector, Zero bytes
**PRONUNCIATION GUIDE:** Synthetic (`sin-thet-ik`), API (`A-P-I`)
**NATURAL PAUSE LOCATIONS:** After "eligibility", after "execution", after "Network Inspector"
**TRANSITION TO THE NEXT SCENE:** Contrasts local-only checks with operations that need server data.

---

## SCENE 07

**SCENE NUMBER:** 07
**SCENE TITLE:** Remote Computation — Data Minimization in Action
**ESTIMATED RECORDING DURATION:** `30–35 seconds` (`~64 words`)
**AUDIO FILE NAME:** `scene_07.mp4` (or `.wav` / `.m4a`)
**WHAT APPEARS ON THE SCREEN:** Live `/lab` running Scenario B (`resource-recommendations`) and opening `Payload Comparison` (`187 B` vs `491 B`).

**VOICE RECORDING SCRIPT:**
> Sometimes, an operation **needs** public resources from the server. [/]
> This is where **data minimization** helps. [/]
> Instead of sending all the information, we send **only** what is needed. [//]
>
> Here, the browser removes name, email, phone, and exact birth date. [/]
> It sends only an **age group**, **broad region**, and **interests**—just **187 bytes**. [//]
>
> The server returns matching guides, and the browser personalizes them **locally**.

**IMPORTANT WORDS TO EMPHASIZE:** needs, data minimization, only, age group, broad region, interests, 187 bytes, locally
**PRONUNCIATION GUIDE:** 187 (`one hundred eighty-seven`), JSON (`Jay-son`)
**NATURAL PAUSE LOCATIONS:** After "helps", after "needed", after "187 bytes"
**TRANSITION TO THE NEXT SCENE:** Moves to the third mode: Hybrid Computation.

---

## SCENE 08

**SCENE NUMBER:** 08
**SCENE TITLE:** Hybrid Computation and Browser Reconstruction
**ESTIMATED RECORDING DURATION:** `28–33 seconds` (`~60 words`)
**AUDIO FILE NAME:** `scene_08.mp4` (or `.wav` / `.m4a`)
**WHAT APPEARS ON THE SCREEN:** Live `/lab` running Scenario C (`hybrid-estimate`) and opening the `Trust Boundary` tab (`158 B`).

**VOICE RECORDING SCRIPT:**
> Our third test is **hybrid computation**. [/]
> Part of the calculation stays in the browser, and part uses public server values. [//]
>
> Here, **private** income and savings stay on your device. [/]
> The server only receives a **158-byte** request for public regional numbers. [//]
>
> Then, **browser-side reconstruction** combines both parts locally to compute your savings target. [/]
> The server **never** sees your income.

**IMPORTANT WORDS TO EMPHASIZE:** hybrid computation, private, 158-byte, browser-side reconstruction, never
**PRONUNCIATION GUIDE:** 158 (`one hundred fifty-eight`)
**NATURAL PAUSE LOCATIONS:** After "values", after "numbers", after "target"
**TRANSITION TO THE NEXT SCENE:** Shows what happens when the internet connection drops.

---

## SCENE 09

**SCENE NUMBER:** 09
**SCENE TITLE:** Offline Mode and Blocked Transmission
**ESTIMATED RECORDING DURATION:** `26–30 seconds` (`~55 words`)
**AUDIO FILE NAME:** `scene_09.mp4` (or `.wav` / `.m4a`)
**WHAT APPEARS ON THE SCREEN:** Live `/lab` in offline mode (`local-eligibility` succeeds, `resource-recommendations` defers) and blocked `raw-profile-export` (`0 B`).

**VOICE RECORDING SCRIPT:**
> What happens if your **internet** goes down? [//]
>
> Because local checks run in the browser, they **keep working** offline. [/]
> Remote operations pause **safely** instead of faking a result. [//]
>
> Also, if an operation tries to export **raw** personal data, the policy engine **blocks** it at zero bytes. [/]
> Your privacy rules still hold, even offline.

**IMPORTANT WORDS TO EMPHASIZE:** internet, keep working, safely, raw, blocks, zero bytes
**PRONUNCIATION GUIDE:** Service Worker (`Ser-vice Wor-ker`)
**NATURAL PAUSE LOCATIONS:** After "down?", after "result"
**TRANSITION TO THE NEXT SCENE:** Moves from offline behavior to security verification.

---

## SCENE 10

**SCENE NUMBER:** 10
**SCENE TITLE:** Security and Honest Verification
**ESTIMATED RECORDING DURATION:** `30–35 seconds` (`~62 words`)
**AUDIO FILE NAME:** `scene_10.mp4` (or `.wav` / `.m4a`)
**WHAT APPEARS ON THE SCREEN:** Live `/security` Security Assurance page scrolling through the controls table.

**VOICE RECORDING SCRIPT:**
> DataShadow follows a **zero-trust** design. [/]
> We do not trust a request just because it comes from our own frontend. [//]
>
> The backend checks every request with **Zod**, hashes optional passwords with **scrypt**, and blocks private caching. [/]
> Automated tests verify that raw personal fields never leave in compute requests. [//]
>
> On our Security page, we clearly separate **verified** controls from **planned** audits, without claiming perfect security.

**IMPORTANT WORDS TO EMPHASIZE:** zero-trust, Zod, scrypt, verified, planned
**PRONUNCIATION GUIDE:** scrypt (`ess-kript`), HttpOnly (`H-T-T-P Only`), CSRF (`C-S-R-F`)
**NATURAL PAUSE LOCATIONS:** After "frontend", after "requests"
**TRANSITION TO THE NEXT SCENE:** Summarizes the measured payload reductions.

---

## SCENE 11

**SCENE NUMBER:** 11
**SCENE TITLE:** Measurable Results — Payload Comparison
**ESTIMATED RECORDING DURATION:** `28–33 seconds` (`~60 words`)
**AUDIO FILE NAME:** `scene_11.mp4` (or `.wav` / `.m4a`)
**WHAT APPEARS ON THE SCREEN:** Horizontal bar chart (`491 B` baseline vs. `187 B`, `158 B`, and `0 B`).

**VOICE RECORDING SCRIPT:**
> Let us look at the **measured results**. [//]
>
> A full 13-field profile is **491 bytes** in **U-T-F eight**. [/]
> Local computation sends **0 bytes**—a **100 percent** reduction. [/]
> Remote recommendations send **187 bytes**—a **61.9 percent** reduction. [/]
> Hybrid estimation sends **158 bytes**—a **67.8 percent** reduction. [//]
>
> Note that smaller payloads reduce exposure, though they do not claim complete formal anonymity.

**IMPORTANT WORDS TO EMPHASIZE:** measured results, 491 bytes, U-T-F eight, 0 bytes, 100 percent, 187 bytes, 61.9 percent, 158 bytes, 67.8 percent
**PRONUNCIATION GUIDE:** UTF-8 (`U-T-F Eight`), 61.9% (`sixty-one point nine percent`), 67.8% (`sixty-seven point eight percent`)
**NATURAL PAUSE LOCATIONS:** After "results", after "reduction"
**TRANSITION TO THE NEXT SCENE:** Explains where this architecture can scale next.

---

## SCENE 12

**SCENE NUMBER:** 12
**SCENE TITLE:** Scalability and Future Applications
**ESTIMATED RECORDING DURATION:** `22–26 seconds` (`~46 words`)
**AUDIO FILE NAME:** `scene_12.mp4` (or `.wav` / `.m4a`)
**WHAT APPEARS ON THE SCREEN:** 4 `@datashadow/*` TypeScript packages and 4 future domains (Education, Finance, Healthcare, Enterprise SaaS).

**VOICE RECORDING SCRIPT:**
> Because our privacy, policy, and computation engines are built as **reusable** TypeScript packages, teams can integrate them into **other** web apps. [//]
>
> In the future, this architecture can support **education** portals, **finance** tools, **healthcare** forms, and **SaaS** platforms through a developer **S-D-K**.

**IMPORTANT WORDS TO EMPHASIZE:** reusable, other, education, finance, healthcare, SaaS, S-D-K
**PRONUNCIATION GUIDE:** SaaS (`Sass`), SDK (`S-D-K`)
**NATURAL PAUSE LOCATIONS:** After "web apps"
**TRANSITION TO THE NEXT SCENE:** Moves to the closing statement.

---

## SCENE 13

**SCENE NUMBER:** 13
**SCENE TITLE:** Conclusion
**ESTIMATED RECORDING DURATION:** `16–20 seconds` (`~34 words`)
**AUDIO FILE NAME:** `scene_13.mp4` (or `.wav` / `.m4a`)
**WHAT APPEARS ON THE SCREEN:** Dark navy DataShadow Web closing card (`Privacy made visible`, GitHub URL, Live Demo URL).

**VOICE RECORDING SCRIPT:**
> DataShadow shifts the question from how to protect collected data, [/] to **why** we collect it in the first place. [//]
>
> **Process locally. Share minimally. Make privacy visible.** [//]
>
> Thank you.

**IMPORTANT WORDS TO EMPHASIZE:** why, Process locally, Share minimally, Make privacy visible
**PRONUNCIATION GUIDE:** DataShadow (`Day-tah Sha-dow`)
**NATURAL PAUSE LOCATIONS:** After "collected data", after "first place", after "visible"
**TRANSITION TO THE NEXT SCENE:** End of presentation.

---

## Final Voice Recording Instructions

1. **Where to save each recording:** Save all files inside `DataShadow_Video_Project/user_recordings/`.
2. **Exact filenames to use:** `scene_02.mp4` (or `.wav` / `.m4a` / `.mp3`) through `scene_13.mp4`. *(Scene 01 already uses `DataShadow_Video_Project/audio/user_intro_enhanced.wav`.)*
3. **Record one scene at a time:** Keep your microphone `15–20 cm` away in a quiet room without fan/echo noise.
4. **Pauses:** Pause `~0.4s` at `[/]` and `~0.8s` at `[//]`. Wait `1` full second before speaking and `1` full second after finishing each scene.
5. **Mistakes:** If you stumble on a word, stop, pause `2` seconds, and re-read that sentence cleanly from the start of the sentence (I will trim the mistake cleanly during editing).
6. **Consistent quality:** Use the same room, microphone, and distance across all 12 scenes.
