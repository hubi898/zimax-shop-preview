import { Listing } from "@/components/Listing";
import { listProducts } from "@/lib/catalog";
import { t } from "@/lib/i18n";
import { localeOf, paths } from "@/lib/paths";
import { numberParam, oneParam, queryRecord } from "@/lib/request";

export default async function NewProductsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = localeOf((await params).locale);
  const search = await searchParams;
  const query = queryRecord(search);
  const copy = t(locale);
  const result = await listProducts(locale, null, {
    onlyNew: true,
    sort: oneParam(search.sort) || "newest",
    page: numberParam(query.page),
    limit: numberParam(query.limit) || (process.env.STATIC_EXPORT === "1" ? 500 : 15),
  });
  return (
    <Listing
      locale={locale}
      copy={copy}
      title={copy.newProducts}
      crumbs={[{ label: copy.newProducts }]}
      products={result.products}
      total={result.total}
      page={result.page}
      pages={result.pages}
      pathname={paths.newProducts[locale]}
      query={query}
      empty={copy.emptyListing}
    />
  );
}
