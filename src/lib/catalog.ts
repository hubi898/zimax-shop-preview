import { db, one } from "@/lib/db";
import { fold } from "@/lib/fold";
import type { Locale } from "@/lib/i18n";
import { categoryPath, otherLocale, productPath, swapStatic, type StoreKey, storeKeyFromSlug, storePath } from "@/lib/paths";
import { isStaticExport } from "@/lib/static-mode";

async function staticCatalog() {
  return import("@/lib/catalog-static");
}

export type Product = {
  id: number;
  sku: string;
  name: string;
  slug: string;
  priceGross: number;
  priceNet: number;
  vatRate: number;
  oldPrice: number | null;
  imageUrl: string | null;
  imageKey: string | null;
  isNew: boolean;
  orderable: boolean;
  stockQty: number;
  unitCode: string;
  unitName: string;
  description: string;
  brandName: string | null;
  brandSlug: string | null;
  brandId: number | null;
};

export type HomeRail = {
  id: number;
  name: string;
  slug: string;
  products: Product[];
};

export type BrandLink = { id: number; name: string; slug: string };

export type CategoryNode = {
  id: number;
  name: string;
  slug: string;
  parentId: number | null;
  position: number;
  imageUrl: string | null;
  imageWidth: number | null;
  imageHeight: number | null;
  rootId: number;
  children: CategoryNode[];
};

export function findCategory(nodes: CategoryNode[], id: number): CategoryNode | null {
  for (const node of nodes) {
    if (node.id === id) return node;
    const found = findCategory(node.children, id);
    if (found) return found;
  }
  return null;
}

function stampCategoryRoots(list: CategoryNode[], rootId?: number) {
  for (const node of list) {
    const root = rootId ?? node.id;
    node.rootId = root;
    stampCategoryRoots(node.children, root);
  }
}

export type Crumb = { href?: string; label: string };

type ProductRow = {
  id: number;
  sku: string;
  name: string;
  slug: string;
  price_gross: number;
  price_net: number;
  vat_rate: number;
  old_price: number | null;
  image_url: string | null;
  image_key: string | null;
  is_new: boolean;
  orderable: boolean;
  stock_qty: number;
  unit_code: string;
  unit_name: string;
  description: string;
  brand_name: string | null;
  brand_slug: string | null;
  brand_id: number | null;
  total_count?: number;
};

const SORTS: Record<string, string> = {
  default: "p.is_new DESC, t.name ASC",
  name_asc: "t.name ASC",
  name_desc: "t.name DESC",
  newest: "p.id DESC",
  price_asc: "p.price_gross ASC, t.name ASC",
  price_desc: "p.price_gross DESC, t.name ASC",
  sku_asc: "p.sku ASC",
  sku_desc: "p.sku DESC",
};

export function sortSql(sort: string | undefined) {
  return SORTS[sort || "default"] || SORTS.default;
}

function cardSql(locale: Locale) {
  const unit = locale === "hu" ? "p.unit_name_hu" : "p.unit_name_sr";
  return `
    p.id, p.sku, t.name, t.slug,
    p.price_gross::float8 AS price_gross,
    p.price_net::float8 AS price_net,
    p.vat_rate::float8 AS vat_rate,
    p.old_price::float8 AS old_price,
    p.image_url, p.image_key, p.is_new, p.orderable,
    p.stock_qty::float8 AS stock_qty,
    p.unit_code, ${unit} AS unit_name,
    t.description,
    COALESCE(bt.name, btf.name) AS brand_name,
    COALESCE(bt.slug, btf.slug) AS brand_slug,
    p.brand_id
  `;
}

function cardJoins() {
  return `
    JOIN product_translations t ON t.product_id = p.id AND t.locale = $1
    LEFT JOIN brand_translations bt ON bt.brand_id = p.brand_id AND bt.locale = $1
    LEFT JOIN brand_translations btf ON btf.brand_id = p.brand_id AND btf.locale = CASE WHEN $1 = 'sr' THEN 'hu' ELSE 'sr' END
  `;
}

