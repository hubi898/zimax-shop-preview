import { notFound, redirect } from "next/navigation";
import { Listing } from "@/components/Listing";
import { getBrand, listProducts } from "@/lib/catalog";
import { t } from "@/lib/i18n";
import { brandPath, localeOf } from "@/lib/paths";
import { numberParam, oneParam, queryRecord } from "@/lib/request";
import { brandParams } from "@/lib/static-params";

export function generateStaticParams({ params }: { params: { locale?: string } }) {
  return brandParams(params);
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale: raw, id } = await params;
  const brand = await getBrand(localeOf(raw), Number(id));
  return { title: brand?.name || "Zimax" };
}

export default async function BrandPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; slug: string; id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale: raw, slug, id } = await params;
  const locale = localeOf(raw);
  const brand = await getBrand(locale, Number(id));
  if (!brand) notFound();
  if (slug !== brand.slug) redirect(brandPath(locale, brand.slug, brand.id));
  const search = await searchParams;
  const query = queryRecord(search);
  const copy = t(locale);
  const result = await listProducts(locale, null, {
    brandId: brand.id,
    sort: oneParam(search.sort),
    page: numberParam(query.page),
    limit: numberParam(query.limit),
  });
  return (
    <Listing
      locale={locale}
      copy={copy}
      title={brand.name}
      crumbs={[{ label: brand.name }]}
      products={result.products}
      total={result.total}
      page={result.page}
      pages={result.pages}
      pathname={brandPath(locale, brand.slug, brand.id)}
      query={query}
      empty={copy.emptyListing}
    />
  );
}
