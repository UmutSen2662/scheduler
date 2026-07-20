import { Hono } from "hono";
import { logger } from "hono/logger";
import { auth } from "./auth.js";
import { env } from "./env.js";
import { authMiddleware } from "./middleware.js";
import { scheduleRoutes } from "./routes/schedule.js";
import { prefsRoutes } from "./routes/prefs.js";
import { examsRoutes } from "./routes/exams.js";
import { adminRoutes } from "./routes/admin.js";

const app = new Hono();
app.use("*", logger());

// better-auth handlers (email/password, future OAuth)
app.all("/api/auth/*", (c) => auth.handler(c.req.raw));

app.get("/api/health", (c) => c.json({ ok: true, ts: Date.now() }));

// Authenticated API
const api = new Hono();
api.use("*", authMiddleware);
api.route("/schedule", scheduleRoutes);
api.route("/prefs", prefsRoutes);
api.route("/exams", examsRoutes);
api.route("/admin", adminRoutes);
app.route("/api", api);

// SPA fallback — only enabled in the Docker image / when SERVE_SPA=true.
// In local dev, Vite serves the SPA and proxies /api to this process.
if (env.SERVE_SPA) {
    const spaUrl = new URL("../../frontend/dist/", import.meta.url);
    app.get("*", async (c) => {
        const reqPath = c.req.path;
        if (reqPath.startsWith("/api/")) return c.notFound();

        const url = new URL("." + reqPath, spaUrl);
        // Path traversal guard: ensure resolved path stays under spaUrl.
        if (!url.pathname.startsWith(spaUrl.pathname)) {
            return c.notFound();
        }
        const file = Bun.file(url);
        if ((await file.exists()) && file.size > 0) return new Response(file);
        return new Response(Bun.file(new URL("index.html", spaUrl)), {
            headers: { "Content-Type": "text/html; charset=utf-8" },
        });
    });
}

export default {
    port: env.PORT,
    fetch: app.fetch,
};

console.log(`scheduler api listening on http://localhost:${env.PORT}`);
console.log(`  data dir: ${env.DATA_DIR}`);
console.log(`  serve spa: ${env.SERVE_SPA}`);