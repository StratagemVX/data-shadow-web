# Known Limitations — DataShadow Web

1. **Client-side threat model:** If the user's browser runtime is compromised by malicious extensions or an XSS vulnerability, client-side JavaScript memory and in-browser classifiers cannot prevent an attacker on the same origin from reading in-memory synthetic inputs.
2. **Garbage collection vs. cryptographic zeroization:** JavaScript engines manage string/object memory automatically; clicking "Clear session memory" drops all application references immediately, but physical RAM deallocation timing is governed by V8/JS GC.
3. **Residual quasi-identifier linkage risk:** Sending minimized `P1` combinations (`ageBand` + `broadRegion` + up to 4 `interests`) substantially reduces payload exposure compared to raw profiles, but does not mathematically guarantee formal k-anonymity or differential privacy.
4. **First-load offline prerequisite:** The browser must load the application online at least once for the Service Worker (`sw.js`) and static bundle to populate offline caches.
5. **External security audit:** All security checks currently verified are internal automated tests (`Vitest`, `Playwright`, `axe-core`, `npm audit`, `security-scan.mjs`); an independent external penetration test is planned prior to commercial SaaS launch.
6. **Instrumented network inspector scope:** The built-in Network & Privacy Inspector logs DataShadow application computation pipelines and API requests, not arbitrary browser or OS network traffic; evaluators can verify full network behavior in Browser DevTools.