function mapProduct(row: ProductRow): Product {
  return {
    id: Number(row.id),
    sku: row.sku,
    name: row.name,
    slug: row.slug,
    priceGross: Number(row.price_gross),
    priceNet: Number(row.price_net),
    vatRate: Number(row.vat_rate),
    oldPrice: row.old_price ? Number(row.old_price) : null,
    imageUrl: row.image_url,
    imageKey: row.image_key,
    isNew: Boolean(row.is_new),
    orderable: Boolean(row.orderable),
    stockQty: Number(row.stock_qty),
    unitCode: row.unit_code || "",
    unitName: row.unit_name || "",
    description: row.description || "",
    brandName: row.brand_name,
    brandSlug: row.brand_slug,
    brandId: row.brand_id ? Number(row.brand_id) : null,
  };
}

export async function getCategoryTree(locale: Locale): Promise<CategoryNode[]> {
  if (isStaticExport) return (await staticCatalog()).getCategoryTree(locale);
  const rows = await db<{
    id: number;
    parent_id: number | null;
    position: number;
    image_url: string | null;
    image_width: number | null;
    image_height: number | null;
    name: string | null;
    slug: string | null;
  }>(
    `SELECT c.id, c.parent_id, c.position, c.image_url, c.image_width, c.image_height,
            COALESCE(t.name, tf.name) AS name,
            COALESCE(t.slug, tf.slug) AS slug
     FROM categories c
     LEFT JOIN category_translations t ON t.category_id = c.id AND t.locale = $1
     LEFT JOIN category_translations tf ON tf.category_id = c.id AND tf.locale = CASE WHEN $1 = 'sr' THEN 'hu' ELSE 'sr' END
     ORDER BY c.position, name`,
    [locale],
  );
  const nodes = new Map<number, CategoryNode>();
  for (const row of rows) {
    if (!row.name || !row.slug) continue;
    nodes.set(Number(row.id), {
      id: Number(row.id),
      name: row.name,
      slug: row.slug,
      parentId: row.parent_id ? Number(row.parent_id) : null,
      position: Number(row.position),
      imageUrl: row.image_url,
      imageWidth: row.image_width ? Number(row.image_width) : null,
      imageHeight: row.image_height ? Number(row.image_height) : null,
      rootId: Number(row.id),
      children: [],
    });
  }
  const roots: CategoryNode[] = [];
  for (const node of nodes.values()) {
    const parent = node.parentId ? nodes.get(node.parentId) : undefined;
    if (parent && parent.id !== node.id) parent.children.push(node);
    else roots.push(node);
  }
  const sortNodes = (list: CategoryNode[]) => {
    list.sort((a, b) => a.position - b.position || a.name.localeCompare(b.name, locale));
    list.forEach((node) => sortNodes(node.children));
  };
  sortNodes(roots);
  stampCategoryRoots(roots);
  return roots;
}

export async function getCategory(locale: Locale, id: number) {
  if (isStaticExport) return (await staticCatalog()).getCategory(locale, id);
  const row = await one<{
    id: number;
    name: string | null;
    slug: string | null;
    other_name: string | null;
    other_slug: string | null;
  }>(
    `SELECT c.id,
            COALESCE(t.name, ot.name) AS name,
            COALESCE(t.slug, ot.slug) AS slug,
            ot.name AS other_name,
            ot.slug AS other_slug
     FROM categories c
     LEFT JOIN category_translations t ON t.category_id = c.id AND t.locale = $2
     LEFT JOIN category_translations ot ON ot.category_id = c.id AND ot.locale = CASE WHEN $2 = 'sr' THEN 'hu' ELSE 'sr' END
     WHERE c.id = $1`,
    [id, locale],
  );
  if (!row?.name || !row.slug) return null;
  return {
    id: Number(row.id),
    name: row.name,
    slug: row.slug,
    otherName: row.other_name || row.name,
    otherSlug: row.other_slug || row.slug,
  };
}

