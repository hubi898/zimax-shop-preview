import { cookies } from "next/headers";
import { CART_COOKIE, loadCart } from "@/lib/cart";
import { db, one } from "@/lib/db";
import { localeOf } from "@/lib/paths";
import { startCardPayment } from "@/lib/payments/sessions";

function clean(value: unknown, max = 240) {
  return String(value || "").trim().slice(0, max);
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const locale = localeOf(body?.locale || "sr");
  const name = clean(body?.name, 120);
  const email = clean(body?.email, 180);
  const phone = clean(body?.phone, 40);
  const city = clean(body?.city, 80);
  const address = clean(body?.address, 240);
  const note = clean(body?.note, 1000);
  const card = body?.paymentMethod === "card";
  if (!name || !email.includes("@") || !phone || !city || !address || !body?.consent || !body?.terms) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  let lines: Array<{ id: number; name: string; sku: string; price: number; qty: number }> = [];
  const cartId = (await cookies()).get(CART_COOKIE)?.value;
  if (body?.buy?.productId) {
    const productId = Number(body.buy.productId);
    const qty = Math.min(99, Math.max(1, Number(body.buy.qty) || 1));
    const row = await one<{ id: number; name: string; sku: string; price_gross: number; orderable: boolean }>(
      `SELECT p.id, t.name, p.sku, p.price_gross::float8 AS price_gross, p.orderable
       FROM products p JOIN product_translations t ON t.product_id = p.id AND t.locale = $2
       WHERE p.id = $1 AND p.visible`,
      [productId, locale],
    );
    if (!row?.orderable) return Response.json({ error: "unavailable" }, { status: 400 });
    lines = [{ id: Number(row.id), name: row.name, sku: row.sku, price: Number(row.price_gross), qty }];
  } else {
    const cart = await loadCart(locale, cartId);
    lines = cart.items.filter((item) => item.orderable).map((item) => ({
      id: item.id,
      name: item.name,
      sku: item.sku,
      price: item.price,
      qty: item.qty,
    }));
  }
  if (!lines.length) return Response.json({ error: "empty" }, { status: 400 });

  const total = Math.round(lines.reduce((sum, line) => sum + line.price * line.qty, 0) * 100) / 100;
  const inserted = await one<{ id: number }>(
    `INSERT INTO orders (public_code, status, locale, customer_name, email, phone, city, address, note, consent, terms_accepted, total_gross, payment_method)
     VALUES ('pending', 'requested', $1, $2, $3, $4, $5, $6, $7, true, true, $8, $9)
     RETURNING id`,
    [locale, name, email, phone, city, address, note, total, card ? "card" : "order_request"],
  );
  if (!inserted) return Response.json({ error: "failed" }, { status: 500 });
  const code = `ZM-${new Date().getFullYear()}-${String(inserted.id).padStart(6, "0")}`;
  await db(`UPDATE orders SET public_code = $2 WHERE id = $1`, [inserted.id, code]);
  for (const line of lines) {
    await db(
      `INSERT INTO order_items (order_id, product_id, sku, name, qty, unit_price) VALUES ($1, $2, $3, $4, $5, $6)`,
      [inserted.id, line.id, line.sku, line.name, line.qty, line.price],
    );
  }
  if (!body?.buy && cartId) await db(`DELETE FROM cart_items WHERE cart_id = $1`, [cartId]);
  if (card) {
    const payment = await startCardPayment({ id: inserted.id, code, total, locale });
    return Response.json({ ok: true, code, id: inserted.id, redirectUrl: payment.redirectUrl });
  }
  return Response.json({ ok: true, code, id: inserted.id });
}
