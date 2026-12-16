"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/Icons";
import { useShop } from "@/components/ShopProvider";
import type { Product } from "@/lib/catalog";
import { formatPrice, messages, type Locale } from "@/lib/i18n";
import { resolveImage } from "@/lib/images";
import { paths, productPath } from "@/lib/paths";

type Copy = { [K in keyof (typeof messages)["sr"]]: string };

export function ProductCard({ product, locale, copy }: { product: Product; locale: Locale; copy: Copy }) {
  const shop = useShop();
  const [added, setAdded] = useState(false);
  const wished = shop.wish.includes(product.id);
  const href = productPath(locale, product.slug, product.id);

  async function add() {
    const ok = await shop.addToCart(product.id, 1);
    if (!ok) return;
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  }

  return (
    <article className="card">
      {product.isNew ? <span className="card__badge">{copy.badgeNew}</span> : null}
      <Link href={href} className="card__media">
        <img src={resolveImage(product)} alt={product.name} />
      </Link>
      <div className="card__actions">
        {product.orderable ? (
          <button type="button" className="icon-btn icon-btn--line" aria-label={copy.addToCart} onClick={add}>
            <Icon name="cart" size={18} />
          </button>
        ) : null}
        <button
          type="button"
          className={`icon-btn icon-btn--line ${wished ? "is-on" : ""}`}
          aria-label={copy.wishlist}
          onClick={() => shop.toggleWish(product.id)}
        >
          <Icon name="heart" size={18} />
        </button>
      </div>
      <h3 className="card__name">
        <Link href={href}>{product.name}</Link>
      </h3>
      <div className="card__price">
        {product.oldPrice ? <s>{formatPrice(product.oldPrice)}</s> : null}
        {formatPrice(product.priceGross)}
      </div>
      {added ? <div className="card__added">{copy.added}</div> : null}
      <Link className="card__mobile-cart" href={product.orderable ? href : paths.contact[locale]}>
        <Icon name="cart" size={18} />
      </Link>
    </article>
  );
}

export function ProductGrid({ products, locale, copy }: { products: Product[]; locale: Locale; copy: Copy }) {
  return (
    <div className="grid">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} locale={locale} copy={copy} />
      ))}
    </div>
  );
}
