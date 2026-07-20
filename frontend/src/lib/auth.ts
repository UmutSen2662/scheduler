import { createAuthClient } from "better-auth/react";

/**
 * Better-auth's React client derives its base URL from window.location.origin
 * and uses `/api/auth` as the default prefix. In dev, Vite proxies `/api/*`
 * to the backend on :3000; in production, the backend serves `/api/auth` from
 * the same origin. No baseURL needed.
 */
export const authClient = createAuthClient();

export const useSession = authClient.useSession;