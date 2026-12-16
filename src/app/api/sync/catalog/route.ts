import { timingSafeEqual } from "node:crypto";
import { upsertErpCatalog, type ErpCatalogPayload } from "@/lib/sync/erp";

function authorized(request: Request) {
  const expected = process.env.SYNC_TOKEN || "";
  if (!expected) return false;
  const header = request.headers.get("authorization") || "";
  const got = Buffer.from(header);
  const want = Buffer.from(`Bearer ${expected}`);
  return got.length === want.length && timingSafeEqual(got, want);
}

export async function POST(request: Request) {
  if (!process.env.SYNC_TOKEN) return Response.json({ error: "sync_disabled" }, { status: 503 });
  if (!authorized(request)) return Response.json({ error: "unauthorized" }, { status: 401 });
  const body = (await request.json().catch(() => null)) as ErpCatalogPayload | null;
  if (!body || !Array.isArray(body.products)) return Response.json({ error: "invalid" }, { status: 400 });
  const result = await upsertErpCatalog(body);
  return Response.json(result);
}