export async function categoryChain(locale: Locale, id: number): Promise<Crumb[]> {
  if (isStaticExport) return (await staticCatalog()).categoryChain(locale, id);
  const rows = await db<{ id: number; name: string | null; slug: string | null }>(
    `WITH RECURSIVE chain AS (
       SELECT c.id, c.parent_id, 0 AS depth FROM categories c WHERE c.id = $1
       UNION ALL
       SELECT parent.id, parent.parent_id, chain.depth + 1
       FROM categories parent
       JOIN chain ON parent.id = chain.parent_id
       WHERE chain.depth < 8
     )
     SELECT chain.id,
            COALESCE(t.name, ot.name) AS name,
            COALESCE(t.slug, ot.slug) AS slug
     FROM chain
     LEFT JOIN category_translations t ON t.category_id = chain.id AND t.locale = $2
     LEFT JOIN category_translations ot ON ot.category_id = chain.id AND ot.locale = CASE WHEN $2 = 'sr' THEN 'hu' ELSE 'sr' END
     ORDER BY chain.depth DESC`,
    [id, locale],
  );
  return rows
    .filter((row) => row.name && row.slug)
    .map((row) => ({ href: categoryPath(locale, row.slug as string, Number(row.id)), label: row.name as string }));
}

export type ListingFilters = {
  min?: number;
  max?: number;
  brands?: number[];
  sort?: string;
  page?: number;
  limit?: number;
  onlyNew?: boolean;
  brandId?: number;
};

export async function listProducts(locale: Locale, categoryId: number | null, filters: ListingFilters) {
  if (isStaticExport) return (await staticCatalog()).listProducts(locale, categoryId, filters);
  const limit = Math.min(Math.max(filters.limit || 15, 1), 150);
  const page = Math.max(filters.page || 1, 1);
  const params: unknown[] = [locale];
  const where = ["p.visible"];

  if (categoryId) {
    params.push(categoryId);
    where.push(`p.id IN (
      SELECT pc.product_id FROM product_categories pc
      WHERE pc.category_id IN (
        WITH RECURSIVE tree AS (
          SELECT id FROM categories WHERE id = $${params.length}
          UNION ALL
          SELECT child.id FROM categories child JOIN tree ON child.parent_id = tree.id
        )
        SELECT id FROM tree
      )
    )`);
  }
  if (filters.onlyNew) where.push("p.is_new");
  if (filters.brandId) {
    params.push(filters.brandId);
    where.push(`p.brand_id = $${params.length}`);
  }
  if (filters.brands && filters.brands.length) {
    params.push(filters.brands);
    where.push(`p.brand_id = ANY($${params.length}::int[])`);
  }
  if (typeof filters.min === "number" && Number.isFinite(filters.min)) {
    params.push(filters.min);
    where.push(`p.price_gross >= $${params.length}`);
  }
  if (typeof filters.max === "number" && Number.isFinite(filters.max)) {
    params.push(filters.max);
    where.push(`p.price_gross <= $${params.length}`);
  }

  params.push(limit);
  const limitRef = params.length;
  params.push((page - 1) * limit);
  const offsetRef = params.length;

  const rows = await db<ProductRow>(
    `SELECT ${cardSql(locale)}, COUNT(*) OVER()::int AS total_count
     FROM products p
     ${cardJoins()}
     WHERE ${where.join(" AND ")}
     ORDER BY ${sortSql(filters.sort)}
     LIMIT $${limitRef} OFFSET $${offsetRef}`,
    params,
  );
  const total = rows.length ? Number(rows[0].total_count || 0) : 0;
  return { products: rows.map(mapProduct), total, page, limit, pages: Math.max(1, Math.ceil(total / limit)) };
}

