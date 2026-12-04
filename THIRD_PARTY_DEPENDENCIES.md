# Third-Party Dependencies & Attribution

Runtime and development dependencies are pinned via `package-lock.json`. Full CycloneDX 1.5 inventory is generated at `docs/security/sbom.cdx.json`.

## Core Runtime Dependencies

| Package | Role | License |
| --- | --- | --- |
| `fastify` + `@fastify/helmet`, `cors`, `cookie`, `rate-limit`, `swagger`, `swagger-ui` | Backend HTTP API, security headers, OpenAPI | MIT |
| `zod` | Strict runtime schema validation (`.strict()`) | MIT |
| `pg` | PostgreSQL network driver | MIT |
| `@electric-sql/pglite` | Embedded WASM PostgreSQL engine for zero-daemon local/CI SQL execution | Apache-2.0 |
| `react`, `react-dom`, `react-router-dom` | Frontend UI and routing | MIT |
| `lucide-react` | Single consistent UI icon set | ISC |

## Development, Testing & Design References

| Resource | Role | License / Attribution |
| --- | --- | --- |
| `typescript`, `vite`, `@vitejs/plugin-react` | Strict compilation & frontend bundling | Apache-2.0 / MIT |
| `vitest` | Unit, integration, privacy, and security test runner | MIT |
| `@playwright/test`, `@axe-core/playwright` | E2E, offline network blocking, responsive, and WCAG 2.2 AA verification | Apache-2.0 / MPL-2.0 |
| `heydamir/unslop` (commit `620163eedb3529d9cd23a3994ed8d287d06f760d`) | UI design methodology and anti-slop redline principles | CC BY 4.0 (`Damir Sokolovsky`) |
