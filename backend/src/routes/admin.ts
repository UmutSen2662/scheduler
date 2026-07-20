import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { db, schema } from "../db.js";
import { upsertExamsSchema } from "@scheduler/shared/validation";
import type { AuthEnv } from "../middleware.js";
import { requireAdmin } from "../middleware.js";

const app = new Hono<AuthEnv>();

app.use("*", requireAdmin());

app.post("/exams/upsert", zValidator("json", upsertExamsSchema), async (c) => {
    const { midterms, finals } = c.req.valid("json");

    if (midterms.length > 0) {
        await db.delete(schema.exams).where(eq(schema.exams.isFinal, false));
        await db.insert(schema.exams).values(
            midterms.map((e) => ({
                courseExam: e.courseExam,
                startTime: e.startTime,
                classrooms: e.classrooms,
                isFinal: false,
            })),
        );
    }

    if (finals.length > 0) {
        await db.delete(schema.exams).where(eq(schema.exams.isFinal, true));
        await db.insert(schema.exams).values(
            finals.map((e) => ({
                courseExam: e.courseExam,
                startTime: e.startTime,
                classrooms: e.classrooms,
                isFinal: true,
            })),
        );
    }

    if (midterms.length > 0 || finals.length > 0) {
        const now = new Date();
        await db
            .insert(schema.examsMeta)
            .values({ id: 1, lastUpdated: now })
            .onConflictDoUpdate({
                target: schema.examsMeta.id,
                set: { lastUpdated: now },
            });
    }

    return c.json({
        ok: true,
        midterms: midterms.length,
        finals: finals.length,
    });
});

export { app as adminRoutes };