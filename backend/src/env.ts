import { mkdirSync } from "node:fs";

function required(name: string, fallback?: string): string {
    const value = process.env[name] ?? fallback;
    if (!value) {
        throw new Error(`Missing required env var: ${name}`);
    }
    return value;
}

export const env = {
    PORT: Number(process.env.PORT ?? 3000),
    DATA_DIR: process.env.DATA_DIR ?? "./data",
    SERVE_SPA: process.env.SERVE_SPA === "true",
    BETTER_AUTH_URL: required("BETTER_AUTH_URL", "http://localhost:3000"),
    BETTER_AUTH_TRUSTED_ORIGINS: (
        process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? "http://localhost:5173"
    )
        .split(",")
        .map((o) => o.trim())
        .filter(Boolean),
    BETTER_AUTH_SECRET: required("BETTER_AUTH_SECRET", "dev-secret-change-me"),
    ADMIN_API_KEY: process.env.ADMIN_API_KEY ?? "",
    GITHUB_CLIENT_ID: process.env.GITHUB_CLIENT_ID ?? "",
    GITHUB_CLIENT_SECRET: process.env.GITHUB_CLIENT_SECRET ?? "",
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID ?? "",
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET ?? "",
};

// Ensure DATA_DIR exists before anything tries to open the SQLite file.
mkdirSync(env.DATA_DIR, { recursive: true });