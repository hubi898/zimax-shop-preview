import { db } from "@/lib/db";
import { localeOf } from "@/lib/paths";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const name = String(body?.name || "").trim().slice(0, 120);
  const email = String(body?.email || "").trim().slice(0, 180);
  const phone = String(body?.phone || "").trim().slice(0, 40);
  const message = String(body?.message || "").trim().slice(0, 4000);
  const kind = ["contact", "complaint", "interest"].includes(body?.kind) ? body.kind : "contact";
  if (!name || !email.includes("@") || message.length < 2 || !body?.consent) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  await db(
    `INSERT INTO contact_messages (kind, locale, name, email, phone, message, consent)
     VALUES ($1, $2, $3, $4, $5, $6, true)`,
    [kind, localeOf(body?.locale || "sr"), name, email, phone, message],
  );
  return Response.json({ ok: true });
}
