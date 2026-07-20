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
bun run dev          # vite dev server on :5173
bun run dev:api      # hono on :3000 (run in another terminal)
```

Vite proxies `/api` to `http://localhost:3000`.

## Build & run

```bash
bun run build        # builds the SPA into frontend/dist
bun run start        # runs the Hono server (serves /api and the SPA)
```

## Database

```bash
bun run db:generate  # generate migrations from schema changes
bun run db:migrate   # apply migrations
bun run db:studio    # drizzle studio
```

The SQLite file is stored at `$DATA_DIR/scheduler.sqlite` (default `./data/`). In production, mount `DATA_DIR` to a persistent volume.

## Old version

The previous Svelte + Supabase implementation lives under `old/` for reference and is not part of the build.