"use client";

import { useEffect, useState } from "react";
import { Listing } from "@/components/Listing";
import type { Product } from "@/lib/catalog";
import { messages, type Locale } from "@/lib/i18n";
import { paths } from "@/lib/paths";
import { searchPreviewProducts } from "@/lib/preview-client";

type Copy = { [K in keyof (typeof messages)["sr"]]: string };

export function PreviewSearch({ locale, copy }: { locale: Locale; copy: Copy }) {
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get("q") || "";
    setQuery(value);
    setProducts(value.trim() ? searchPreviewProducts(locale, value) : []);
  }, [locale]);

  return (
    <Listing
      locale={locale}
      copy={copy}
      title={query ? `${copy.searchTitle}: ${query}` : copy.searchTitle}
      crumbs={[{ label: copy.searchTitle }]}
      products={products}
      total={products.length}
      page={1}
      pages={1}
      pathname={paths.search[locale]}
      query={query ? { q: query } : {}}
      empty={copy.emptySearch}
    />
  );
}
