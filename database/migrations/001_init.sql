-- DataShadow Web — PostgreSQL Schema Migration 001
-- Design invariant: NO raw personal profile table exists on the server.
-- Only approved account metadata, versioned policies, public catalogs, and sanitized execution stats are stored.

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  csrf_token TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_token_hash ON sessions(token_hash);

CREATE TABLE IF NOT EXISTS privacy_policies (
  id TEXT PRIMARY KEY,
  version TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  rules_json JSONB NOT NULL,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS operation_definitions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  operation_class TEXT NOT NULL,
  policy_version TEXT NOT NULL,
  definition_json JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public_resources (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  broad_region TEXT NOT NULL,
  age_bands JSONB NOT NULL,
  summary TEXT NOT NULL,
  resource_url TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_public_resources_category ON public_resources(category);
CREATE INDEX IF NOT EXISTS idx_public_resources_region ON public_resources(broad_region);

CREATE TABLE IF NOT EXISTS reference_coefficients (
  category TEXT NOT NULL,
  broad_region TEXT NOT NULL,
  baseline_multiplier DOUBLE PRECISION NOT NULL,
  regional_index DOUBLE PRECISION NOT NULL,
  recommended_ratio DOUBLE PRECISION NOT NULL,
  unit_label TEXT NOT NULL,
  formula_note TEXT NOT NULL,
  source_version TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (category, broad_region)
);

CREATE TABLE IF NOT EXISTS consent_preferences (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  allow_minimized_remote_recommendations BOOLEAN NOT NULL DEFAULT TRUE,
  allow_hybrid_reference_lookup BOOLEAN NOT NULL DEFAULT TRUE,
  allow_sanitized_activity_logging BOOLEAN NOT NULL DEFAULT FALSE,
  allow_offline_public_cache BOOLEAN NOT NULL DEFAULT TRUE,
  consent_version TEXT NOT NULL DEFAULT '1.0.0',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS execution_metadata (
  id TEXT PRIMARY KEY,
  user_id TEXT NULL REFERENCES users(id) ON DELETE CASCADE,
  operation_id TEXT NOT NULL,
  execution_mode TEXT NOT NULL,
  policy_version TEXT NOT NULL,
  request_bytes_utf8 INTEGER NOT NULL CHECK (request_bytes_utf8 >= 0),
  response_bytes_utf8 INTEGER NOT NULL CHECK (response_bytes_utf8 >= 0),
  duration_ms DOUBLE PRECISION NOT NULL CHECK (duration_ms >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_execution_metadata_user_created ON execution_metadata(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS audit_events (
  id TEXT PRIMARY KEY,
  user_id TEXT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  outcome TEXT NOT NULL,
  detail TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_events_user_created ON audit_events(user_id, created_at DESC);
