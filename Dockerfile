# syntax=docker/dockerfile:1.7

FROM oven/bun:1-slim AS builder
WORKDIR /app

# Copy workspace manifests first so bun install is cached independently of
# source changes.
COPY package.json bun.lock* ./
COPY frontend/package.json frontend/package.json
COPY backend/package.json backend/package.json
COPY shared/package.json shared/package.json

RUN bun install --frozen-lockfile || bun install

# Now copy the source. old/ is excluded by .dockerignore so it doesn't end up
# in the image.
COPY . .

# Build the SPA into frontend/dist, which the backend serves.
RUN bun --cwd frontend run build

# ------------------------------------------------------------

FROM oven/bun:1-slim AS runner
WORKDIR /app

ENV NODE_ENV=production \
    DATA_DIR=/data \
    SERVE_SPA=true \
    PORT=3000

# Bun runs the backend TS directly, and the backend imports @scheduler/shared
# via the workspace node_modules symlinks, so we need the whole app tree.
COPY --from=builder /app /app

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD bun -e "fetch('http://localhost:3000/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

VOLUME ["/data"]
EXPOSE 3000

CMD ["bun", "backend/src/index.ts"]