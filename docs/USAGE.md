# Usage Guide

## Starting the stack (Docker)
```bash
OPENAI_API_KEY=your-key \
OPENAI_API_BASE=https://api.openai.com/v1 \
JWT_SECRET=super-secret \
docker compose up --build
```
- Web UI: http://localhost:3000
- API: http://localhost:4000
- Database: Postgres container (`db` service)

## Authentication & roles
- Register or sign in from the login screen.
- Default admin account comes from `ADMIN_USERNAME` / `ADMIN_PASSWORD`.
- Roles:
  - `USER`: manage only their own conversations.
  - `ADMIN`: can also view recent logs and user list via the Admin Panel.

## Conversations
- Sidebar shows conversation list; click to switch.
- Top bar allows renaming, archiving/unarchiving, deleting, and updating the model id.
- Compose a message; assistant replies are streamed via the API (mocked in tests).
- Archived chats cannot receive new messages until unarchived.

## Admin Panel
- Accessible at `/admin` (link in sidebar for admins).
- Views recent logs (tail of `logs/app.log`) and user list.
- Refresh button re-fetches logs and users.

## Error handling
- Friendly UI banners for API errors (auth issues, upstream model failures).
- Server logs (pino) capture request metadata with sensitive fields redacted.
- Centralized error handler avoids exposing stack traces to end users.

## Configuration changes
- Update environment variables and rebuild/restart the Docker stack.
- Model/endpoint overrides can be stored per conversation via the model input in the header.

## Stopping & cleaning
- Stop containers: `docker compose down`
- Remove volumes (including Postgres data & logs): `docker compose down -v`
