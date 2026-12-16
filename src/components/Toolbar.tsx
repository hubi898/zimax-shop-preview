"use client";

import { useRouter } from "next/navigation";
import { messages, type Locale } from "@/lib/i18n";
import { withQuery } from "@/lib/paths";

type Copy = { [K in keyof (typeof messages)["sr"]]: string };

const sorts = [
  ["default", "sortDefault"],
  ["name_asc", "sortNameAsc"],
  ["name_desc", "sortNameDesc"],
  ["newest", "sortNewest"],
  ["price_asc", "sortPriceAsc"],
  ["price_desc", "sortPriceDesc"],
  ["sku_asc", "sortSkuAsc"],
  ["sku_desc", "sortSkuDesc"],
] as const;

export function Toolbar({
  copy,
  pathname,
  query,
  total,
}: {
  locale: Locale;
  copy: Copy;
  pathname: string;
  query: Record<string, string>;
  total: number;
}) {
  const router = useRouter();

  function update(key: string, value: string) {
    router.push(withQuery(pathname, query, { [key]: value === "default" || value === "15" ? null : value, page: null }));
  }

  return (
    <div className="toolbar">
      <span className="toolbar__count">
        {total} {copy.productsCount}
      </span>
      <label>
        <span className="sr-only">{copy.sortDefault}</span>
        <select value={query.sort || "default"} onChange={(event) => update("sort", event.target.value)}>
          {sorts.map(([value, label]) => (
            <option key={value} value={value}>
              {copy[label]}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="sr-only">{copy.perPage}</span>
        <select value={query.limit || "15"} onChange={(event) => update("limit", event.target.value)}>
          {[15, 36, 60, 150].map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
