import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { and, eq } from "drizzle-orm";
import { db, schema } from "../db.js";
import { updateScheduleSchema } from "@scheduler/shared/validation";
import type { AuthEnv } from "../middleware.js";
import { requireAuth } from "../middleware.js";

const app = new Hono<AuthEnv>();

app.use("*", requireAuth());

app.get("/", async (c) => {
    const user = c.get("user")!;
    const rows = await db
        .select()
        .from(schema.schedule)
        .where(eq(schema.schedule.userId, user.id));
    return c.json({ schedule: rows });
});

/**
 * Replace the user's entire schedule. Mirrors the original app's behavior:
 * the frontend posts the whole grid, the backend wipes and reinserts.
 */
app.put("/", zValidator("json", updateScheduleSchema), async (c) => {
    const user = c.get("user")!;
    const cells = c.req.valid("json");

    await db.delete(schema.schedule).where(eq(schema.schedule.userId, user.id));

    if (cells.length > 0) {
        await db.insert(schema.schedule).values(
            cells.map((cell) => ({
                id: cell.id ?? crypto.randomUUID(),
                userId: user.id,
                name: cell.name,
                section: cell.section ?? null,
                room: cell.room ?? null,
                color: cell.color ?? null,
                row: cell.row,
                col: cell.col,
            })),
        );
    }

    return c.json({ ok: true, count: cells.length });
});

/**
 * Delete a single cell by id (used when dragging into the trash area, or a
 * future "remove" affordance). Kept secondary to the wipe-and-reinsert above.
 */
app.delete("/:id", async (c) => {
    const user = c.get("user")!;
    const id = c.req.param("id");
    await db
        .delete(schema.schedule)
        .where(and(eq(schema.schedule.id, id), eq(schema.schedule.userId, user.id)));
    return c.json({ ok: true });
});

export { app as scheduleRoutes };