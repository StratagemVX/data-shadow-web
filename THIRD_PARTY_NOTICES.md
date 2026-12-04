# Third-Party Notices & Attribution

DataShadow Web is licensed under the [MIT License](LICENSE). This project incorporates or adapts concepts from the following open-source packages and design references. Full runtime and development package versions are recorded in `package-lock.json` and `docs/security/sbom.cdx.json` (CycloneDX 1.5).

## Runtime & Development Software

| Component | Role | License |
| --- | --- | --- |
| `fastify`, `@fastify/helmet`, `@fastify/cors`, `@fastify/cookie`, `@fastify/rate-limit`, `@fastify/swagger`, `@fastify/swagger-ui` | Backend HTTP API, security headers, rate limiting, OpenAPI 3.1 | MIT |
| `zod` | Strict runtime schema validation (`.strict()`) | MIT |
| `pg` | PostgreSQL client | MIT |
| `@electric-sql/pglite` | Embedded WASM PostgreSQL for local/CI SQL execution | Apache-2.0 |
| `react`, `react-dom`, `react-router-dom` | Frontend UI and client-side routing | MIT |
| `lucide-react` | Iconography (`16px`/`18px`, `1.5` stroke) | ISC |
| `typescript`, `vite`, `@vitejs/plugin-react` | Type checking and bundling | Apache-2.0 / MIT |
| `vitest` | Unit, integration, privacy, and security test runner | MIT |
| `@playwright/test` | End-to-end, offline, and responsive browser verification | Apache-2.0 |
| `@axe-core/playwright` | Automated WCAG 2.2 AA accessibility verification | MPL-2.0 |

## Design & Content References

- **unslop** (`https://github.com/heydamir/unslop`, pinned commit `620163eedb3529d9cd23a3994ed8d287d06f760d`) by Damir Sokolovsky (`@heydamir`), licensed under **CC BY 4.0** — Design discipline, 4px spacing grid, neutral surface ramps, `tabular-nums`, and elimination of decorative UI clutter.
- **Microsoft Fluent 2 & Microsoft Writing Style Guide** — Accessibility contrast pairs, focus indicators, and plain-English active-voice technical copy.
- **IBM Carbon Design System & Cloudflare Zero Trust** — Dense technical table hierarchy and trust-boundary visualization framing.
- **GOV.UK Design System & Vercel Web Interface Guidelines** — Explicit form labels, clear error notices, and restrained developer-facing controls.
