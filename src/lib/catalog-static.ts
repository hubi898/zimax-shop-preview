import fs from "node:fs";
import path from "node:path";
import type { BrandLink, CategoryNode, Crumb, HomeRail, ListingFilters, Product } from "@/lib/catalog";
import { fold } from "@/lib/fold";
import type { Locale } from "@/lib/i18n";
import { categoryPath, otherLocale, productPath, storeKeyFromSlug, storePath, swapStatic } from "@/lib/paths";

type Translation = { name?: string; slug?: string; description?: string };

type RawProduct = {
  id: number;
  sku: string;
  priceGross: number;
  priceNet: number;
  vatRate: number;
  oldPrice?: number | null;
  unitCode?: string;
  unitName?: { sr?: string; hu?: string };
  stockQty?: number;
  orderable?: boolean;
  visible?: boolean;
  isNew?: boolean;
  brandId?: number | null;
  imageUrl?: string | null;
  categoryIds?: number[];
  translations: { sr?: Translation; hu?: Translation };
};

type RawCategory = {
  id: number;
  parent_id: number | null;
  position: number;
  imageUrl?: string | null;
  imageWidth?: number | null;
  imageHeight?: number | null;
  translations: { sr?: Translation; hu?: Translation };
};

type RawBrand = {
  id: number;
  translations: { sr?: Translation; hu?: Translation };
};

type CatalogData = {
  products: RawProduct[];
  categories: RawCategory[];
  brands: RawBrand[];
  categoryById: Map<number, RawCategory>;
  brandById: Map<number, RawBrand>;
  productById: Map<number, RawProduct>;
  byCategory: Map<number, RawProduct[]>;
  children: Map<number, number[]>;
};

let cached: CatalogData | null = null;

function translation(entity: { translations: { sr?: Translation; hu?: Translation } }, locale: Locale) {
  return entity.translations[locale] || entity.translations[locale === "sr" ? "hu" : "sr"] || {};
}

export function loadCatalog(): CatalogData {
  if (cached) return cached;
  const file = path.join(process.cwd(), "data", "catalog.json");
  const raw = JSON.parse(fs.readFileSync(file, "utf8")) as {
    products: RawProduct[];
    categories: RawCategory[];
    brands: RawBrand[];
  };
  const categoryById = new Map(raw.categories.map((category) => [category.id, category]));
  const brandById = new Map(raw.brands.map((brand) => [brand.id, brand]));
  const productById = new Map<number, RawProduct>();
  const byCategory = new Map<number, RawProduct[]>();
  for (const product of raw.products) {
    productById.set(product.id, product);
    if (product.visible === false) continue;
    for (const categoryId of product.categoryIds || []) {
      const list = byCategory.get(categoryId);
      if (list) list.push(product);
      else byCategory.set(categoryId, [product]);
    }
  }
  const children = new Map<number, number[]>();
  for (const category of raw.categories) {
    if (!category.parent_id) continue;
    const list = children.get(category.parent_id);
    if (list) list.push(category.id);
    else children.set(category.parent_id, [category.id]);
  }
  cached = {
    products: raw.products,
    categories: raw.categories,
    brands: raw.brands,
    categoryById,
    brandById,
    productById,
    byCategory,
    children,
  };
  return cached;
}

function toProduct(product: RawProduct, locale: Locale): Product {
  const data = loadCatalog();
  const tr = translation(product, locale);
  const brand = product.brandId ? data.brandById.get(product.brandId) : undefined;
  const brandTr = brand ? translation(brand, locale) : null;
  return {
    id: product.id,
    sku: product.sku,
    name: tr.name || "",
    slug: tr.slug || "",
    priceGross: Number(product.priceGross) || 0,
    priceNet: Number(product.priceNet) || 0,
    vatRate: Number(product.vatRate) || 0,
    oldPrice: product.oldPrice ? Number(product.oldPrice) : null,
    imageUrl: product.imageUrl || null,
    imageKey: null,
    isNew: Boolean(product.isNew),
    orderable: Boolean(product.orderable),
    stockQty: Number(product.stockQty) || 0,
    unitCode: product.unitCode || "",
    unitName: product.unitName?.[locale] || product.unitName?.sr || "",
    description: tr.description || "",
    brandName: brandTr?.name || null,
    brandSlug: brandTr?.slug || null,
    brandId: product.brandId ? Number(product.brandId) : null,
  };
}

