import Link from "next/link";
import { Hero } from "@/components/Hero";
import { Icon } from "@/components/Icons";
import { ProductCard } from "@/components/ProductCard";
import { getNewProducts } from "@/lib/catalog";
import { t } from "@/lib/i18n";
import { localeOf, paths, storePath, stores } from "@/lib/paths";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = localeOf((await params).locale);
  const copy = t(locale);
  const products = await getNewProducts(locale, 8);
  const storeKeys = ["kanjiza", "ada", "senta"] as const;

  return (
    <>
      <Hero />
      <section className="wrap">
        <div className="section-head">
          <h2>
            <span>{copy.newProducts}</span>
          </h2>
          <Link href={paths.newProducts[locale]}>{copy.showAll}</Link>
        </div>
        <div className="grid grid--home">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} locale={locale} copy={copy} />
          ))}
        </div>
      </section>
      <section>
        <div className="stores-head">
          <Icon name="bag" size={42} />
          <h2>{copy.storesTitle}</h2>
          <p>{copy.storesSubtitle}</p>
        </div>
        <div className="wrap stores-grid">
          {storeKeys.map((key) => (
            <Link key={key} className="store-card" href={storePath(locale, key)}>
              <Icon name="bag" size={28} />
              <strong>{locale === "hu" ? stores[key].huName : stores[key].srName}</strong>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
