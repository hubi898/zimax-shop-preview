import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ShopProvider } from "@/components/ShopProvider";
import { alternateHref, getCategoryTree } from "@/lib/catalog";
import { t } from "@/lib/i18n";
import { localeOf } from "@/lib/paths";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  if (process.env.STATIC_EXPORT !== "1") return [];
  return [{ locale: "sr" }, { locale: "hu" }];
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  if (raw !== "sr" && raw !== "hu") notFound();
  const locale = localeOf(raw);
  const copy = t(locale);
  const categories = await getCategoryTree(locale);
  const pathname = (await headers()).get("x-pathname") || `/${locale}`;
  const alternate = await alternateHref(pathname);

  return (
    <ShopProvider locale={locale}>
      <Header locale={locale} copy={copy} categories={categories} alternate={alternate} />
      <main>{children}</main>
      <Footer locale={locale} copy={copy} />
    </ShopProvider>
  );
}