function treeIds(root: number) {
  const data = loadCatalog();
  const ids: number[] = [];
  const stack = [root];
  const seen = new Set<number>();
  while (stack.length) {
    const id = stack.pop() as number;
    if (seen.has(id)) continue;
    seen.add(id);
    ids.push(id);
    for (const child of data.children.get(id) || []) stack.push(child);
  }
  return ids;
}

function productsInCategory(root: number) {
  const data = loadCatalog();
  const seen = new Set<number>();
  const products: RawProduct[] = [];
  for (const id of treeIds(root)) {
    for (const product of data.byCategory.get(id) || []) {
      if (seen.has(product.id) || product.visible === false) continue;
      seen.add(product.id);
      products.push(product);
    }
  }
  return products;
}

function nameOf(product: RawProduct, locale: Locale) {
  return translation(product, locale).name || "";
}

function compareProducts(locale: Locale, sort: string | undefined) {
  return (a: RawProduct, b: RawProduct) => {
    const an = nameOf(a, locale);
    const bn = nameOf(b, locale);
    switch (sort) {
      case "name_asc":
        return an.localeCompare(bn, locale);
      case "name_desc":
        return bn.localeCompare(an, locale);
      case "newest":
        return b.id - a.id;
      case "price_asc":
        return a.priceGross - b.priceGross || an.localeCompare(bn, locale);
      case "price_desc":
        return b.priceGross - a.priceGross || an.localeCompare(bn, locale);
      case "sku_asc":
        return a.sku.localeCompare(b.sku);
      case "sku_desc":
        return b.sku.localeCompare(a.sku);
      default:
        return Number(b.isNew) - Number(a.isNew) || an.localeCompare(bn, locale);
    }
  };
}

