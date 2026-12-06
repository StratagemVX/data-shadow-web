# DataShadow Web — Final Edited Narration Transcript

**Final Narration Duration:** `282.960 s` (`04:42.96`) | **Video Offset:** `+3.500 s` (Opening Title)  
**Total Video Duration:** `292.000 s` (`04:52.00`) | **Speaker:** Sharanagouda B (Original Voice, 1.00×)

| Video Start | Video End | Narration Start | Narration End | Spoken Narration |
|---:|---:|---:|---:|---|
| `00:03.50` | `00:10.78` | `00:00.00` | `00:07.28` | Hello everyone, I am Sharanagouda B and today I am presenting my project DataShadow Web, |
| `00:10.94` | `00:16.10` | `00:07.44` | `00:12.60` | Zero-Trust Personal Data Architecture, developed under the Web Development track. |
| `00:16.38` | `00:21.08` | `00:12.88` | `00:17.58` | Now think about a website that only needs to check your age. |
| `00:21.24` | `00:26.46` | `00:17.74` | `00:22.96` | Many websites send your entire profile to a server that includes your name, birth |
| `00:26.62` | `00:28.54` | `00:23.12` | `00:25.04` | date, email and phone number. |
| `00:28.70` | `00:33.74` | `00:25.20` | `00:30.24` | Why send all of that when the check only needs one small fact? |
| `00:33.90` | `00:38.46` | `00:30.40` | `00:34.96` | Collecting extra data increases risk if a server is ever breached. |
| `00:38.62` | `00:44.06` | `00:35.12` | `00:40.56` | DataShadow asks a simple question: does the server really need this data at all? |
| `00:44.34` | `00:49.78` | `00:40.84` | `00:46.28` | Proposed solution: DataShadow reverses the usual way websites work. |
| `00:49.94` | `00:52.78` | `00:46.44` | `00:49.28` | First your browser checks which fields are sensitive. |
| `00:52.94` | `00:58.02` | `00:49.44` | `00:54.52` | Next our privacy policy engine decides where the work should happen. |
| `00:58.18` | `01:02.26` | `00:54.68` | `00:58.76` | That means local in your browser, remote on server or both. |
| `01:02.42` | `01:06.12` | `00:58.92` | `01:02.62` | If the server is needed we only send the minimum data required. |
| `01:06.40` | `01:09.12` | `01:02.90` | `01:05.62` | The frontend uses React, TypeScript, and Vite. |
| `01:09.28` | `01:14.48` | `01:05.78` | `01:10.98` | Inside the browser every field gets a sensitivity level from P0 to P4. |
| `01:14.64` | `01:17.74` | `01:11.14` | `01:14.24` | Unknown fields default to P3. |
| `01:17.90` | `01:19.20` | `01:14.40` | `01:15.70` | So nothing leaks by mistake. |
| `01:19.36` | `01:23.78` | `01:15.86` | `01:20.28` | A Web Worker runs local math in background without freezing the page. |
| `01:23.94` | `01:30.60` | `01:20.44` | `01:27.10` | When a server is needed, Fastify and Zod check every field strictly. |
| `01:30.76` | `01:37.26` | `01:27.26` | `01:33.76` | Our PostgreSQL database stores only public data and policies, never raw profiles. |
| `01:37.42` | `01:40.90` | `01:33.92` | `01:37.40` | Finally your browser combines the answer with your local data. |
| `01:41.18` | `01:44.06` | `01:37.68` | `01:40.56` | The home page explains the trust boundary right away. |
| `01:44.22` | `01:50.72` | `01:40.72` | `01:47.22` | You can inspect classification rules, adjust privacy policies, and open the Privacy Lab. |
| `01:50.88` | `01:55.94` | `01:47.38` | `01:52.44` | In Privacy Lab you can see what stays on your device and what crosses the network. |
| `01:56.10` | `01:59.56` | `01:52.60` | `01:56.06` | And you can test everything without creating an account. |
| `01:59.84` | `02:03.30` | `01:56.34` | `01:59.80` | Here is our first live test, checking age eligibility. |
| `02:03.46` | `02:06.00` | `01:59.96` | `02:02.50` | We load a synthetic sample profile in the browser. |
| `02:06.16` | `02:12.52` | `02:02.66` | `02:09.02` | Because the check only needs birth date, the policy engine chooses local execution. |
| `02:12.68` | `02:17.32` | `02:09.18` | `02:13.82` | The Web Worker runs the calculation right on your device. |
| `02:17.48` | `02:18.68` | `02:13.98` | `02:15.18` | Look at the network inspector. |
| `02:18.84` | `02:21.88` | `02:15.34` | `02:18.38` | Zero bytes of computation data were sent to the server. |
| `02:22.16` | `02:25.70` | `02:18.66` | `02:22.20` | Sometimes an operation needs public resources from the server. |
| `02:25.86` | `02:28.32` | `02:22.36` | `02:24.82` | This is where data minimization helps. |
| `02:28.48` | `02:33.04` | `02:24.98` | `02:29.54` | Here the browser removes name, email, phone and exact birth date. |
| `02:33.20` | `02:37.68` | `02:29.70` | `02:34.18` | It sends only an age group, broad region and interest. |
| `02:37.84` | `02:39.46` | `02:34.34` | `02:35.96` | Just 187 bytes. |
| `02:39.62` | `02:45.30` | `02:36.12` | `02:41.80` | The server returns matching guides and the browser personalizes them locally. |
| `02:45.58` | `02:48.28` | `02:42.08` | `02:44.78` | Our third test is hybrid computation. |
| `02:48.44` | `02:52.16` | `02:44.94` | `02:48.66` | Here private income and savings stay on your device. |
| `02:52.32` | `02:57.82` | `02:48.82` | `02:54.32` | The server only receives a 158-byte request for public regional numbers. |
| `02:57.98` | `03:05.06` | `02:54.48` | `03:01.56` | Then browser-side reconstruction combines both parts locally to compute your savings target. |
| `03:05.34` | `03:07.58` | `03:01.84` | `03:04.08` | What happens if your internet goes down? |
| `03:07.74` | `03:11.34` | `03:04.24` | `03:07.84` | Because local checks run in the browser, they keep working offline. |
| `03:11.50` | `03:14.74` | `03:08.00` | `03:11.24` | Remote operations pause safely instead of faking a result. |
| `03:14.90` | `03:21.34` | `03:11.40` | `03:17.84` | Also if an operation tries to export raw personal data, the policy engine blocks it at zero bytes. |
| `03:21.62` | `03:25.72` | `03:18.12` | `03:22.22` | We do not trust a request just because it comes from our own frontend. |
| `03:25.88` | `03:33.84` | `03:22.38` | `03:30.34` | The backend checks every request with Zod, hashes optional passwords with scrypt, and blocks private caching. |
| `03:34.00` | `03:39.58` | `03:30.50` | `03:36.08` | Automated tests verify that raw personal fields never leak in compute requests. |
| `03:39.74` | `03:48.54` | `03:36.24` | `03:45.04` | On our security page, we clearly separate verified controls from planned audits without claiming perfect security. |
| `03:48.82` | `03:55.34` | `03:45.32` | `03:51.84` | A full 13-field profile is 491 bytes in UTF-8. |
| `03:55.50` | `03:58.90` | `03:52.00` | `03:55.40` | Local computation sends zero bytes, a 100% reduction. |
| `03:59.06` | `04:03.58` | `03:55.56` | `04:00.08` | Remote recommendation sends 187 bytes, a 61.9% reduction. |
| `04:03.74` | `04:08.80` | `04:00.24` | `04:05.30` | Hybrid estimation sends 158 bytes, that is a 67.8% reduction. |
| `04:08.96` | `04:14.84` | `04:05.46` | `04:11.34` | Note that smaller payloads reduce exposure, though they do not claim complete formal anonymity. |
| `04:15.12` | `04:24.32` | `04:11.62` | `04:20.82` | Because our privacy, policy, and computation engines are built as reusable TypeScript packages, teams can integrate them into other web apps. |
| `04:24.48` | `04:34.58` | `04:20.98` | `04:31.08` | In future, this architecture can support educational portals, finance tools, healthcare forms, and SaaS platforms through a developer SDK. |
| `04:34.86` | `04:42.08` | `04:31.36` | `04:38.58` | DataShadow shifts the question from how to protect collected data to why we collect it in the first place. |
| `04:42.24` | `04:46.46` | `04:38.74` | `04:42.96` | Process locally, share minimally, make privacy visible. Thank you. |
