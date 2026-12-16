import Link from "next/link";
import { BrandStrip } from "@/components/BrandStrip";
import { CategoryTiles } from "@/components/CategoryTiles";
import { Hero } from "@/components/Hero";
import { Icon } from "@/components/Icons";
import { ProductCarousel } from "@/components/ProductCarousel";
import { Reveal } from "@/components/Reveal";
import { getCategoryTree, getDealProducts, getHomeRails, getNewProducts, getTopBrands } from "@/lib/catalog";
import { t } from "@/lib/i18n";
import { categoryPath, localeOf, paths, storePath, stores } from "@/lib/paths";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = localeOf((await params).locale);
  const copy = t(locale);
  const [products, deals, rails, brands, categories] = await Promise.all([
    getNewProducts(locale, 12),
    getDealProducts(locale, 12),
    getHomeRails(locale, 4, 12),
    getTopBrands(locale, 16),
    getCategoryTree(locale),
  ]);
  const storeKeys = ["kanjiza", "ada", "senta"] as const;

  return (
    <>
      <Hero prevLabel={copy.prevSlide} nextLabel={copy.nextSlide} />
      <Reveal>
        <CategoryTiles categories={categories} locale={locale} title={copy.categories} />
      </Reveal>
      <Reveal>
        <ProductCarousel title={copy.newProducts} href={paths.newProducts[locale]} products={products} locale={locale} copy={copy} />
      </Reveal>
      {deals.length ? (
        <Reveal>
          <ProductCarousel title={copy.deals} products={deals} locale={locale} copy={copy} />
        </Reveal>
      ) : null}
      {rails.map((rail) => (
        <Reveal key={rail.id}>
          <ProductCarousel
            title={rail.name}
            href={categoryPath(locale, rail.slug, rail.id)}
            products={rail.products}
            locale={locale}
            copy={copy}
          />
        </Reveal>
      ))}
      <Reveal>
        <BrandStrip brands={brands} locale={locale} title={copy.brandsTitle} />
      </Reveal>
      <Reveal>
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
      </Reveal>
    </>
  );
}
