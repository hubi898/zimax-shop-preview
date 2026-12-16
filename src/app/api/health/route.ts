import { db } from "@/lib/db";

export async function GET() {
  if (!process.env.DATABASE_URL) return Response.json({ ok: false, database: false }, { status: 500 });
  await db(`SELECT 1 AS ok`);
  return Response.json({ ok: true, database: true });
}
