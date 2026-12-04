# Privacy Engineering Specification — DataShadow Web

## 1. Distinction of Privacy Mechanisms

DataShadow Web distinguishes four concepts carefully across UI copy and documentation:

- **Data Minimization:** Reducing transmitted attributes to the minimal set and coarsest granularity required for the task (e.g., exact date of birth -> age band `25-34`, street address -> macro-region `North America`).
- **Pseudonymization:** Replacing direct identifiers with an opaque token or username (`users.username`). Pseudonymized records remain linkable if combined with auxiliary attributes and are **not** described as anonymous.
- **Encryption:** Protecting transport (`HTTPS/TLS`) and passwords (`scrypt`). Encryption does not protect against a compromised browser runtime or malicious browser extension.
- **Anonymity:** Formal inability to re-identify an individual within a population. DataShadow reduces exposure via minimization, but does **not** guarantee formal k-anonymity or zero leakage.

## 2. Sensitivity Levels (`P0`–`P4`)

| Level | Meaning | Examples | Server Transmission |
| --- | --- | --- | --- |
| `P0` | Public information | `referenceCategory` | Permitted |
| `P1` | Low-sensitivity / derived | `broadRegion`, `ageBand`, `interests` | Permitted only with consent & policy |
| `P2` | Personal identifying information | `fullName`, `email`, `phone`, `city` | Prohibited on compute APIs |
| `P3` | Highly sensitive / unknown default | `dateOfBirth`, `exactAddress`, `monthlyIncome`, `customNote` | Prohibited raw; derived only where approved |
| `P4` | Restricted secrets & credentials | `syntheticNationalId`, passwords, tokens | Strictly prohibited |

## 3. Residual Inference & Linkage Risks

1. **Quasi-identifier combination:** Combining `ageBand` + `broadRegion` + multiple specific `interests` narrows candidate sets in sparse cohorts. Mitigation: coarse 10–15 year age bands, macro-regions spanning countries/continents, and capping interest tags to 4 items.
2. **Browser memory retention:** Clearing JavaScript references clears UI state immediately, but exact physical RAM deallocation depends on the JavaScript engine's garbage collector.
3. **Authenticated activity correlation:** Users who opt in to `allowSanitizedActivityLogging` associate sanitized byte counts and timestamps with their pseudonymous `user_id` (off by default).