export async function getFacets(locale: Locale, categoryId: number) {
  if (isStaticExport) return (await staticCatalog()).getFacets(locale, categoryId);
  const bounds = await one<{ min_price: number | null; max_price: number | null }>(
    `WITH RECURSIVE tree AS (
       SELECT id FROM categories WHERE id = $1
       UNION ALL
       SELECT child.id FROM categories child JOIN tree ON child.parent_id = tree.id
     )
     SELECT MIN(p.price_gross)::float8 AS min_price, MAX(p.price_gross)::float8 AS max_price
     FROM products p
     JOIN product_categories pc ON pc.product_id = p.id
     WHERE p.visible AND pc.category_id IN (SELECT id FROM tree)`,
    [categoryId],
  );
  const brands = await db<{ id: number; name: string; total: number }>(
    `WITH RECURSIVE tree AS (
       SELECT id FROM categories WHERE id = $2
       UNION ALL
       SELECT child.id FROM categories child JOIN tree ON child.parent_id = tree.id
     )
     SELECT b.id, COALESCE(bt.name, btf.name) AS name, COUNT(DISTINCT p.id)::int AS total
     FROM products p
     JOIN product_categories pc ON pc.product_id = p.id
     JOIN brands b ON b.id = p.brand_id
     LEFT JOIN brand_translations bt ON bt.brand_id = b.id AND bt.locale = $1
     LEFT JOIN brand_translations btf ON btf.brand_id = b.id AND btf.locale = CASE WHEN $1 = 'sr' THEN 'hu' ELSE 'sr' END
     WHERE p.visible AND pc.category_id IN (SELECT id FROM tree)
     GROUP BY b.id, COALESCE(bt.name, btf.name)
     HAVING COALESCE(bt.name, btf.name) IS NOT NULL
     ORDER BY name`,
    [locale, categoryId],
  );
  return {
    min: Math.floor(Number(bounds?.min_price || 0)),
    max: Math.ceil(Number(bounds?.max_price || 0)),
    brands: brands.map((brand) => ({ id: Number(brand.id), name: brand.name, total: Number(brand.total) })),
  };
}

export async function getNewProducts(locale: Locale, limit = 8) {
  if (isStaticExport) return (await staticCatalog()).getNewProducts(locale, limit);
  const rows = await db<ProductRow>(
    `SELECT ${cardSql(locale)}
     FROM products p
     ${cardJoins()}
     WHERE p.visible AND p.is_new
     ORDER BY p.id ASC
     LIMIT $2`,
    [locale, limit],
  );
  return rows.map(mapProduct);
}

export async function getDealProducts(locale: Locale, limit = 12) {
  if (isStaticExport) return (await staticCatalog()).getDealProducts(locale, limit);
  const rows = await db<ProductRow>(
    `SELECT ${cardSql(locale)}
     FROM products p
     ${cardJoins()}
     WHERE p.visible AND p.old_price IS NOT NULL AND p.old_price > p.price_gross
     ORDER BY (p.old_price - p.price_gross) DESC, t.name ASC
     LIMIT $2`,
    [locale, limit],
  );
  return rows.map(mapProduct);
}

export async function getHomeRails(locale: Locale, rails = 4, limit = 12): Promise<HomeRail[]> {
  if (isStaticExport) return (await staticCatalog()).getHomeRails(locale, rails, limit);
  const roots = await db<{ id: number }>(
    `WITH RECURSIVE tree AS (
       SELECT id AS root_id, id FROM categories WHERE parent_id IS NULL
       UNION ALL
       SELECT tree.root_id, child.id FROM categories child JOIN tree ON child.parent_id = tree.id
     )
     SELECT tree.root_id AS id
     FROM tree
     JOIN product_categories pc ON pc.category_id = tree.id
     JOIN products p ON p.id = pc.product_id AND p.visible
     GROUP BY tree.root_id
     ORDER BY COUNT(DISTINCT p.id) DESC
     LIMIT $1`,
    [rails],
  );
  const result: HomeRail[] = [];
  for (const root of roots) {
    const category = await getCategory(locale, Number(root.id));
    if (!category) continue;
    const listed = await listProducts(locale, category.id, { limit, sort: "newest", page: 1 });
    result.push({ id: category.id, name: category.name, slug: category.slug, products: listed.products });
  }
  return result;
}

