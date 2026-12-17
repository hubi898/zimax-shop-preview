import Link from "next/link";
import type { ReactNode } from "react";
import { ProductGrid } from "@/components/ProductCard";
import { Toolbar } from "@/components/Toolbar";
import type { Product } from "@/lib/catalog";
import { messages, type Locale } from "@/lib/i18n";
import { withQuery } from "@/lib/paths";

type Copy = { [K in keyof (typeof messages)["sr"]]: string };

export type Facets = {
  min: number;
  max: number;
  brands: Array<{ id: number; name: string; total: number }>;
};

export function Listing({
  locale,
  copy,
  title,
  crumbs,
  products,
  total,
  page,
  pages,
  pathname,
  query,
  facets,
  empty,
  intro,
}: {
  locale: Locale;
  copy: Copy;
  title: string;
  crumbs: Array<{ href?: string; label: string }>;
  products: Product[];
  total: number;
  page: number;
  pages: number;
  pathname: string;
  query: Record<string, string>;
  facets?: Facets | null;
  empty: string;
  intro?: ReactNode;
}) {
  const selected = new Set((query.brands || "").split(",").filter(Boolean));
  return (
    <div className="wrap page-block">
      <nav className="crumbs">
        <Link href={`/${locale}`}>{copy.home}</Link>
        {crumbs.map((crumb) => (
          <span key={crumb.label}>
            <span aria-hidden="true"> / </span>
            {crumb.href ? <Link href={crumb.href}>{crumb.label}</Link> : crumb.label}
          </span>
        ))}
      </nav>
      <h1 className="page-title">{title}</h1>
      {intro}
      <div className={facets ? "catalog" : "catalog catalog--plain"}>
        {facets ? (
          <>
            <input id="filters-open" className="filters-check" type="checkbox" />
            <label className="filters-launch" htmlFor="filters-open">
              {copy.filters}
            </label>
            <aside className="filters">
              <form method="get">
                <input type="hidden" name="sort" value={query.sort || "default"} />
                <input type="hidden" name="limit" value={query.limit || "15"} />
                <div className="filter">
                  <h2>{copy.price}</h2>
                  <div className="price-line">
                    <span>
                      {copy.price}: {query.min || 0} RSD – {query.max || facets.max} RSD
                    </span>
                  </div>
                  <input type="hidden" name="min" value={query.min || 0} />
                  <input type="range" name="max" min={0} max={facets.max} defaultValue={query.max || facets.max} />
                </div>
                {facets.brands.length > 0 ? (
                  <div className="filter">
                    <h2>{copy.manufacturer}</h2>
                    <ul>
                      {facets.brands.map((brand) => (
                        <li key={brand.id}>
                          <label className="check check--light">
                            <input type="checkbox" name="brands" value={brand.id} defaultChecked={selected.has(String(brand.id))} />
                            <span>
                              {brand.name} ({brand.total})
                            </span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                <div className="filters__actions">
                  <button className="btn btn--mute" type="submit">
                    {copy.filter}
                  </button>
                  <Link className="btn btn--ghost" href={pathname}>
                    {copy.reset}
                  </Link>
                </div>
              </form>
            </aside>
          </>
        ) : null}
        <div>
          <Toolbar locale={locale} copy={copy} pathname={pathname} query={query} total={total} />
          {products.length === 0 ? <p className="empty">{empty}</p> : <ProductGrid products={products} locale={locale} copy={copy} />}
          {pages > 1 ? (
            <nav className="pager">
              {Array.from({ length: pages }, (_, index) => index + 1)
                .filter((number) => number === 1 || number === pages || Math.abs(number - page) <= 2)
                .map((number, index, list) => {
                  const gap = index > 0 && number - list[index - 1] > 1;
                  return (
                    <span key={number}>
                      {gap ? <span className="pager__gap">…</span> : null}
                      {number === page ? (
                        <span className="is-current">{number}</span>
                      ) : (
                        <Link href={withQuery(pathname, query, { page: number === 1 ? null : String(number) })}>{number}</Link>
                      )}
                    </span>
                  );
                })}
            </nav>
          ) : null}
        </div>
      </div>
    </div>
  );
}
