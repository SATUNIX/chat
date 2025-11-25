# Testing & CI

## Local testing (Docker-required database)
1. Ensure Docker is running.
2. Start the test database container:
   ```bash
   docker compose up -d db
   ```
3. Run backend tests:
   ```bash
   cd server
   npm install
   npx prisma generate
   npx prisma migrate deploy
   JWT_SECRET=test-secret \
   OPENAI_API_KEY=dummy \
   OPENAI_API_BASE=http://localhost:9999/v1 \
   OPENAI_MODEL=gpt-test \
   DATABASE_URL=postgresql://app:app@localhost:5432/hfchat?schema=public \
   npm test
   ```
   - Tests use Vitest + Supertest.
   - Calls to the model API are mocked; no external network access is required.

4. Build frontend (sanity check):
   ```bash
   cd client
   npm install
   VITE_API_BASE=http://localhost:4000 npm run build
   ```

## GitHub Actions CI
- Workflow: `.github/workflows/ci.yml`
- Triggers: `push` and `pull_request`.
- Steps:
  - Start Postgres service container.
  - Install server deps, generate Prisma client, run migrations, execute backend tests.
  - Install client deps and run a production build.
- Required env (provided in workflow): `DATABASE_URL`, `JWT_SECRET`, `OPENAI_API_KEY`, `OPENAI_API_BASE`, `OPENAI_MODEL`.

## Notes
- The test suite resets the database between tests (deletes users/conversations/messages).
- Tests assume Postgres is reachable at `localhost:5432` with user/password `app/app` unless overridden via `DATABASE_URL`.
- Use a dedicated database instance/container for tests to avoid wiping local dev data.
- Keep Docker running; the project relies on containers for database and deployment parity.