export async function getTopBrands(locale: Locale, limit = 16): Promise<BrandLink[]> {
  if (isStaticExport) return (await staticCatalog()).getTopBrands(locale, limit);
  const rows = await db<{ id: number; name: string; slug: string }>(
    `SELECT b.id,
            COALESCE(bt.name, btf.name) AS name,
            COALESCE(bt.slug, btf.slug) AS slug
     FROM products p
     JOIN brands b ON b.id = p.brand_id
     LEFT JOIN brand_translations bt ON bt.brand_id = b.id AND bt.locale = $1
     LEFT JOIN brand_translations btf ON btf.brand_id = b.id AND btf.locale = CASE WHEN $1 = 'sr' THEN 'hu' ELSE 'sr' END
     WHERE p.visible AND COALESCE(bt.name, btf.name) IS NOT NULL AND COALESCE(bt.slug, btf.slug) IS NOT NULL
     GROUP BY b.id, COALESCE(bt.name, btf.name), COALESCE(bt.slug, btf.slug)
     ORDER BY COUNT(*) DESC, COALESCE(bt.name, btf.name) ASC
     LIMIT $2`,
    [locale, limit],
  );
  return rows.map((row) => ({ id: Number(row.id), name: row.name, slug: row.slug }));
}

export async function getProduct(locale: Locale, id: number) {
  if (isStaticExport) return (await staticCatalog()).getProduct(locale, id);
  const row = await one<ProductRow>(
    `SELECT ${cardSql(locale)}
     FROM products p
     ${cardJoins()}
     WHERE p.id = $2 AND p.visible`,
    [locale, id],
  );
  if (!row) return null;
  const other = otherLocale(locale);
  const alt = await one<{ slug: string; name: string }>(
    `SELECT slug, name FROM product_translations WHERE product_id = $1 AND locale = $2`,
    [id, other],
  );
  const categories = await db<{ id: number; name: string; slug: string }>(
    `SELECT c.id, COALESCE(t.name, ot.name) AS name, COALESCE(t.slug, ot.slug) AS slug
     FROM product_categories pc
     JOIN categories c ON c.id = pc.category_id
     LEFT JOIN category_translations t ON t.category_id = c.id AND t.locale = $2
     LEFT JOIN category_translations ot ON ot.category_id = c.id AND ot.locale = CASE WHEN $2 = 'sr' THEN 'hu' ELSE 'sr' END
     WHERE pc.product_id = $1 AND COALESCE(t.name, ot.name) IS NOT NULL`,
    [id, locale],
  );
  return {
    product: mapProduct(row),
    otherSlug: alt?.slug || row.slug,
    categories: categories.map((category) => ({
      id: Number(category.id),
      name: category.name,
      slug: category.slug,
    })),
  };
}

export async function getSimilar(locale: Locale, productId: number, categoryIds: number[]) {
  if (isStaticExport) return (await staticCatalog()).getSimilar(locale, productId, categoryIds);
  if (!categoryIds.length) return [];
  const rows = await db<ProductRow>(
    `SELECT ${cardSql(locale)}
     FROM products p
     ${cardJoins()}
     WHERE p.visible AND p.id <> $2 AND p.id IN (
       SELECT product_id FROM product_categories WHERE category_id = ANY($3::int[])
     )
     ORDER BY p.is_new DESC, p.id DESC
     LIMIT 8`,
    [locale, productId, categoryIds],
  );
  return rows.map(mapProduct);
}

