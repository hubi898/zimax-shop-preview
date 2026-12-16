import { isAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";

const statuses = new Set(["requested", "awaiting_payment", "paid", "declined", "confirmed", "cancelled"]);

export async function POST(request: Request) {
  if (!(await isAdmin())) return Response.json({ error: "unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const id = Number(body?.id);
  const status = String(body?.status || "");
  if (!Number.isFinite(id) || !statuses.has(status)) return Response.json({ error: "invalid" }, { status: 400 });
  await db(`UPDATE orders SET status = $2 WHERE id = $1`, [id, status]);
  return Response.json({ ok: true });
}
