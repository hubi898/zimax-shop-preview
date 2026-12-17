import { notFound, redirect } from "next/navigation";
import { SubcategoryTiles } from "@/components/CategoryTiles";
import { Listing } from "@/components/Listing";
import { categoryChain, findCategory, getCategory, getCategoryTree, getFacets, listProducts } from "@/lib/catalog";
import { t } from "@/lib/i18n";
import { categoryPath, localeOf } from "@/lib/paths";
import { manyParams, numberParam, oneParam, queryRecord } from "@/lib/request";
import { categoryParams } from "@/lib/static-params";

export function generateStaticParams({ params }: { params: { locale?: string } }) {
  return categoryParams(params);
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale: raw, id } = await params;
  const locale = localeOf(raw);
  const category = await getCategory(locale, Number(id));
  return { title: category?.name || "Zimax" };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; slug: string; id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale: raw, slug, id } = await params;
  const locale = localeOf(raw);
  const category = await getCategory(locale, Number(id));
  if (!category) notFound();
  if (slug !== category.slug) redirect(categoryPath(locale, category.slug, category.id));

  const search = await searchParams;
  const query = queryRecord(search);
  const result = await listProducts(locale, category.id, {
    min: numberParam(query.min),
    max: numberParam(query.max),
    brands: manyParams(search.brands).map(Number).filter(Boolean),
    sort: oneParam(search.sort),
    page: numberParam(query.page),
    limit: numberParam(query.limit),
  });
  const facets = await getFacets(locale, category.id);
  const copy = t(locale);
  const chain = await categoryChain(locale, category.id);
  const crumbs = chain.map((crumb, index) => (index === chain.length - 1 ? { label: crumb.label } : crumb));
  const branch = findCategory(await getCategoryTree(locale), category.id);

  return (
    <Listing
      locale={locale}
      copy={copy}
      title={category.name}
      crumbs={crumbs}
      products={result.products}
      total={result.total}
      page={result.page}
      pages={result.pages}
      pathname={categoryPath(locale, category.slug, category.id)}
      query={query}
      facets={facets}
      empty={copy.emptyListing}
      intro={<SubcategoryTiles categories={branch?.children || []} locale={locale} />}
    />
  );
}
