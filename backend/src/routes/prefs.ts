import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { db, schema } from "../db.js";
import { updatePrefsSchema } from "@scheduler/shared/validation";
import type { AuthEnv } from "../middleware.js";
import { requireAuth } from "../middleware.js";

const app = new Hono<AuthEnv>();

app.use("*", requireAuth());

app.get("/", async (c) => {
    const user = c.get("user")!;
    const row = await db
        .select()
        .from(schema.prefs)
        .where(eq(schema.prefs.userId, user.id))
        .limit(1);

    if (row.length === 0) {
        return c.json({
            prefs: {
                courseCodes: [],
                startTime: "08:40",
                rows: 12,
            },
        });
    }

    const p = row[0];
    return c.json({
        prefs: {
            courseCodes: p.courseCodes ? p.courseCodes.split(",").filter(Boolean) : [],
            startTime: p.startTime,
            rows: p.rows,
        },
    });
});

app.put("/", zValidator("json", updatePrefsSchema), async (c) => {
    const user = c.get("user")!;
    const input = c.req.valid("json");

    await db
        .insert(schema.prefs)
        .values({
            userId: user.id,
            courseCodes: input.courseCodes.join(","),
            startTime: input.startTime,
            rows: input.rows,
        })
        .onConflictDoUpdate({
            target: schema.prefs.userId,
            set: {
                courseCodes: input.courseCodes.join(","),
                startTime: input.startTime,
                rows: input.rows,
            },
        });

    return c.json({ ok: true });
});

export { app as prefsRoutes };