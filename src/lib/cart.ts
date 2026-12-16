import { db } from "@/lib/db";
import type { Locale } from "@/lib/i18n";

export const CART_COOKIE = "zimax_cart";

export type CartLine = {
  id: number;
  name: string;
  slug: string;
  sku: string;
  price: number;
  qty: number;
  imageUrl: string | null;
  imageKey: string | null;
  orderable: boolean;
  line: number;
};

export function emptyCart() {
  return { items: [] as CartLine[], total: 0, count: 0 };
}

export async function loadCart(locale: Locale, cartId: string | undefined) {
  if (!cartId) return emptyCart();
  const rows = await db<{
    id: number;
    name: string;
    slug: string;
    sku: string;
    price_gross: number;
    qty: number;
    image_url: string | null;
    image_key: string | null;
    orderable: boolean;
  }>(
    `SELECT p.id, t.name, t.slug, p.sku, p.price_gross::float8 AS price_gross, ci.qty,
            p.image_url, p.image_key, p.orderable
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     JOIN product_translations t ON t.product_id = p.id AND t.locale = $2
     WHERE ci.cart_id = $1 AND p.visible
     ORDER BY t.name`,
    [cartId, locale],
  );
  const items = rows.map((row) => ({
    id: Number(row.id),
    name: row.name,
    slug: row.slug,
    sku: row.sku,
    price: Number(row.price_gross),
    qty: Number(row.qty),
    imageUrl: row.image_url,
    imageKey: row.image_key,
    orderable: Boolean(row.orderable),
    line: Number(row.price_gross) * Number(row.qty),
  }));
  const total = items.reduce((sum, item) => sum + item.line, 0);
  const count = items.reduce((sum, item) => sum + item.qty, 0);
  return { items, total: Math.round(total * 100) / 100, count };
}
