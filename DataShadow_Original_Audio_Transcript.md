# DataShadow Web — Original Audio Transcript & Editing Decisions

**Source File:** `Audio .mp4` (`media_1796478693923_be36fd65.mp4`, backed up to `DataShadow_Video_Project/audio/original_backup.wav`)  
**Original Duration:** 06:20.14 (`380.139` seconds) | **Sample Rate:** 48,000 Hz Stereo  
**Participant:** Sharanagouda B | **Project ID:** SNH-WD-03 | **Track:** Web Development (SpectoV SNH'26)

> Note: Minor ASR phonetic misspellings (e.g., "type script and write" → "TypeScript, and Vite", "ZORD" → "Zod", "script" → "scrypt", "SAS flood forms" → "SaaS platforms") are annotated cleanly in the spoken text while preserving the exact recorded audio.

| # | Start | End | Spoken Sentence | Related Website Section | Technical Importance | Decision | Reason |
|---:|---:|---:|---|---|---|---|---|
| 0 | 0.00 | 7.90 | Hello everyone, I am Sharanagouda B and today I am presenting my project DataShadow Web, | Opening / Homepage (`/`) | High | **Keep** | Authentic personal & project introduction |
| 1 | 7.90 | 12.98 | Zero-Trust Personal Data Architecture, developed under the Web Development track. | Opening / Homepage (`/`) | High | **Shorten** | Cut cleanly at `12.98s` before "and today's" |
| 2 | 13.82 | 20.58 | ...and today's digital world websites collect large amounts of personal information even when they only | Homepage (`/`) | Medium | **Remove** | High-level summary immediately restated in concrete detail in #7–11 |
| 3 | 20.58 | 27.08 | need a small piece of data. Our project focuses on improving user privacy by processing | Homepage (`/`) | Medium | **Remove** | Redundant with #13–17 (Proposed Solution) |
| 4 | 27.08 | 33.38 | sensitive information directly in the browser and sharing only the minimum data required | Homepage (`/`) | Medium | **Remove** | Redundant with #13–17 |
| 5 | 33.38 | 34.60 | with the server. | Homepage (`/`) | Low | **Remove** | End of removed intro summary |
| 6 | 35.08 | 38.90 | Let's understand the problem and how DataShadow solves it. | Homepage (`/`) | Low | **Remove** | Pure transitional sentence |
| 7 | 41.76 | 46.38 | Now think about a website that only needs to check your age. | Homepage (`/`) | High | **Keep** | Concrete real-world problem framing |
| 8 | 46.86 | 52.30 | Many websites send your entire profile to a server that includes your name, birth | Homepage (`/`) | High | **Keep** | Illustrates over-collection problem |
| 9 | 52.30 | 54.60 | date, email and phone number. | Homepage (`/`) | High | **Keep** | Completes #8 |
| 10 | 54.60 | 59.56 | Why send all of that when the check only needs one small fact? | Homepage (`/`) | High | **Keep** | Core problem question |
| 11 | 60.44 | 64.92 | Collecting extra data increases risk if a server is ever breached. | Homepage (`/`) | High | **Keep** | Explains breach blast radius |
| 12 | 65.82 | 71.48 | DataShadow asks a simple question: does the server really need this data at all? | Homepage (`/`) | High | **Keep** | Core architectural thesis |
| 13 | 73.92 | 79.28 | Proposed solution is DataShadow reverses the usual way websites work. | Architecture (`/architecture`) | High | **Keep** | Introduces browser-first reversal |
| 14 | 79.92 | 82.68 | First your browser checks which fields are sensitive. | Classifications (`/classifications`) | High | **Keep** | Step 1: Client-side classification |
| 15 | 82.68 | 87.68 | Next our privacy policy engine decides where the work should happen. | Policies (`/policies`) | High | **Keep** | Step 2: Policy engine routing |
| 16 | 88.40 | 92.84 | That means local in your browser, remote on server, or both. | Architecture (`/architecture`) | High | **Keep** | Three execution modes |
| 17 | 93.22 | 96.84 | If the server is needed we only send the minimum data required. | Architecture (`/architecture`) | High | **Keep** | Data minimization principle |
| 18 | 99.24 | 101.52 | Let us look at how the system is built. | Architecture (`/architecture`) | Low | **Remove** | Pure transitional sentence |
| 19 | 101.84 | 104.74 | The frontend uses React, TypeScript, and Vite. | Architecture (`/architecture`) | High | **Keep** | Tech stack (Web Dev criterion) |
| 20 | 106.26 | 111.38 | Inside the browser every field gets a sensitivity level from P0 to P4. | Classifications (`/classifications`) | High | **Keep** | P0–P4 classification model |
| 21 | 112.06 | 115.08 | Unknown fields default to P3. | Classifications (`/classifications`) | High | **Keep** | Restrictive default-deny rule |
| 22 | 115.86 | 117.08 | So nothing leaks by mistake. | Classifications (`/classifications`) | High | **Keep** | Security rationale for P3 default |
| 23 | 117.60 | 121.94 | A Web Worker runs local math in background without freezing the page. | Architecture (`/architecture`) | High | **Keep** | Non-blocking local execution |
| 24 | 122.96 | 130.10 | When a server is needed, Fastify and Zod check every field strictly. | Architecture (`/architecture`) | High | **Keep** | Backend strict validation |
| 25 | 132.38 | 138.80 | Our PostgreSQL database stores only public data and policies, never raw profiles. | Architecture (`/architecture`) | High | **Keep** | Database minimization guarantee |
| 26 | 139.40 | 142.80 | Finally your browser combines the answer with your local data. | Architecture (`/architecture`) | High | **Keep** | Browser-side reconstruction |
| 27 | 143.80 | 145.72 | Now let us look at the live website. | Homepage (`/`) | Low | **Remove** | Pure transitional sentence |
| 28 | 146.28 | 149.08 | The home page explains the trust boundary right away. | Homepage (`/`) | High | **Keep** | Website walkthrough start |
| 29 | 150.54 | 157.20 | You can inspect classification rules, adjust privacy policies and open the Privacy Lab. | Classifications / Policies | High | **Keep** | Core navigation & features |
| 30 | 158.16 | 163.14 | In Privacy Lab you can see what stays on your device and what crosses the network. | Privacy Lab (`/lab`) | High | **Keep** | Privacy Lab purpose |
| 31 | 163.72 | 167.10 | And you can test everything without creating an account. | Privacy Lab (`/lab`) | High | **Keep** | Zero-friction UX |
| 32 | 168.20 | 171.96 | Here is our first live test, checking age eligibility. | Privacy Lab (`/lab`) | High | **Keep** | Scenario A: Local computation |
| 33 | 172.72 | 175.18 | We load a synthetic sample profile in the browser. | Privacy Lab (`/lab`) | High | **Keep** | Synthetic profile setup |
| 34 | 175.78 | 182.36 | Because the check only needs birth date, the policy engine chooses local execution. | Privacy Lab (`/lab`) | High | **Keep** | Policy decision explanation |
| 35 | 182.94 | 187.50 | The Web Worker runs the calculation right on your device. | Privacy Lab (`/lab`) | High | **Keep** | Web Worker execution |
| 36 | 187.96 | 189.08 | Look at the network inspector. | Privacy Lab (`/lab`) | High | **Keep** | Directs viewer to Network Inspector |
| 37 | 189.86 | 192.82 | Zero bytes of computation data were sent to the server. | Privacy Lab (`/lab`) | High | **Keep** | Verified 0 B computation payload |
| 38 | 194.28 | 197.74 | Sometimes an operation needs public resources from the server. | Privacy Lab (`/lab`) | High | **Keep** | Scenario B intro |
| 39 | 198.46 | 200.84 | This is where data minimization helps. | Privacy Lab (`/lab`) | High | **Keep** | Minimization concept |
| 40 | 201.46 | 205.24 | Instead of sending all the information, we send only what is needed. | Privacy Lab (`/lab`) | Medium | **Remove** | Repeats #17 and immediately followed by #41 |
| 41 | 206.16 | 211.20 | Here the browser removes name, email, phone and exact birth date. | Privacy Lab (`/lab`) | High | **Keep** | Concrete stripped fields |
| 42 | 212.06 | 216.46 | It sends only an age group, broad region and interest. | Privacy Lab (`/lab`) | High | **Keep** | Approved P0/P1 outbound fields |
| 43 | 217.88 | 219.42 | Just 187 bytes. | Privacy Lab (`/lab`) | High | **Keep** | Verified payload size |
| 44 | 219.42 | 225.02 | The server returns matching guides and the browser personalizes them locally. | Privacy Lab (`/lab`) | High | **Keep** | Local personalization |
| 45 | 226.42 | 229.04 | Our third test is hybrid computation. | Privacy Lab (`/lab`) | High | **Keep** | Scenario C intro |
| 46 | 229.34 | 235.08 | Part of the calculation stays in the browser and part uses public server values. | Privacy Lab (`/lab`) | Medium | **Remove** | Immediately detailed in #47–49 |
| 47 | 235.52 | 239.16 | Here private income and savings stay on your device. | Privacy Lab (`/lab`) | High | **Keep** | Private inputs retained locally |
| 48 | 239.68 | 245.10 | The server only receives a 158-byte request for public regional numbers. | Privacy Lab (`/lab`) | High | **Keep** | Verified 158 B outbound request |
| 49 | 245.10 | 252.10 | Then browser-side reconstruction combines both parts locally to compute your savings target. | Privacy Lab (`/lab`) | High | **Keep** | Browser-side reconstruction |
| 50 | 253.22 | 255.14 | The server never sees your income. | Privacy Lab (`/lab`) | Medium | **Remove** | Repeats #47 |
| 51 | 256.12 | 258.28 | What happens if your internet goes down? | Offline (`/offline`) | High | **Keep** | Offline resilience intro |
| 52 | 258.86 | 262.70 | Because local checks run in the browser, they keep working offline. | Offline (`/offline`) | High | **Keep** | Offline local execution |
| 53 | 263.26 | 266.42 | Remote operations pause safely instead of faking a result. | Offline (`/offline`) | High | **Keep** | Honest deferred state |
| 54 | 267.00 | 274.22 | Also if an operation tries to export raw personal data, the policy engine blocks it at zero bytes. | Privacy Lab / Policies | High | **Keep** | Blocked policy guard (0 B) |
| 55 | 274.22 | 278.02 | Your privacy rules still hold even offline. | Offline (`/offline`) | Medium | **Remove** | Repeats #52–54 |
| 56 | 278.84 | 281.84 | DataShadow follows a zero-trust design. | Security (`/security`) | Medium | **Remove** | Repeats #1; #57 immediately explains it |
| 57 | 282.76 | 286.78 | We do not trust a request just because it comes from our own frontend. | Security (`/security`) | High | **Keep** | Core zero-trust principle |
| 58 | 287.26 | 295.14 | The backend checks every request with Zod, hashes optional passwords with scrypt, and blocks private caching. | Security (`/security`) | High | **Keep** | Concrete security controls |
| 59 | 296.28 | 301.78 | Automated tests verify that raw personal fields never leak in compute requests. | Security (`/security`) | High | **Keep** | Automated privacy test evidence |
| 60 | 301.78 | 310.50 | On our security page, we clearly separate verified controls from planned audits without claiming perfect security. | Security (`/security`) | High | **Keep** | Honest security posture |
| 61 | 311.26 | 313.78 | Let us look at measured results. | Privacy Lab / Docs | Low | **Remove** | Pure transitional sentence |
| 62 | 314.40 | 320.84 | A full 13-field profile is 491 bytes in UTF-8. | Privacy Lab (`/lab`) | High | **Keep** | Verified baseline metric |
| 63 | 321.44 | 324.76 | Local computation sends zero bytes, a 100% reduction. | Privacy Lab (`/lab`) | High | **Keep** | Verified local metric |
| 64 | 325.46 | 330.30 | Remote recommendation sends 187 bytes, a 61.9% reduction. | Privacy Lab (`/lab`) | High | **Keep** | Verified remote metric |
| 65 | 330.30 | 335.68 | Hybrid estimation sends 158 bytes, that is a 67.8% reduction. | Privacy Lab (`/lab`) | High | **Keep** | Verified hybrid metric |
| 66 | 336.26 | 342.40 | Note that smaller payloads reduce exposure, though they do not claim complete formal anonymity. | Security / Docs | High | **Keep** | Essential technical qualification |
| 67 | 343.86 | 353.42 | Because our privacy, policy and computation engines are built as reusable TypeScript packages, teams can integrate them into other web apps. | Docs (`/docs`) / Architecture | High | **Keep** | Modularity & scalability |
| 68 | 353.42 | 363.84 | In future, this architecture can support educational portals, finance tools, healthcare forms and SaaS platforms through a developer SDK. | Docs (`/docs`) | High | **Keep** | Real-world impact & future scope |
| 69 | 365.60 | 372.74 | DataShadow shifts the question from how to protect collected data to why we collect it in the first place. | Conclusion | High | **Keep** | Strong closing thesis |
| 70 | 373.48 | 378.06 | Process locally, share minimally, make privacy visible. Thank you. | Conclusion | High | **Keep** | Memorable closing tagline |
