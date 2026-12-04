# Deployment Guide — DataShadow Web

## 1. Local Development (Windows, macOS, Linux)

Prerequisites: Node.js 22+ LTS and npm 10+.

```bash
cp .env.example .env
npm install
npm run build
npm run db:migrate
npm run db:seed
```

Start API and frontend in two terminals:

```bash
npm run dev:api
npm run dev:web
```

Default URLs:
- Frontend: `http://127.0.0.1:5173`
- API & OpenAPI UI: `http://127.0.0.1:3001/api/v1/docs`

## 2. Production Container Deployment (Docker Compose + PostgreSQL 16 + Caddy HTTPS)

Set strong credentials in `.env` (`POSTGRES_PASSWORD` and a 32+ byte random `SESSION_SECRET`) before running:

```bash
docker compose up --build -d
```

- PostgreSQL 16 runs on an internal bridge network (`internal`) with no exposed host port.
- Caddy terminates TLS (`localhost` local certs or domain ACME in cloud deployments), applies HSTS/CSP/anti-framing headers, serves static assets, and reverse-proxies `/api/*` to `api:3001`.
- API startup runs `migrate.js`, `seed.js`, and `server.js` as a non-root `node` user.