export async function searchProducts(locale: Locale, query: string, limit = 24) {
  if (isStaticExport) return (await staticCatalog()).searchProducts(locale, query, limit);
  const folded = `%${fold(query.trim())}%`;
  const raw = `%${query.trim().toLowerCase()}%`;
  const exact = query.trim().toLowerCase();
  const rows = await db<ProductRow>(
    `SELECT ${cardSql(locale)}
     FROM products p
     ${cardJoins()}
     WHERE p.visible AND (t.name_fold LIKE $2 OR lower(t.name) LIKE $3 OR lower(p.sku) LIKE $2)
     ORDER BY CASE WHEN lower(p.sku) = $4 THEN 0 ELSE 1 END, t.name
     LIMIT $5`,
    [locale, folded, raw, exact, limit],
  );
  return rows.map(mapProduct);
}

export async function getProductsByIds(locale: Locale, ids: number[]) {
  if (isStaticExport) return (await staticCatalog()).getProductsByIds(locale, ids);
  if (!ids.length) return [];
  const rows = await db<ProductRow>(
    `SELECT ${cardSql(locale)}
     FROM products p
     ${cardJoins()}
     WHERE p.visible AND p.id = ANY($2::int[])`,
    [locale, ids],
  );
  const byId = new Map(rows.map((row) => [Number(row.id), mapProduct(row)]));
  return ids.map((id) => byId.get(id)).filter((product): product is Product => Boolean(product));
}

export async function getBrand(locale: Locale, id: number) {
  if (isStaticExport) return (await staticCatalog()).getBrand(locale, id);
  const row = await one<{ id: number; name: string; slug: string; other_slug: string | null }>(
    `SELECT b.id,
            COALESCE(t.name, ot.name) AS name,
            COALESCE(t.slug, ot.slug) AS slug,
            ot.slug AS other_slug
     FROM brands b
     LEFT JOIN brand_translations t ON t.brand_id = b.id AND t.locale = $2
     LEFT JOIN brand_translations ot ON ot.brand_id = b.id AND ot.locale = CASE WHEN $2 = 'sr' THEN 'hu' ELSE 'sr' END
     WHERE b.id = $1`,
    [id, locale],
  );
  if (!row?.name || !row.slug) return null;
  return { id: Number(row.id), name: row.name, slug: row.slug, otherSlug: row.other_slug || row.slug };
}

export async function alternateHref(pathname: string) {
  if (isStaticExport) return (await staticCatalog()).alternateHref(pathname);
  const current: Locale = pathname.startsWith("/hu") ? "hu" : "sr";
  const target = otherLocale(current);
  const product = pathname.match(/^\/(?:sr|hu)\/[^/]+\/(?:proizvod|termek)\/(\d+)/);
  if (product) {
    const id = Number(product[1]);
    const row = await one<{ slug: string }>(
      `SELECT slug FROM product_translations WHERE product_id = $1 AND locale = $2`,
      [id, target],
    );
    return row ? productPath(target, row.slug, id) : `/${target}`;
  }
  const category = pathname.match(/^\/(?:sr|hu)\/[^/]+\/(?:proizvodi|termekek)\/(\d+)/);
  if (category) {
    const id = Number(category[1]);
    const found = await getCategory(target, id);
    return found ? categoryPath(target, found.slug, id) : `/${target}`;
  }
  const brand = pathname.match(/^\/(?:sr|hu)\/[^/]+\/marka\/(\d+)/);
  if (brand) {
    const id = Number(brand[1]);
    const found = await getBrand(target, id);
    if (!found) return `/${target}`;
    return `/${target}/${found.slug}/marka/${id}`;
  }
  const store = pathname.match(/^\/(?:sr|hu)\/(?:nase-prodavnice|uzleteink)\/([^/]+)/);
  if (store) {
    const key = storeKeyFromSlug(store[1]) as StoreKey | null;
    if (key) return storePath(target, key);
  }
  return swapStatic(pathname, target) || `/${target}`;
}
