# DataShadow_Voiceover_Script.md — SNH'26 SpectoV Demo Narration

**Voice:** Female English (`Microsoft Zira Desktop`, local offline synthesis)
**Total Duration:** `5:44` (`343.96s`) · **Loudness Target:** `-16 LUFS` integrated, `< -1.0 dBTP`

---

## Scene 01 — Opening Title (`00:00 – 00:16`)
Meet DataShadow Web, a browser-first privacy architecture built for the SpectoV Web Development challenge, project SNH-WD-03. Our goal is simple: process sensitive information where it belongs, and share only what a computation actually needs.

## Scene 02 — Problem and Real-World Context (`00:16 – 00:45`)
Consider a website that only needs to check whether someone meets an age requirement. A centralized design might transmit the person's complete profile, including their name, birth date, email address, and other personal details. Yet the calculation only needs a small part of that information. Unnecessary collection increases data exposure and dependence on server availability. DataShadow challenges this architectural assumption by asking whether the server needs that information at all.

## Scene 03 — Introducing the Solution (`00:45 – 01:05`)
DataShadow reverses the default approach. Sensitive information is classified directly in the browser. A deterministic policy engine decides whether each supported operation should execute locally, remotely, or through a combination of both. If server processing is required, only an approved, purpose-specific representation is transmitted.

## Scene 04 — Technical Architecture (`01:05 – 01:43`)
The frontend uses React, TypeScript, and Vite. Sensitive fields are classified into five levels, from public information to restricted credentials. The computation registry defines approved operations, while the policy engine evaluates sensitivity, connectivity, and sharing permissions. Web Workers perform supported local calculations. Remote requests pass through strict allowlist transformations before reaching the Fastify backend. Zod validates the request independently, and PostgreSQL-compatible storage provides approved reference information. The browser then combines the server response with local context to reconstruct the result.

## Scene 05 — Website Walkthrough (`01:43 – 02:07`)
The application provides a guided workspace for understanding and controlling personal-data processing. Its Privacy Lab makes classification, execution decisions, network requests, and reconstructed results visible. Additional sections explain privacy policies, architecture, offline behavior, and security verification. The core demonstration works without requiring users to create an account.

## Scene 06 — Local Computation Demonstration (`02:07 – 02:36`)
Our first demonstration is local eligibility checking. The browser receives a synthetic personal profile and identifies its sensitive fields. Because the calculation can be completed entirely on the device, the policy engine selects local execution. The Web Worker calculates the result without sending the personal profile to the server. The network inspection confirms that this operation produces zero bytes of computation API payload. The result remains available without unnecessary server processing.

## Scene 07 — Minimized Remote Computation (`02:36 – 03:07`)
Some operations require information that exists on a server. In this recommendation example, the browser converts relevant profile details into broader categories, such as an age band, a region, and selected interests. Direct identifiers are excluded from the approved request. The backend validates the minimized 187-byte payload and retrieves matching public resources. The browser then personalizes the response using information retained locally, preserving functionality without sending the complete profile.

## Scene 08 — Hybrid Computation and Reconstruction (`03:07 – 03:35`)
The third demonstration shows hybrid computation. Private numerical inputs such as synthetic monthly income and savings remain inside the browser, while the backend supplies public regional reference coefficients. The browser combines both components locally to reconstruct the target reserve estimate. The server does not need the user's private income or savings values for this supported operation. This separation demonstrates how a personalized result can be produced without centralizing all inputs.

## Scene 09 — Offline Functionality and Blocked Transmission (`03:35 – 04:00`)
DataShadow also addresses restricted connectivity. After the application has loaded, supported local computations continue when the network becomes unavailable. Remote-dependent operations clearly report their deferred state instead of fabricating successful results. The privacy policy also blocks disallowed raw profile exports at zero bytes. Connectivity problems do not silently weaken the application's privacy requirements.

## Scene 10 — Security and Verification (`04:00 – 04:30`)
The security architecture uses independent backend validation, explicit outbound schemas, restricted Service Worker caching, and server-side access controls where applicable. Privacy tests inspect whether prohibited synthetic fields appear in computation requests. Security verification records distinguish implemented controls from unverified or planned protections. DataShadow reduces unnecessary exposure, while transparently documenting its limitations rather than claiming perfect security or guaranteed anonymity.

## Scene 11 — Measurable Impact (`04:30 – 05:04`)
In the documented synthetic demonstration, the hypothetical full-profile request contains 491 bytes. Local computation requires zero bytes of computation payload. The minimized remote request contains 187 bytes, while the hybrid request contains 158 bytes. These represent UTF-8 payload reductions of 100 percent, 61.9 percent, and 67.8 percent respectively. These measurements quantify reduced request-body size, not formal anonymity or total network traffic.

## Scene 12 — Scalability and Real-World Applications (`05:04 – 05:28`)
The modular TypeScript architecture separates privacy classification, policy evaluation, and computation logic into reusable workspace packages. This creates a foundation for future integration into web forms, educational platforms, financial tools, and Software as a Service applications. The same approach could evolve into a privacy-focused developer SDK and configurable policy platform.

## Scene 13 — Professional Closing (`05:28 – 05:44`)
DataShadow changes the question from how to protect all collected data, to why that data needs to be collected in the first place. Our project demonstrates a practical alternative: process locally, share minimally, and make privacy decisions visible. Thank you.
