import { notFound } from "next/navigation";
import { StoreArticle } from "@/components/StoreArticle";
import { storeProfiles } from "@/content/stores";
import { t } from "@/lib/i18n";
import { localeOf, storeKeyFromSlug } from "@/lib/paths";
import { storeParams } from "@/lib/static-params";

export function generateStaticParams({ params }: { params: { locale?: string } }) {
  return storeParams(params);
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; store: string }> }) {
  const { locale: raw, store } = await params;
  const locale = localeOf(raw);
  const key = storeKeyFromSlug(store);
  return { title: key ? storeProfiles[key][locale].title : "Zimax" };
}

export default async function StorePage({ params }: { params: Promise<{ locale: string; store: string }> }) {
  const { locale: raw, store } = await params;
  const locale = localeOf(raw);
  const key = storeKeyFromSlug(store);
  if (!key) notFound();
  const copy = t(locale);
  return <StoreArticle locale={locale} profile={storeProfiles[key]} copy={copy} />;
}
