import { Pool, type QueryResultRow } from "pg";

const globalForPg = globalThis as unknown as { pool?: Pool };

export function getPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
  }
  if (!globalForPg.pool) {
    const local = /localhost|127\.0\.0\.1/.test(connectionString);
    globalForPg.pool = new Pool({
      connectionString,
      max: Number(process.env.PG_POOL_MAX || 5),
      ssl: local ? undefined : { rejectUnauthorized: false },
    });
  }
  return globalForPg.pool;
}

export async function db<T extends QueryResultRow = QueryResultRow>(sql: string, params: unknown[] = []) {
  if (!process.env.DATABASE_URL) return [] as T[];
  const result = await getPool().query<T>(sql, params);
  return result.rows;
}

export async function one<T extends QueryResultRow = QueryResultRow>(sql: string, params: unknown[] = []) {
  const rows = await db<T>(sql, params);
  return rows[0] ?? null;
}
