import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { db, schema } from "../db.js";
import type { AuthEnv } from "../middleware.js";

/**
 * Exams are shared read-mostly data. No auth required for GET — same as the
 * original Supabase setup where `exams` was public.
 */
const app = new Hono<AuthEnv>();

app.get("/", async (c) => {
    const rows = await db
        .select()
        .from(schema.exams)
        .orderBy(schema.exams.startTime);
    return c.json({ exams: rows });
});

app.get("/meta", async (c) => {
    const row = await db
        .select()
        .from(schema.examsMeta)
        .where(eq(schema.examsMeta.id, 1))
        .limit(1);

    if (row.length === 0) {
        return c.json({ lastUpdated: null });
    }
    return c.json({ lastUpdated: row[0].lastUpdated.getTime() });
});

export { app as examsRoutes };