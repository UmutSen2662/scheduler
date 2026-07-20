import type { Context, MiddlewareHandler } from "hono";
import type { User } from "better-auth/types";
import { auth } from "./auth.js";
import { env } from "./env.js";

export type AuthEnv = {
    Variables: {
        user: User | null;
    };
};

export const authMiddleware: MiddlewareHandler = async (c: Context, next) => {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    c.set("user", session?.user ?? null);
    await next();
};

export function requireAuth(): MiddlewareHandler {
    return async (c, next) => {
        const user = c.get("user");
        if (!user) return c.json({ error: "unauthorized" }, 401);
        await next();
    };
}

export function requireAdmin(): MiddlewareHandler {
    return async (c, next) => {
        const key = c.req.header("x-admin-key");
        if (key && env.ADMIN_API_KEY && key === env.ADMIN_API_KEY) {
            return await next();
        }
        // Also allow authenticated admins (role = "admin") via session cookie.
        const user = c.get("user");
        if (user && (user as { role?: string }).role === "admin") {
            return await next();
        }
        return c.json({ error: "forbidden" }, 403);
    };
}