# CONTENT_STYLE_GUIDE.md — DataShadow Web Copy & Technical Writing Standards

Aligned with the Microsoft Writing Style Guide (plain language, active voice, concise, task-first) and Unslop copy principles.

## Core Rules

1. **Active voice, plain English:** Write "The browser classifies each field locally" rather than "Fields are automatically analyzed by our next-gen engine."
2. **No hype or unverified claims:** Never use "military-grade", "unbreakable", "100% private", "AI-powered", "supercharge", "seamless", or "revolutionary."
3. **Accurate privacy terminology:**
   - **Data minimization:** Sending only the fields required for the operation (e.g., an age band instead of a birth date).
   - **Pseudonymization:** Replacing a direct identifier with an opaque token; still carry re-identification risk and must not be called "anonymous."
   - **Encryption:** Protecting data in transit (HTTPS/TLS) or at rest with cryptographic keys; does not protect against a compromised browser runtime.
   - **Anonymity:** Formal inability to re-identify a subject; DataShadow does **not** claim formal k-anonymity or zero leakage.
4. **Punctuation & casing:**
   - Sentence case for headings, navigation links, buttons, table headers, and badges.
   - No exclamation marks anywhere in UI copy.
   - No trailing periods on headings, labels, buttons, or single-line captions. Multi-sentence descriptions keep periods.
5. **Numbers & units:** Always include explicit units (`0 B`, `64 B`, `14.2 ms`, `88.4% reduction`) and use `tabular-nums`.
6. **Transparent limitations:** Every page that displays metrics or security assurances must clearly distinguish measured observations from hypothetical baselines and state scope boundaries (e.g., the Network Inspector records instrumented DataShadow API calls, not OS-level traffic).
