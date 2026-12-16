import { isAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";

export async function POST(request: Request) {
  if (!(await isAdmin())) return Response.json({ error: "unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const id = Number(body?.id);
  if (!Number.isFinite(id)) return Response.json({ error: "invalid" }, { status: 400 });
  await db(`UPDATE contact_messages SET handled = $2 WHERE id = $1`, [id, Boolean(body?.handled)]);
  return Response.json({ ok: true });
}
