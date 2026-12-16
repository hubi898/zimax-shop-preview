import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { CART_COOKIE, loadCart } from "@/lib/cart";
import { db } from "@/lib/db";
import { localeOf } from "@/lib/paths";

async function cartId() {
  const jar = await cookies();
  let id = jar.get(CART_COOKIE)?.value;
  if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
    id = randomUUID();
    jar.set(CART_COOKIE, id, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 60 });
  }
  await db(`INSERT INTO carts (id) VALUES ($1) ON CONFLICT DO NOTHING`, [id]);
  return id;
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const productId = Number(body?.productId);
  const qty = Math.min(99, Math.max(1, Number(body?.qty) || 1));
  const locale = localeOf(body?.locale || "sr");
  if (!Number.isFinite(productId)) return Response.json({ error: "invalid" }, { status: 400 });
  const product = await db<{ orderable: boolean }>(`SELECT orderable FROM products WHERE id = $1 AND visible`, [productId]);
  if (!product[0]?.orderable) return Response.json({ error: "unavailable" }, { status: 400 });
  const id = await cartId();
  await db(
    `INSERT INTO cart_items (cart_id, product_id, qty) VALUES ($1, $2, $3)
     ON CONFLICT (cart_id, product_id) DO UPDATE SET qty = LEAST(999, cart_items.qty + EXCLUDED.qty)`,
    [id, productId, qty],
  );
  return Response.json(await loadCart(locale, id));
}

export async function PATCH(request: Request) {
  const body = await request.json().catch(() => null);
  const productId = Number(body?.productId);
  const qty = Math.min(99, Math.max(1, Number(body?.qty) || 1));
  const locale = localeOf(body?.locale || "sr");
  const id = (await cookies()).get(CART_COOKIE)?.value;
  if (!id || !Number.isFinite(productId)) return Response.json({ error: "invalid" }, { status: 400 });
  await db(`UPDATE cart_items SET qty = $3 WHERE cart_id = $1 AND product_id = $2`, [id, productId, qty]);
  return Response.json(await loadCart(locale, id));
}

export async function DELETE(request: Request) {
  const url = new URL(request.url);
  const productId = Number(url.searchParams.get("productId"));
  const locale = localeOf(url.searchParams.get("locale") || "sr");
  const id = (await cookies()).get(CART_COOKIE)?.value;
  if (!id || !Number.isFinite(productId)) return Response.json({ error: "invalid" }, { status: 400 });
  await db(`DELETE FROM cart_items WHERE cart_id = $1 AND product_id = $2`, [id, productId]);
  return Response.json(await loadCart(locale, id));
}
