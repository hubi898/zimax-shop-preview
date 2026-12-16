import { Listing } from "@/components/Listing";
import { PreviewSearch } from "@/components/PreviewSearch";
import { searchProducts } from "@/lib/catalog";
import { t } from "@/lib/i18n";
import { localeOf, paths } from "@/lib/paths";
import { oneParam } from "@/lib/request";

export default async function SearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = localeOf((await params).locale);
  const copy = t(locale);
  if (process.env.STATIC_EXPORT === "1") {
    return <PreviewSearch locale={locale} copy={copy} />;
  }
  const search = await searchParams;
  const q = oneParam(search.q) || "";
  const products = q.trim() ? await searchProducts(locale, q, 48) : [];
  return (
    <Listing
      locale={locale}
      copy={copy}
      title={q ? `${copy.searchTitle}: ${q}` : copy.searchTitle}
      crumbs={[{ label: copy.searchTitle }]}
      products={products}
      total={products.length}
      page={1}
      pages={1}
      pathname={paths.search[locale]}
      query={{ q }}
      empty={copy.emptySearch}
    />
  );
}
