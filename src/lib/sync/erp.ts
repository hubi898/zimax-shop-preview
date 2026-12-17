import { db, getPool } from "@/lib/db";
import { fold } from "@/lib/fold";
import type { Locale } from "@/lib/i18n";

export type ErpName = { name: string; slug?: string; description?: string };

export type ErpCategoryInput = {
  externalId: string;
  parentExternalId?: string | null;
  imageUrl?: string | null;
  names: Partial<Record<Locale, ErpName>>;
};

export type ErpProductInput = {
  externalId: string;
  sku?: string;
  id?: number;
  priceGross: number;
  vatRate?: number;
  stockQty?: number;
  orderable?: boolean;
  isNew?: boolean;
  visible?: boolean;
  brandName?: string;
  imageUrl?: string | null;
  imageKey?: string | null;
  categoryExternalIds?: string[];
  names: Partial<Record<Locale, ErpName>>;
};

export type ErpCatalogPayload = {
  source?: string;
  categories?: ErpCategoryInput[];
  products: ErpProductInput[];
};

function slugify(value: string, fallback: string) {
  const slug = value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return slug || fallback;
}

function netFromGross(gross: number, vatRate: number) {
  return Math.round((gross / (1 + vatRate / 100)) * 100) / 100;
}

export async function upsertErpCatalog(payload: ErpCatalogPayload) {
  const client = await getPool().connect();
  const source = payload.source || "erp";
  let updated = 0;
  let created = 0;
  try {
    await client.query("BEGIN");
    const categoryIds = new Map<string, number>();

    for (const category of payload.categories || []) {
      if (!category.externalId) continue;
      const existing = await client.query<{ id: number }>(`SELECT id FROM categories WHERE external_id = $1`, [
        category.externalId,
      ]);
      let id = existing.rows[0]?.id;
      if (!id) {
        const next = await client.query<{ id: number }>(`SELECT COALESCE(MAX(id), 100000) + 1 AS id FROM categories`);
        id = Number(next.rows[0].id);
        await client.query(`INSERT INTO categories (id, position, external_id) VALUES ($1, 5000, $2)`, [
          id,
          category.externalId,
        ]);
      }
      categoryIds.set(category.externalId, id);
      if (category.imageUrl) {
        await client.query(`UPDATE categories SET image_url = $2 WHERE id = $1`, [id, category.imageUrl]);
      }
      for (const locale of ["sr", "hu"] as const) {
        const text = category.names[locale];
        if (!text?.name) continue;
        await client.query(
          `INSERT INTO category_translations (category_id, locale, name, slug)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (category_id, locale) DO UPDATE SET name = EXCLUDED.name, slug = EXCLUDED.slug`,
          [id, locale, text.name, text.slug || slugify(text.name, `cat-${id}`)],
        );
      }
    }

    for (const category of payload.categories || []) {
      if (!category.externalId || !category.parentExternalId) continue;
      const id = categoryIds.get(category.externalId);
      const parent = categoryIds.get(category.parentExternalId);
      if (id && parent && id !== parent) {
        await client.query(`UPDATE categories SET parent_id = $2 WHERE id = $1`, [id, parent]);
      }
    }

    for (const product of payload.products) {
      if (!product.externalId || !Number.isFinite(product.priceGross)) continue;
      const vat = product.vatRate ?? 20;
      const net = netFromGross(product.priceGross, vat);
      let brandId: number | null = null;
      if (product.brandName) {
        const brand = await client.query<{ id: number }>(
          `SELECT b.id FROM brands b
           JOIN brand_translations t ON t.brand_id = b.id
           WHERE lower(t.name) = lower($1)
           LIMIT 1`,
          [product.brandName],
        );
        brandId = brand.rows[0]?.id ?? null;
        if (!brandId) {
          const next = await client.query<{ id: number }>(`SELECT COALESCE(MAX(id), 1000) + 1 AS id FROM brands`);
          brandId = Number(next.rows[0].id);
          const slug = slugify(product.brandName, `marka-${brandId}`);
          await client.query(`INSERT INTO brands (id) VALUES ($1)`, [brandId]);
          await client.query(
            `INSERT INTO brand_translations (brand_id, locale, name, slug) VALUES ($1, 'sr', $2, $3), ($1, 'hu', $2, $3)`,
            [brandId, product.brandName, slug],
          );
        }
      }

      const found = await client.query<{ id: number }>(
        `SELECT id FROM products
         WHERE external_id = $1
            OR ($2::int IS NOT NULL AND id = $2)
            OR ($3 <> '' AND sku = $3)
         ORDER BY CASE WHEN external_id = $1 THEN 0 WHEN id = $2 THEN 1 ELSE 2 END
         LIMIT 1`,
        [product.externalId, product.id ?? null, product.sku || ""],
      );

      let id = found.rows[0]?.id;
      const isNewRow = !id;
      if (!id) {
        const next = await client.query<{ id: number }>(`SELECT COALESCE(MAX(id), 100000) + 1 AS id FROM products`);
        id = Number(next.rows[0].id);
        created += 1;
      } else {
        updated += 1;
      }

      await client.query(
        `INSERT INTO products (
           id, sku, brand_id, price_gross, price_net, vat_rate, stock_qty, orderable, visible, is_new,
           image_url, image_key, source, external_id, updated_at
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14, now())
         ON CONFLICT (id) DO UPDATE SET
           sku = COALESCE(NULLIF(EXCLUDED.sku, ''), products.sku),
           brand_id = COALESCE(EXCLUDED.brand_id, products.brand_id),
           price_gross = EXCLUDED.price_gross,
           price_net = EXCLUDED.price_net,
           vat_rate = EXCLUDED.vat_rate,
           stock_qty = EXCLUDED.stock_qty,
           orderable = EXCLUDED.orderable,
           visible = EXCLUDED.visible,
           is_new = EXCLUDED.is_new,
           image_url = COALESCE(EXCLUDED.image_url, products.image_url),
           image_key = COALESCE(EXCLUDED.image_key, products.image_key),
           source = EXCLUDED.source,
           external_id = EXCLUDED.external_id,
           updated_at = now()`,
        [
          id,
          product.sku || "",
          brandId,
          product.priceGross,
          net,
          vat,
          product.stockQty ?? 0,
          product.orderable !== false,
          product.visible !== false,
          Boolean(product.isNew),
          product.imageUrl ?? null,
          product.imageKey ?? null,
          source,
          product.externalId,
        ],
      );

      for (const locale of ["sr", "hu"] as const) {
        const text = product.names[locale] || product.names.sr || product.names.hu;
        if (!text?.name) continue;
        await client.query(
          `INSERT INTO product_translations (product_id, locale, name, slug, description, name_fold)
           VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT (product_id, locale) DO UPDATE SET
             name = EXCLUDED.name,
             slug = EXCLUDED.slug,
             description = EXCLUDED.description,
             name_fold = EXCLUDED.name_fold`,
          [id, locale, text.name, text.slug || slugify(text.name, `p-${id}`), text.description || "", fold(text.name)],
        );
      }

      if (product.categoryExternalIds) {
        await client.query(`DELETE FROM product_categories WHERE product_id = $1`, [id]);
        for (const externalId of product.categoryExternalIds) {
          const categoryId = categoryIds.get(externalId);
          const resolved =
            categoryId ||
            (await client.query<{ id: number }>(`SELECT id FROM categories WHERE external_id = $1`, [externalId])).rows[0]
              ?.id;
          if (!resolved) continue;
          await client.query(
            `INSERT INTO product_categories (product_id, category_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
            [id, resolved],
          );
        }
      }
    }

    await client.query(`INSERT INTO sync_events (source, item_count, note) VALUES ($1, $2, $3)`, [
      source,
      payload.products.length,
      `updated=${updated}; created=${created}`,
    ]);
    await client.query("COMMIT");
    return { ok: true, updated, created };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function recentSyncEvents() {
  return db(`SELECT id, source, item_count, note, received_at FROM sync_events ORDER BY id DESC LIMIT 20`);
}
