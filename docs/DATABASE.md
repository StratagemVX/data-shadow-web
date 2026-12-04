# Database Design & Data Dictionary — DataShadow Web

## 1. Entity-Relationship Diagram

```mermaid
erDiagram
  users ||--o{ sessions : has
  users ||--o| consent_preferences : owns
  users ||--o{ execution_metadata : records
  users ||--o{ audit_events : triggers

  users {
    text id PK
    text username UK
    text password_hash
    timestamptz created_at
  }
  sessions {
    text id PK
    text user_id FK
    text token_hash UK
    text csrf_token
    timestamptz expires_at
    timestamptz revoked_at
    timestamptz created_at
  }
  consent_preferences {
    text user_id PK_FK
    boolean allow_minimized_remote_recommendations
    boolean allow_hybrid_reference_lookup
    boolean allow_sanitized_activity_logging
    boolean allow_offline_public_cache
    text consent_version
    timestamptz updated_at
  }
  privacy_policies {
    text id PK
    text version
    text name
    text description
    jsonb rules_json
    boolean is_default
    timestamptz created_at
  }
  operation_definitions {
    text id PK
    text name
    text operation_class
    text policy_version
    jsonb definition_json
    timestamptz updated_at
  }
  public_resources {
    text id PK
    text title
    text category
    text broad_region
    jsonb age_bands
    text summary
    text resource_url
    timestamptz updated_at
  }
  reference_coefficients {
    text category PK
    text broad_region PK
    double baseline_multiplier
    double regional_index
    double recommended_ratio
    text unit_label
    text formula_note
    text source_version
    timestamptz updated_at
  }
  execution_metadata {
    text id PK
    text user_id FK
    text operation_id
    text execution_mode
    text policy_version
    integer request_bytes_utf8
    integer response_bytes_utf8
    double duration_ms
    timestamptz created_at
  }
  audit_events {
    text id PK
    text user_id FK
    text event_type
    text outcome
    text detail
    timestamptz created_at
  }
```

**Design Invariant:** There is intentionally **no** `raw_personal_profiles` table, and `execution_metadata` / `audit_events` never store request bodies or raw inputs.

## 2. Data Dictionary

| Table | Field | Purpose | Sensitivity | Retention | Access Restriction |
| --- | --- | --- | --- | --- | --- |
| `users` | `id` | Surrogate UUID primary key | P1 | Until account deletion | Server-only; session-scoped |
| `users` | `username` | Pseudonymous login handle | P2 | Until account deletion | Owner session only |
| `users` | `password_hash` | Salted `scrypt` password verifier | P4 | Until account deletion | Never returned by any API |
| `users` | `created_at` | Account creation timestamp | P1 | Until account deletion | Owner session only |
| `sessions` | `id`, `user_id` | Session identifier & owner FK | P2 | 12h TTL / cascade delete | Server-only |
| `sessions` | `token_hash` | HMAC-SHA-256 of session cookie | P4 | 12h TTL / revoked on logout | Never returned by API |
| `sessions` | `csrf_token` | Session-bound anti-CSRF token | P3 | 12h TTL | Returned only via `/auth/me`, `/login`, `/register` |
| `sessions` | `expires_at`, `revoked_at` | Session expiration & revocation | P1 | 12h TTL | Server-only |
| `privacy_policies` | `id`, `version`, `name`, `description`, `rules_json`, `is_default`, `created_at` | Versioned policy rules | P0 | Permanent configuration | Public read (`GET /policies`) |
| `operation_definitions` | `id`, `name`, `operation_class`, `policy_version`, `definition_json`, `updated_at` | Registered computation specs | P0 | Permanent configuration | Public read (`GET /operations`) |
| `public_resources` | `id`, `title`, `category`, `broad_region`, `age_bands`, `summary`, `resource_url`, `updated_at` | Public recommendation catalog | P0 | Catalog lifecycle | Public read via minimized query |
| `reference_coefficients` | `category`, `broad_region`, `baseline_multiplier`, `regional_index`, `recommended_ratio`, `unit_label`, `formula_note`, `source_version`, `updated_at` | Regional public constants | P0 | Catalog lifecycle | Public read (`GET /reference-catalog`, `POST /compute/reference-values`) |
| `consent_preferences` | `user_id`, `allow_*`, `consent_version`, `updated_at` | Explicit user consent flags | P1 | Until account deletion | Authenticated owner only (`WHERE user_id = $1`) |
| `execution_metadata` | `id`, `user_id`, `operation_id`, `execution_mode`, `policy_version`, `request_bytes_utf8`, `response_bytes_utf8`, `duration_ms`, `created_at` | Sanitized byte/latency metrics | P1 | Until account deletion / 30d target | Owner or anonymous demo scope |
| `audit_events` | `id`, `user_id`, `event_type`, `outcome`, `detail`, `created_at` | Sanitized security/validation events | P1 | Operational audit window | Server / DB admin only |
