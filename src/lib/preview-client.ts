import type { Product } from "@/lib/catalog";
import { fold } from "@/lib/fold";
import type { Locale } from "@/lib/i18n";
import indexJson from "@/lib/preview-index.json";
import { brandPath, categoryPath, paths, productPath, swapStatic } from "@/lib/paths";

type Localized = { sr: string; hu: string };

export type PreviewProduct = {
  id: number;
  sku: string;
  price: number;
  orderable: boolean;
  isNew: boolean;
  image: string | null;
  name: Localized;
  slug: Localized;
};

type PreviewCategory = { id: number; slug: Localized };
type PreviewBrand = { id: number; slug: Localized };

const index = indexJson as {
  products: PreviewProduct[];
  categories: PreviewCategory[];
  brands: PreviewBrand[];
};

const productsById = new Map(index.products.map((product) => [product.id, product]));
const categoriesById = new Map(index.categories.map((category) => [category.id, category]));
const brandsById = new Map(index.brands.map((brand) => [brand.id, brand]));

function text(value: Localized, locale: Locale) {
  return value[locale] || value.sr;
}

export function previewProduct(id: number) {
  return productsById.get(id) || null;
}

export function previewAsProduct(product: PreviewProduct, locale: Locale): Product {
  return {
    id: product.id,
    sku: product.sku,
    name: text(product.name, locale),
    slug: text(product.slug, locale),
    priceGross: product.price,
    priceNet: product.price,
    vatRate: 20,
    oldPrice: null,
    imageUrl: product.image,
    imageKey: null,
    isNew: product.isNew,
    orderable: product.orderable,
    stockQty: product.orderable ? 1 : 0,
    unitCode: "",
    unitName: "",
    description: "",
    brandName: null,
    brandSlug: null,
    brandId: null,
  };
}

export function searchHits(locale: Locale, query: string) {
  const folded = fold(query.trim());
  const raw = query.trim().toLowerCase();
  if (folded.length < 2 && raw.length < 2) return [];
  const hits: Array<{ id: number; name: string; slug: string; priceGross: number; imageUrl: string | null; imageKey: null }> = [];
  for (const product of index.products) {
    const name = text(product.name, locale);
    if (!fold(name).includes(folded) && !product.sku.toLowerCase().includes(raw)) continue;
    hits.push({
      id: product.id,
      name,
      slug: text(product.slug, locale),
      priceGross: product.price,
      imageUrl: product.image,
      imageKey: null,
    });
    if (hits.length >= 8) break;
  }
  return hits;
}

export function searchPreviewProducts(locale: Locale, query: string) {
  const folded = fold(query.trim());
  const raw = query.trim().toLowerCase();
  if (!folded && !raw) return [];
  const hits: Product[] = [];
  for (const product of index.products) {
    const name = text(product.name, locale);
    if (!fold(name).includes(folded) && !product.sku.toLowerCase().includes(raw)) continue;
    hits.push(previewAsProduct(product, locale));
    if (hits.length >= 48) break;
  }
  return hits;
}

export function previewProductsByIds(locale: Locale, ids: number[]) {
  return ids
    .map((id) => productsById.get(id))
    .filter((product): product is PreviewProduct => Boolean(product))
    .map((product) => previewAsProduct(product, locale));
}

export function previewAlternate(pathname: string, locale: Locale) {
  const base = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "");
  let path = pathname.split("?")[0];
  if (base && (path === base || path.startsWith(`${base}/`))) path = path.slice(base.length) || "/";
  path = path.replace(/\/$/, "") || "/";
  const parts = path.split("/").filter(Boolean);
  const current: Locale = parts[0] === "hu" || parts[0] === "sr" ? parts[0] : locale;
  const other: Locale = current === "sr" ? "hu" : "sr";
  const rest = parts[0] === current ? parts.slice(1) : parts;

  const productAt = rest.indexOf("proizvod") >= 0 ? rest.indexOf("proizvod") : rest.indexOf("termek");
  if (productAt >= 0 && rest[productAt + 1]) {
    const product = productsById.get(Number(rest[productAt + 1]));
    if (product) return productPath(other, text(product.slug, other), product.id);
  }

  const categoryAt = rest.indexOf("proizvodi") >= 0 ? rest.indexOf("proizvodi") : rest.indexOf("termekek");
  if (categoryAt >= 0 && (rest[categoryAt + 1] === "novo" || rest[categoryAt + 1] === "uj")) {
    return paths.newProducts[other];
  }
  if (categoryAt >= 0 && rest[categoryAt + 1]) {
    const category = categoriesById.get(Number(rest[categoryAt + 1]));
    if (category) return categoryPath(other, text(category.slug, other), category.id);
  }

  const brandAt = rest.indexOf("marka");
  if (brandAt >= 0 && rest[brandAt + 1]) {
    const brand = brandsById.get(Number(rest[brandAt + 1]));
    if (brand) return brandPath(other, text(brand.slug, other), brand.id);
  }

  return swapStatic(`/${current}/${rest.join("/")}`, other) || `/${other}`;
}
