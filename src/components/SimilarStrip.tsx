"use client";

import { useState } from "react";
import { Icon } from "@/components/Icons";
import { ProductCard } from "@/components/ProductCard";
import type { Product } from "@/lib/catalog";
import { messages, type Locale } from "@/lib/i18n";

type Copy = { [K in keyof (typeof messages)["sr"]]: string };

export function SimilarStrip({ products, locale, copy }: { products: Product[]; locale: Locale; copy: Copy }) {
  const [start, setStart] = useState(0);
  const pageSize = 4;
  const visible = products.slice(start, start + pageSize);
  if (!products.length) return null;
  return (
    <section className="similar">
      <div className="similar__head">
        <h2>{copy.similar}</h2>
        <div className="similar__arrows">
          <button type="button" aria-label="Previous" disabled={start === 0} onClick={() => setStart((value) => Math.max(0, value - pageSize))}>
            <Icon name="chevron" size={18} />
          </button>
          <button
            type="button"
            aria-label="Next"
            disabled={start + pageSize >= products.length}
            onClick={() => setStart((value) => value + pageSize)}
          >
            <Icon name="arrow" size={18} />
          </button>
        </div>
      </div>
      <div className="similar__row">
        {visible.map((product) => (
          <ProductCard key={product.id} product={product} locale={locale} copy={copy} />
        ))}
      </div>
    </section>
  );
}
