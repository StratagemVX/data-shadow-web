# API Reference — DataShadow Web (`v1`)

Base path: `/api/v1`
OpenAPI 3.1 JSON: `GET /api/v1/openapi.json`
Interactive Swagger UI: `GET /api/v1/docs`

All `POST` and `PATCH` endpoints reject unexpected properties using Zod `.strict()` schemas and enforce request body limits (`16 KB` on compute routes, `8 KB` on auth routes).

---

## System & Governance Endpoints

- `GET /api/v1/health` — Returns `{ status: "ok", service: "datashadow-api", version: "1.0.0", timestamp }`.
- `GET /api/v1/ready` — Verifies PostgreSQL connectivity (`SELECT 1`). Returns `503` if database is unavailable.
- `GET /api/v1/operations` — Lists all registered operations from `operation_definitions`.
- `GET /api/v1/policies` — Lists versioned privacy policies from `privacy_policies`.
- `GET /api/v1/reference-catalog` — Public non-sensitive regional benchmark coefficients (`Cache-Control: public, max-age=300`) safe for offline Service Worker caching.
- `GET /api/v1/activity` — Returns sanitized `execution_metadata` (byte counts, mode, latency) with zero raw user inputs.

## Purpose-Limited Compute Endpoints

### `POST /api/v1/compute/recommendations`

**Allowed request fields (all other keys rejected with HTTP 400):**

```json
{
  "operationId": "resource-recommendations",
  "policyVersion": "1.0.0",
  "ageBand": "25-34",
  "broadRegion": "North America",
  "interests": ["privacy-tools", "developer-security"],
  "consentGranted": true
}
```

### `POST /api/v1/compute/reference-values`

**Allowed request fields (private financial inputs must never be sent):**

```json
{
  "operationId": "hybrid-estimate",
  "policyVersion": "1.0.0",
  "referenceCategory": "emergency-reserve-baseline",
  "broadRegion": "North America",
  "consentGranted": true
}
```

## Optional Account Endpoints

- `POST /api/v1/auth/register` — Registers pseudonymous `{ username, password }` and issues `HttpOnly` session cookie + `csrfToken`.
- `POST /api/v1/auth/login` — Verifies `scrypt` password hash and issues session cookie + `csrfToken`.
- `POST /api/v1/auth/logout` — Revokes active session in PostgreSQL and clears cookie.
- `GET /api/v1/auth/me` — Returns current session user and `csrfToken`.
- `GET /api/v1/account/settings` — Returns authenticated user's `consent_preferences`.
- `PATCH /api/v1/account/settings` — Updates authenticated user's consent flags (requires `X-CSRF-Token`).
- `DELETE /api/v1/account/data` — Deletes user account, sessions, consent settings, and metadata (`ON DELETE CASCADE`).
