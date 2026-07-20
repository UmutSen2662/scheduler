import { defineConfig } from "drizzle-kit";

const dataDir = process.env.DATA_DIR ?? "./data";

export default defineConfig({
    schema: "../shared/src/schema.ts",
    out: "./migrations",
    dialect: "sqlite",
    dbCredentials: {
        url: `${dataDir}/scheduler.sqlite`,
    },
    verbose: true,
    strict: true,
});