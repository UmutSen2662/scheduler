import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import { db } from "./db.js";

const migrationsFolder = new URL("../migrations", import.meta.url).pathname;

console.log(`running migrations from ${migrationsFolder}...`);
migrate(db, { migrationsFolder });
console.log("migrations applied.");