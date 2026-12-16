import type { Locale } from "@/lib/i18n";

export type PublicPath = { sr: string; hu: string };

export const paths = {
  home: { sr: "/sr", hu: "/hu" },
  cart: { sr: "/sr/korpa", hu: "/hu/kosar" },
  contact: { sr: "/sr/kontakt", hu: "/hu/kapcsolat" },
  search: { sr: "/sr/pretraga", hu: "/hu/kereses" },
  checkout: { sr: "/sr/porudzbina", hu: "/hu/megrendeles" },
  thanks: { sr: "/sr/porudzbina/hvala", hu: "/hu/megrendeles/hvala" },
  wish: { sr: "/sr/lista-zelja", hu: "/hu/kivansaglista" },
  compare: { sr: "/sr/uporedjivanje", hu: "/hu/osszehasonlitas" },
  stores: { sr: "/sr/nase-prodavnice", hu: "/hu/uzleteink" },
  news: { sr: "/sr/novosti", hu: "/hu/hirek" },
  newProducts: { sr: "/sr/proizvodi/novo", hu: "/hu/termekek/uj" },
  delivery: { sr: "/sr/isporuka", hu: "/hu/kiszallitas" },
  complaints: { sr: "/sr/reklamacije", hu: "/hu/reklamacio" },
  howTo: { sr: "/sr/kako-naruciti", hu: "/hu/hogyan-rendeljek" },
  withdrawal: { sr: "/sr/odustajanje", hu: "/hu/elallas" },
  privacy: { sr: "/sr/zastita-privatnosti", hu: "/hu/adatvedelmi-nyilatkozat" },
  terms: { sr: "/sr/opsti-uslovi", hu: "/hu/aszf" },
  personal: { sr: "/sr/upravljanje-licnim-podacima", hu: "/hu/szemelyes-adatok" },
  catalogs: { sr: "/sr/katalozi", hu: "/hu/katalogusok" },
  galleries: { sr: "/sr/galerije", hu: "/hu/galeriak" },
} satisfies Record<string, PublicPath>;

export const stores = {
  kanjiza: { sr: "kanjiza", hu: "magyarkanizsa", srName: "Kanjiža", huName: "Magyarkanizsa" },
  senta: { sr: "senta", hu: "zenta", srName: "Senta", huName: "Zenta" },
  ada: { sr: "ada", hu: "ada", srName: "Ada", huName: "Ada" },
} as const;

export type StoreKey = keyof typeof stores;

export function localeOf(value: string): Locale {
  return value === "hu" ? "hu" : "sr";
}

export function otherLocale(locale: Locale): Locale {
  return locale === "sr" ? "hu" : "sr";
}

export function productPath(locale: Locale, slug: string, id: number) {
  return locale === "hu" ? `/hu/${slug}/termek/${id}` : `/sr/${slug}/proizvod/${id}`;
}

export function categoryPath(locale: Locale, slug: string, id: number) {
  return locale === "hu" ? `/hu/${slug}/termekek/${id}` : `/sr/${slug}/proizvodi/${id}`;
}

export function brandPath(locale: Locale, slug: string, id: number) {
  return `/${locale}/${slug}/marka/${id}`;
}

export function storePath(locale: Locale, key: StoreKey) {
  const slug = stores[key][locale];
  return `${paths.stores[locale]}/${slug}`;
}

export function storeKeyFromSlug(slug: string): StoreKey | null {
  for (const [key, names] of Object.entries(stores) as Array<[StoreKey, (typeof stores)[StoreKey]]>) {
    if (names.sr === slug || names.hu === slug) return key;
  }
  return null;
}

export function swapStatic(pathname: string, target: Locale) {
  const clean = pathname.split("?")[0].replace(/\.html$/, "").replace(/\/$/, "") || "/";
  for (const pair of Object.values(paths)) {
    if (pair.sr === clean || pair.hu === clean) return pair[target];
  }
  const store = clean.match(/^\/(sr|hu)\/(?:nase-prodavnice|uzleteink)\/([^/]+)$/);
  if (store) {
    const key = storeKeyFromSlug(store[2]);
    if (key) return storePath(target, key);
  }
  return null;
}

export function withQuery(pathname: string, current: Record<string, string>, patch: Record<string, string | null>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(current)) {
    if (value) params.set(key, value);
  }
  for (const [key, value] of Object.entries(patch)) {
    if (!value) params.delete(key);
    else params.set(key, value);
  }
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}
