"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ProductGrid } from "@/components/ProductCard";
import { useShop } from "@/components/ShopProvider";
import type { Product } from "@/lib/catalog";
import { formatPrice, messages, type Locale } from "@/lib/i18n";
import { resolveImage } from "@/lib/images";
import { productPath } from "@/lib/paths";
import { previewProductsByIds } from "@/lib/preview-client";

type Copy = { [K in keyof (typeof messages)["sr"]]: string };

export function SavedList({ locale, copy, mode }: { locale: Locale; copy: Copy; mode: "wish" | "compare" }) {
  const shop = useShop();
  const ids = mode === "wish" ? shop.wish : shop.compare;
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    if (!ids.length) {
      setProducts([]);
      return;
    }
    if (process.env.NEXT_PUBLIC_STATIC_PREVIEW === "1") {
      setProducts(previewProductsByIds(locale, ids));
      return;
    }
    fetch(`/api/products?locale=${locale}&ids=${ids.join(",")}`)
      .then((response) => response.json())
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch(() => setProducts([]));
  }, [ids, locale]);

  if (!ids.length) return <p>{mode === "wish" ? copy.wishEmpty : copy.compareEmpty}</p>;
  if (mode === "wish") return <ProductGrid products={products} locale={locale} copy={copy} />;

  return (
    <div style={{ overflowX: "auto" }}>
      <table className="compare">
        <thead>
          <tr>
            {products.map((product) => (
              <th key={product.id}>
                <Link href={productPath(locale, product.slug, product.id)}>
                  <img src={resolveImage(product)} alt="" />
                  <div>{product.name}</div>
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            {products.map((product) => (
              <td key={product.id}>{formatPrice(product.priceGross)}</td>
            ))}
          </tr>
          <tr>
            {products.map((product) => (
              <td key={product.id}>{product.sku}</td>
            ))}
          </tr>
          <tr>
            {products.map((product) => (
              <td key={product.id}>{product.brandName || "—"}</td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
