import { loadCatalog } from "@/lib/catalog-static";
import { stores, type StoreKey } from "@/lib/paths";

const locales = ["sr", "hu"] as const;

type Parent = { locale?: string };

function enabled() {
  return process.env.STATIC_EXPORT === "1";
}

function localesFor(parent?: Parent) {
  if (parent?.locale === "sr" || parent?.locale === "hu") return [parent.locale] as const;
  return locales;
}

export function infoParams(slugs: readonly string[], parent?: Parent) {
  if (!enabled()) return [];
  return localesFor(parent).flatMap((locale) => slugs.map((slug) => ({ locale, slug })));
}

export function productParams(parent?: Parent) {
  if (!enabled()) return [];
  const { products } = loadCatalog();
  const params: { locale: string; slug: string; id: string }[] = [];
  for (const locale of localesFor(parent)) {
    for (const product of products) {
      if (product.visible === false) continue;
      const tr = product.translations[locale] || product.translations.sr;
      if (!tr?.slug || tr.slug.includes("/")) continue;
      params.push({ locale, slug: tr.slug, id: String(product.id) });
    }
  }
  return params;
}

export function categoryParams(parent?: Parent) {
  if (!enabled()) return [];
  const { categories } = loadCatalog();
  const params: { locale: string; slug: string; id: string }[] = [];
  for (const locale of localesFor(parent)) {
    for (const category of categories) {
      const tr = category.translations[locale] || category.translations.sr;
      if (!tr?.name || !tr.slug || tr.slug.includes("/")) continue;
      params.push({ locale, slug: tr.slug, id: String(category.id) });
    }
  }
  return params;
}

export function brandParams(parent?: Parent) {
  if (!enabled()) return [];
  const { brands } = loadCatalog();
  const params: { locale: string; slug: string; id: string }[] = [];
  for (const locale of localesFor(parent)) {
    for (const brand of brands) {
      const tr = brand.translations[locale] || brand.translations.sr;
      if (!tr?.name || !tr.slug || tr.slug.includes("/")) continue;
      params.push({ locale, slug: tr.slug, id: String(brand.id) });
    }
  }
  return params;
}

export function storeParams(parent?: Parent) {
  if (!enabled()) return [];
  return localesFor(parent).flatMap((locale) =>
    (Object.keys(stores) as StoreKey[]).map((key) => ({ locale, store: stores[key][locale] })),
  );
}
