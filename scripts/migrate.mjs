import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { loadEnv } from "./load-env.mjs";

loadEnv();

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

const local = /localhost|127\.0\.0\.1/.test(url);
const pool = new pg.Pool({
  connectionString: url,
  ssl: local ? undefined : { rejectUnauthorized: false },
});

const file = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "db", "migrations", "001_init.sql");
await pool.query(fs.readFileSync(file, "utf8"));
await pool.end();
console.log("Database schema is ready.");
