import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { BuyBox } from "@/components/BuyBox";
import { ShareRow } from "@/components/ShareRow";
import { SimilarStrip } from "@/components/SimilarStrip";
import { categoryChain, getProduct, getSimilar } from "@/lib/catalog";
import { formatPrice, t } from "@/lib/i18n";
import { resolveImage } from "@/lib/images";
import { brandPath, localeOf, productPath } from "@/lib/paths";
import { productParams } from "@/lib/static-params";

export function generateStaticParams({ params }: { params: { locale?: string } }) {
  return productParams(params);
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale: raw, id } = await params;
  const found = await getProduct(localeOf(raw), Number(id));
  return { title: found ? `${found.product.name} | ${found.product.sku}` : "Zimax" };
}

export default async function ProductPage({ params }: { params: Promise<{ locale: string; slug: string; id: string }> }) {
  const { locale: raw, slug, id } = await params;
  const locale = localeOf(raw);
  const found = await getProduct(locale, Number(id));
  if (!found) notFound();
  if (slug !== found.product.slug) redirect(productPath(locale, found.product.slug, found.product.id));

  const copy = t(locale);
  const product = found.product;
  const primary = found.categories[0];
  const crumbs = primary ? await categoryChain(locale, primary.id) : [];
  const similar = await getSimilar(locale, product.id, found.categories.map((category) => category.id));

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
      <article className="product">
        <div className="product__gallery">
          <img src={resolveImage(product, "detail")} alt={product.name} />
        </div>
        <div>
          <h1 className="product__title">{product.name}</h1>
          <ShareRow label={copy.share} />
          <p className="product__sku">
            {copy.sku}: {product.sku}
          </p>
          <div className="product__price">
            {product.oldPrice ? <s>{formatPrice(product.oldPrice)}</s> : null}
            {formatPrice(product.priceGross)}
          </div>
          <p className="product__net">
            {copy.net}: {formatPrice(product.priceNet)}
          </p>
          {product.brandName && product.brandSlug && product.brandId ? (
            <p>
              <Link href={brandPath(locale, product.brandSlug, product.brandId)}>{product.brandName}</Link>
            </p>
          ) : null}
          <BuyBox product={product} locale={locale} copy={copy} />
        </div>
      </article>
      <section className="decl">
        <h2>{copy.declaration}</h2>
        <p>{product.sku}</p>
        {product.description ? <p>{product.description}</p> : null}
      </section>
      <SimilarStrip products={similar} locale={locale} copy={copy} />
    </div>
  );
}
