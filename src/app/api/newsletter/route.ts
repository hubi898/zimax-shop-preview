import { db } from "@/lib/db";
import { localeOf } from "@/lib/paths";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = String(body?.email || "").trim().toLowerCase().slice(0, 180);
  if (!email.includes("@") || !body?.consentData) return Response.json({ error: "invalid" }, { status: 400 });
  await db(
    `INSERT INTO newsletter_subscribers (email, locale, consent_data, consent_marketing)
     VALUES ($1, $2, true, $3)
     ON CONFLICT (email) DO UPDATE SET consent_data = true, consent_marketing = EXCLUDED.consent_marketing, locale = EXCLUDED.locale`,
    [email, localeOf(body?.locale || "sr"), Boolean(body?.consentMarketing)],
  );
  return Response.json({ ok: true });
}
