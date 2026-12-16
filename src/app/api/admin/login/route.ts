import { ADMIN_COOKIE, adminConfigured, adminSessionValue, passwordMatches } from "@/lib/admin-auth";
import { cookies } from "next/headers";

export async function POST(request: Request) {
  if (!adminConfigured()) return Response.json({ error: "disabled" }, { status: 503 });
  const body = await request.json().catch(() => null);
  const password = String(body?.password || "");
  if (!passwordMatches(password)) return Response.json({ error: "invalid" }, { status: 401 });
  (await cookies()).set(ADMIN_COOKIE, adminSessionValue(), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return Response.json({ ok: true });
}
