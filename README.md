# HF Chat Clone

Full-stack chat UI inspired by Hugging Face Chat. Features username/password auth with RBAC, per-user conversations, OpenAI-compatible completions, logging/observability, and Dockerized deployment. **Docker is required** for database, testing, and production-style runs.

## Stack
- Backend: Node + Express + Prisma + PostgreSQL, JWT auth, pino logging.
- Frontend: React (Vite, TS), IBM-inspired styling with JetBrains Mono.
- Infra: Dockerfiles for client/server, docker-compose for db/app stack.

## Quickstart (local dev, Docker-backed)
1) Prereqs: Docker + Docker Compose (mandatory), Node 18+, npm.
2) Start Postgres container: `docker compose up -d db`
3) Backend:
   ```bash
   cd server
   cp .env.example .env  # set OPENAI_API_KEY, JWT_SECRET, etc.
   npm install
   npx prisma generate
   npx prisma migrate dev
   npm run dev
   ```
   - Health check: `GET /health`
   - Default admin user is seeded from `ADMIN_USERNAME`/`ADMIN_PASSWORD`.
4) Frontend:
   ```bash
   cd client
   cp .env.example .env   # VITE_API_BASE defaults to http://localhost:4000
   npm install
   npm run dev
   ```
   Open http://localhost:5173 and register/login.

## Docker
```bash
OPENAI_API_KEY=your-key \
OPENAI_API_BASE=https://api.openai.com/v1 \
JWT_SECRET=super-secret \
docker compose up --build
```
- Services: `client` (nginx static, port 3000), `server` (port 4000), `db` (Postgres).
- Logs persisted at `server-logs` volume (`logs/app.log`) and viewable via admin panel.

## Testing
- Backend: `docker compose up -d db` then in `server/`: `npm install && npx prisma generate && npx prisma migrate deploy && npm test`
- Frontend build check: in `client/`: `npm install && npm run build` (set `VITE_API_BASE` as needed).
- GitHub Actions CI runs the same steps with a Postgres service container.

## Configuration
Key backend env vars (see `server/.env.example`):
- `DATABASE_URL` PostgreSQL connection string.
- `JWT_SECRET` token signing secret.
- `OPENAI_API_BASE` OpenAI-compatible endpoint base (expects `/v1/chat/completions`).
- `OPENAI_API_KEY`, `OPENAI_MODEL` model id to call.
- `LOG_LEVEL` pino log level.
- `ADMIN_USERNAME` / `ADMIN_PASSWORD` default admin seed.

Frontend:
- `VITE_API_BASE` base URL for API (compile-time, set during `npm run build` or docker build arg).

## Features
- Auth & RBAC: JWT-based session, bcrypt password hashing, admin-only routes (`/api/admin/*`).
- Conversations: list, rename, archive/unarchive, delete; persisted messages with timestamps and model used.
- Chat: messages sent to configurable OpenAI-compatible backend; friendly UI errors on failures.
- Logging/observability: request logging via pino-http, upstream API failures logged with redaction, Prisma warnings/errors surfaced; admin can fetch recent logs.
- Error handling: centralized HTTP error mapper avoids leaking stack traces.

## Project layout
- `server/`: Express app, Prisma schema/migrations, logger, auth + conversation + admin routes.
- `client/`: Vite React UI, auth screens, chat layout, admin panel.
- `docker-compose.yml`: db + api + web stack.

## Creating an admin user
- On boot, server ensures an admin exists using `ADMIN_USERNAME`/`ADMIN_PASSWORD`.
- You can also insert via Prisma/SQL or update a user role to `ADMIN`.

## Notes
- Model API failures surface as friendly UI banners; detailed info is logged server-side.
- Health check at `/health` returns `{ status: "ok" }`.
- Color palette avoids gradients/glass; fonts use JetBrains Mono + IBM Plex Sans (loaded from Google Fonts).
- See `docs/INSTALL.md`, `docs/USAGE.md`, and `docs/TESTING.md` for detailed guidance.
