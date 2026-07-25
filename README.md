# Scheduler

METU NCC course scheduling and exam tracking PWA.

## Stack

- **Frontend**: Vite + React 19 + TypeScript + Tailwind v4 + React Router + @tanstack/react-query + @dnd-kit
- **Backend**: Hono on Bun + better-auth + Drizzle + Bun's native SQLite
- **Monorepo**: Bun workspaces (`frontend/`, `backend/`, `shared/`)
- **Deploy**: single Docker image, Bun serves the API and the built SPA from one origin; SQLite file lives on a mounted volume

## Local dev

```bash
bun install
bun run dev
```

Run only the frontend (`dev:web`) or the API (`dev:api`) if you prefer.

### Environment variables

Copy `backend/.env.example` to `backend/.env` and adjust. Key vars:

| Variable | Default | Description |
|---|---|---|
| `DATA_DIR` | `./data` | SQLite parent directory |
| `PORT` | `3000` | API server port |
| `SERVE_SPA` | `false` | Serve SPA from backend; set `true` in Docker |
| `BETTER_AUTH_SECRET` | – | Token signing secret (generate a real one for prod) |

## Build & run

```bash
bun run build        # builds the SPA into frontend/dist
bun run start        # runs the Hono server (serves /api and the SPA)
```

## Type checking

```bash
bun run typecheck
```

## Database

```bash
bun run db:generate  # generate migrations from schema changes
bun run db:migrate   # apply migrations
bun run db:studio    # drizzle studio
```

The SQLite file is stored at `$DATA_DIR/scheduler.sqlite` (default `./data/`). In production, mount `DATA_DIR` to a persistent volume.

## Auth

better-auth handles authentication. OAuth providers (GitHub, Google) are optional — leave their env vars blank to skip them. Auth config lives in `backend/src/auth.ts`.

## Packages

| Workspace | Purpose |
|---|---|
| `shared/` (`@scheduler/shared`) | Schema, validation, and types shared by frontend and backend |
| `backend/` (`@scheduler/backend`) | Hono API server, auth, database migrations |
| `frontend/` (`@scheduler/frontend`) | Vite SPA, React UI |
