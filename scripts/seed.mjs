import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { loadEnv } from "./load-env.mjs";

loadEnv();

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

function fold(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/gi, "d")
    .toLowerCase();
}

const file = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "data", "catalog.json");
if (!fs.existsSync(file)) {
  console.error("data/catalog.json is missing. Run: npm run catalog:fetch");
  process.exit(1);
}

const catalog = JSON.parse(fs.readFileSync(file, "utf8"));
const local = /localhost|127\.0\.0\.1/.test(url);
const pool = new pg.Pool({
  connectionString: url,
  ssl: local ? undefined : { rejectUnauthorized: false },
});
const client = await pool.connect();

function chunks(list, size) {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

try {
  await client.query("BEGIN");

  const brandIds = new Set(catalog.brands.map((brand) => brand.id));
  for (const group of chunks(catalog.brands, 200)) {
    const params = [];
    const values = group.map((brand, index) => {
      params.push(brand.id);
      return `($${index + 1})`;
    });
    await client.query(
      `INSERT INTO brands (id) VALUES ${values.join(",")}
       ON CONFLICT (id) DO NOTHING`,
      params,
    );
    for (const brand of group) {
      for (const locale of ["sr", "hu"]) {
        const text = brand.translations?.[locale] || brand.translations?.sr || brand.translations?.hu;
        if (!text?.name) continue;
        await client.query(
          `INSERT INTO brand_translations (brand_id, locale, name, slug)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (brand_id, locale) DO UPDATE SET name = EXCLUDED.name, slug = EXCLUDED.slug`,
          [brand.id, locale, text.name, text.slug || `marka-${brand.id}`],
        );
      }
    }
  }

  const categories = catalog.categories.map((category) => ({
    ...category,
    parent_id: category.parent_id ?? category.parentId ?? null,
  }));
  const categoryIds = new Set(categories.map((category) => category.id));
  const parentOf = new Map(categories.map((category) => [category.id, category.parent_id]));
  for (const category of categories) {
    if (!category.parent_id || !categoryIds.has(category.parent_id) || category.parent_id === category.id) {
      category.parent_id = null;
      parentOf.set(category.id, null);
    }
  }
  for (const category of categories) {
    const seen = new Set([category.id]);
    let current = category.parent_id;
    while (current) {
      if (seen.has(current)) {
        category.parent_id = null;
        break;
      }
      seen.add(current);
      current = parentOf.get(current) ?? null;
    }
  }

  for (const group of chunks(categories, 200)) {
    const params = [];
    const values = group.map((category, index) => {
      const base = index * 5;
      params.push(category.id, category.position || 0, category.imageUrl || null, category.imageWidth || null, category.imageHeight || null);
      return `($${base + 1}, NULL, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5})`;
    });
    await client.query(
      `INSERT INTO categories (id, parent_id, position, image_url, image_width, image_height) VALUES ${values.join(",")}
       ON CONFLICT (id) DO UPDATE SET
         position = EXCLUDED.position,
         image_url = EXCLUDED.image_url,
         image_width = EXCLUDED.image_width,
         image_height = EXCLUDED.image_height`,
      params,
    );
  }
  for (const category of categories) {
    await client.query(`UPDATE categories SET parent_id = $2 WHERE id = $1`, [
      category.id,
      category.parent_id,
    ]);
    for (const locale of ["sr", "hu"]) {
      const text = category.translations?.[locale];
      if (!text?.name) continue;
      await client.query(
        `INSERT INTO category_translations (category_id, locale, name, slug)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (category_id, locale) DO UPDATE SET name = EXCLUDED.name, slug = EXCLUDED.slug`,
        [category.id, locale, text.name, text.slug || `kategorija-${category.id}`],
      );
    }
  }

  const products = catalog.products.map((product) => ({
    ...product,
    brandId: product.brandId && brandIds.has(product.brandId) ? product.brandId : null,
  }));

  for (const group of chunks(products, 150)) {
    const params = [];
    const values = group.map((product, index) => {
      const base = index * 16;
      params.push(
        product.id,
        product.sku || "",
        product.brandId,
        product.priceGross || 0,
        product.priceNet || 0,
        product.vatRate || 20,
        product.oldPrice > 0 ? product.oldPrice : null,
        product.unitCode || "",
        product.unitName?.sr || "",
        product.unitName?.hu || "",
        product.stockQty || 0,
        product.orderable !== false,
        product.visible !== false,
        Boolean(product.isNew),
        product.imageUrl || null,
        "sellvio",
      );
      const marks = Array.from({ length: 16 }, (_, n) => `$${base + n + 1}`);
      return `(${marks.join(",")})`;
    });
    await client.query(
      `INSERT INTO products (
         id, sku, brand_id, price_gross, price_net, vat_rate, old_price, unit_code,
         unit_name_sr, unit_name_hu, stock_qty, orderable, visible, is_new, image_url, source
       ) VALUES ${values.join(",")}
       ON CONFLICT (id) DO UPDATE SET
         sku = EXCLUDED.sku,
         brand_id = EXCLUDED.brand_id,
         price_gross = EXCLUDED.price_gross,
         price_net = EXCLUDED.price_net,
         vat_rate = EXCLUDED.vat_rate,
         old_price = EXCLUDED.old_price,
         unit_code = EXCLUDED.unit_code,
         unit_name_sr = EXCLUDED.unit_name_sr,
         unit_name_hu = EXCLUDED.unit_name_hu,
         stock_qty = EXCLUDED.stock_qty,
         orderable = EXCLUDED.orderable,
         visible = EXCLUDED.visible,
         is_new = EXCLUDED.is_new,
         image_url = EXCLUDED.image_url,
         source = EXCLUDED.source,
         updated_at = now()`,
      params,
    );
  }

  await client.query(`DELETE FROM product_categories`);
  await client.query(`DELETE FROM product_translations`);

  const links = [];
  const texts = [];
  for (const product of products) {
    for (const categoryId of product.categoryIds || []) {
      if (categoryIds.has(categoryId)) links.push([product.id, categoryId]);
    }
    for (const locale of ["sr", "hu"]) {
      const text = product.translations?.[locale];
      if (!text?.name) continue;
      texts.push([
        product.id,
        locale,
        text.name,
        text.slug || `${locale}-${product.id}`,
        text.description || "",
        fold(text.name),
      ]);
    }
  }

  for (const group of chunks(texts, 300)) {
    const params = [];
    const values = group.map((row, index) => {
      const base = index * 6;
      params.push(...row);
      return `($${base + 1},$${base + 2},$${base + 3},$${base + 4},$${base + 5},$${base + 6})`;
    });
    await client.query(
      `INSERT INTO product_translations (product_id, locale, name, slug, description, name_fold)
       VALUES ${values.join(",")}`,
      params,
    );
  }

  for (const group of chunks(links, 500)) {
    const params = [];
    const values = group.map((row, index) => {
      const base = index * 2;
      params.push(row[0], row[1]);
      return `($${base + 1},$${base + 2})`;
    });
    await client.query(
      `INSERT INTO product_categories (product_id, category_id) VALUES ${values.join(",")}
       ON CONFLICT DO NOTHING`,
      params,
    );
  }

  const ids = products.map((product) => product.id);
  await client.query(`UPDATE products SET visible = false WHERE NOT (id = ANY($1::int[])) AND source = 'sellvio'`, [ids]);

  await client.query("COMMIT");
  console.log(
    `Seeded ${products.length} products, ${categories.length} categories, ${catalog.brands.length} brands.`,
  );
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  client.release();
  await pool.end();
}
