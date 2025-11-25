# Installation (Docker-first)

Docker is required for all supported install and runtime flows. Ensure Docker Desktop / Engine and Docker Compose are available and running before proceeding.

## Prerequisites
- Docker + Docker Compose (mandatory)
- Node 18+ and npm (only needed if you want to run dev servers outside containers; Docker remains required for the database)

## Clone and configure
1. Clone the repository.
2. Copy environment samples:
   - Backend: `cp server/.env.example server/.env` and set `OPENAI_API_KEY`, `JWT_SECRET`, and any custom `OPENAI_API_BASE/OPENAI_MODEL`.
   - Frontend: `cp client/.env.example client/.env` (adjust `VITE_API_BASE` if the API host differs).

## Run everything with Docker
```bash
OPENAI_API_KEY=your-key \
OPENAI_API_BASE=https://api.openai.com/v1 \
JWT_SECRET=super-secret \
docker compose up --build
```
- Services: `db` (Postgres), `server` (API on port 4000), `client` (web UI on port 3000).
- Logs are persisted to the `server-logs` volume (`logs/app.log`).
- An admin account is auto-created from `ADMIN_USERNAME` / `ADMIN_PASSWORD`.

## Local dev workflow (still uses Docker for Postgres)
1. Start the database container only:
   ```bash
   docker compose up -d db
   ```
2. Backend:
   ```bash
   cd server
   npm install
   npx prisma generate
   npx prisma migrate dev
   npm run dev
   ```
3. Frontend:
   ```bash
   cd client
   npm install
   npm run dev
   ```
4. Open `http://localhost:5173` and log in / register.

## Environment quick reference
- Backend: `DATABASE_URL`, `JWT_SECRET`, `OPENAI_API_BASE`, `OPENAI_API_KEY`, `OPENAI_MODEL`, `LOG_LEVEL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`.
- Frontend: `VITE_API_BASE` (compile-time).

## Health check
- API: `GET /health` returns `{ status: "ok" }`.
