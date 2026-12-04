# Offline Architecture — DataShadow Web

## 1. Cache Isolation Policy

The Service Worker (`apps/web/public/sw.js`) maintains two versioned caches:
- `datashadow-static-v1`: Static application shell (`/`, `/index.html`, `/manifest.webmanifest`, `/assets/*`).
- `datashadow-public-ref-v1`: Explicit public `GET` governance/reference endpoints (`/api/v1/operations`, `/api/v1/policies`, `/api/v1/reference-catalog`).

**Explicit exclusions (never cached):**
- All non-`GET` requests (`POST`, `PATCH`, `DELETE`).
- `/api/v1/compute/*`
- `/api/v1/auth/*`
- `/api/v1/account/*`

## 2. Connectivity Detection & Recovery

- Connectivity combines browser events (`online` / `offline`), real fetch failure handling, and an explicit evaluator simulation toggle (`Simulate offline`).
- When offline:
  - `LOCAL_ONLY` and `LOCAL_PREFERRED` operations continue running in the browser Web Worker.
  - `HYBRID` operations may use cached public reference coefficients (`datashadow_public_ref_cache_v1`) only if `allowOfflinePublicCache` and `allowCachedReferenceOffline` are enabled and within `maxCachedReferenceAgeMinutes`; the UI displays the exact cache timestamp.
  - `REMOTE_REQUIRED` operations transition to `DEFERRED_OFFLINE` without persisting raw personal inputs in any offline queue.
- When connectivity returns, `revalidationRequired` triggers a warning banner requiring policy and consent confirmation before deferred remote requests run.

## 3. First-Load Limitation

Offline execution requires at least one initial online load so the browser downloads the application bundle and registers `sw.js`.