export async function getCategoryTree(locale: Locale): Promise<CategoryNode[]> {
  const data = loadCatalog();
  const nodes = new Map<number, CategoryNode>();
  for (const category of data.categories) {
    const tr = translation(category, locale);
    if (!tr.name || !tr.slug) continue;
    nodes.set(category.id, {
      id: category.id,
      name: tr.name,
      slug: tr.slug,
      parentId: category.parent_id ? Number(category.parent_id) : null,
      position: Number(category.position) || 0,
      imageUrl: category.imageUrl || null,
      imageWidth: category.imageWidth ? Number(category.imageWidth) : null,
      imageHeight: category.imageHeight ? Number(category.imageHeight) : null,
      rootId: category.id,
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
  const stamp = (list: CategoryNode[], rootId?: number) => {
    for (const node of list) {
      const root = rootId ?? node.id;
      node.rootId = root;
      stamp(node.children, root);
    }
  };
  stamp(roots);
  return roots;
}

export async function getCategory(locale: Locale, id: number) {
  const category = loadCatalog().categoryById.get(id);
  if (!category) return null;
  const tr = translation(category, locale);
  const other = translation(category, otherLocale(locale));
  if (!tr.name || !tr.slug) return null;
  return {
    id: category.id,
    name: tr.name,
    slug: tr.slug,
    otherName: other.name || tr.name,
    otherSlug: other.slug || tr.slug,
  };
}

export async function categoryChain(locale: Locale, id: number): Promise<Crumb[]> {
  const data = loadCatalog();
  const chain: RawCategory[] = [];
  let current = data.categoryById.get(id);
  let guard = 0;
  while (current && guard < 8) {
    chain.push(current);
    current = current.parent_id ? data.categoryById.get(current.parent_id) : undefined;
    guard += 1;
  }
  chain.reverse();
  return chain.flatMap((category) => {
    const tr = translation(category, locale);
    if (!tr.name || !tr.slug) return [];
    return [{ href: categoryPath(locale, tr.slug, category.id), label: tr.name }];
  });
}

export async function listProducts(locale: Locale, categoryId: number | null, filters: ListingFilters) {
  const data = loadCatalog();
  const cap = 10000;
  const limit = Math.min(Math.max(filters.limit || cap, 1), cap);
  const page = Math.max(filters.page || 1, 1);
  let rows = categoryId ? productsInCategory(categoryId) : data.products.filter((product) => product.visible !== false);
  if (filters.onlyNew) rows = rows.filter((product) => product.isNew);
  if (filters.brandId) rows = rows.filter((product) => product.brandId === filters.brandId);
  if (filters.brands && filters.brands.length) {
    const allowed = new Set(filters.brands);
    rows = rows.filter((product) => product.brandId && allowed.has(product.brandId));
  }
  if (typeof filters.min === "number" && Number.isFinite(filters.min)) rows = rows.filter((product) => product.priceGross >= filters.min!);
  if (typeof filters.max === "number" && Number.isFinite(filters.max)) rows = rows.filter((product) => product.priceGross <= filters.max!);
  rows = [...rows].sort(compareProducts(locale, filters.sort));
  const total = rows.length;
  const slice = rows.slice((page - 1) * limit, page * limit);
  return {
    products: slice.map((product) => toProduct(product, locale)),
    total,
    page,
    limit,
    pages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getFacets(locale: Locale, categoryId: number) {
  const data = loadCatalog();
  const rows = productsInCategory(categoryId);
  let min = 0;
  let max = 0;
  const counts = new Map<number, number>();
  for (const product of rows) {
    if (!min || product.priceGross < min) min = product.priceGross;
    if (product.priceGross > max) max = product.priceGross;
    if (product.brandId) counts.set(product.brandId, (counts.get(product.brandId) || 0) + 1);
  }
  const brands = [...counts.entries()]
    .flatMap(([id, total]) => {
      const brand = data.brandById.get(id);
      const name = brand ? translation(brand, locale).name : "";
      if (!name) return [];
      return [{ id, name, total }];
    })
    .sort((a, b) => a.name.localeCompare(b.name, locale));
  return { min: Math.floor(min), max: Math.ceil(max), brands };
}

export async function getNewProducts(locale: Locale, limit = 8) {
  return loadCatalog()
    .products.filter((product) => product.visible !== false && product.isNew)
    .sort((a, b) => a.id - b.id)
    .slice(0, limit)
    .map((product) => toProduct(product, locale));
}

export async function getDealProducts(locale: Locale, limit = 12) {
  return loadCatalog()
    .products.filter((product) => product.visible !== false && product.oldPrice && product.oldPrice > product.priceGross)
    .sort((a, b) => (b.oldPrice || 0) - b.priceGross - ((a.oldPrice || 0) - a.priceGross))
    .slice(0, limit)
    .map((product) => toProduct(product, locale));
}

export async function getHomeRails(locale: Locale, rails = 4, limit = 12): Promise<HomeRail[]> {
  const tree = await getCategoryTree(locale);
  return tree
    .map((node) => ({ node, total: productsInCategory(node.id).length }))
    .filter((row) => row.total > 0)
    .sort((a, b) => b.total - a.total || a.node.position - b.node.position)
    .slice(0, rails)
    .map(({ node }) => ({
      id: node.id,
      name: node.name,
      slug: node.slug,
      products: productsInCategory(node.id)
        .sort((a, b) => Number(b.isNew) - Number(a.isNew) || b.id - a.id)
        .slice(0, limit)
        .map((product) => toProduct(product, locale)),
    }));
}

export async function getTopBrands(locale: Locale, limit = 16): Promise<BrandLink[]> {
  const counts = new Map<number, number>();
  for (const product of loadCatalog().products) {
    if (product.visible === false || !product.brandId) continue;
    counts.set(product.brandId, (counts.get(product.brandId) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .flatMap(([id]) => {
      const brand = loadCatalog().brandById.get(id);
      const tr = brand ? translation(brand, locale) : null;
      if (!tr?.name || !tr.slug) return [];
      return [{ id, name: tr.name, slug: tr.slug }];
    });
}

export async function getProduct(locale: Locale, id: number) {
  const product = loadCatalog().productById.get(id);
  if (!product || product.visible === false) return null;
  const other = translation(product, otherLocale(locale));
  const mapped = toProduct(product, locale);
  const categories = (product.categoryIds || []).flatMap((categoryId) => {
    const category = loadCatalog().categoryById.get(categoryId);
    if (!category) return [];
    const tr = translation(category, locale);
    if (!tr.name || !tr.slug) return [];
    return [{ id: category.id, name: tr.name, slug: tr.slug }];
  });
  return { product: mapped, otherSlug: other.slug || mapped.slug, categories };
}

export async function getSimilar(locale: Locale, productId: number, categoryIds: number[]) {
  if (!categoryIds.length) return [];
  const data = loadCatalog();
  const pool = new Map<number, RawProduct>();
  for (const categoryId of categoryIds) {
    for (const product of data.byCategory.get(categoryId) || []) {
      if (product.id !== productId && product.visible !== false) pool.set(product.id, product);
    }
  }
  return [...pool.values()]
    .sort((a, b) => Number(b.isNew) - Number(a.isNew) || b.id - a.id)
    .slice(0, 8)
    .map((product) => toProduct(product, locale));
}

export async function searchProducts(locale: Locale, query: string, limit = 24) {
  const folded = fold(query.trim());
  const raw = query.trim().toLowerCase();
  const rows = loadCatalog()
    .products.filter((product) => {
      if (product.visible === false) return false;
      const name = nameOf(product, locale);
      return fold(name).includes(folded) || name.toLowerCase().includes(raw) || product.sku.toLowerCase().includes(folded);
    })
    .sort((a, b) => {
      const aExact = a.sku.toLowerCase() === raw ? 0 : 1;
      const bExact = b.sku.toLowerCase() === raw ? 0 : 1;
      if (aExact !== bExact) return aExact - bExact;
      return nameOf(a, locale).localeCompare(nameOf(b, locale), locale);
    })
    .slice(0, limit);
  return rows.map((product) => toProduct(product, locale));
}

export async function getProductsByIds(locale: Locale, ids: number[]) {
  const data = loadCatalog();
  return ids.flatMap((id) => {
    const product = data.productById.get(id);
    if (!product || product.visible === false) return [];
    return [toProduct(product, locale)];
  });
}

export async function getBrand(locale: Locale, id: number) {
  const brand = loadCatalog().brandById.get(id);
  if (!brand) return null;
  const tr = translation(brand, locale);
  const other = translation(brand, otherLocale(locale));
  if (!tr.name || !tr.slug) return null;
  return { id: brand.id, name: tr.name, slug: tr.slug, otherSlug: other.slug || tr.slug };
}

export async function alternateHref(pathname: string) {
  const current: Locale = pathname.startsWith("/hu") ? "hu" : "sr";
  const target = otherLocale(current);
  const product = pathname.match(/^\/(?:sr|hu)\/[^/]+\/(?:proizvod|termek)\/(\d+)/);
  if (product) {
    const id = Number(product[1]);
    const found = await getProduct(target, id);
    return found ? productPath(target, found.product.slug, id) : `/${target}`;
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
    return found ? `/${target}/${found.slug}/marka/${id}` : `/${target}`;
  }
  const store = pathname.match(/^\/(?:sr|hu)\/(?:nase-prodavnice|uzleteink)\/([^/]+)/);
  if (store) {
    const key = storeKeyFromSlug(store[1]);
    if (key) return storePath(target, key);
  }
  return swapStatic(pathname, target) || `/${target}`;
}
