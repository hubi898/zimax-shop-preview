"use client";

import Link from "next/link";
import { useRef } from "react";
import { Icon } from "@/components/Icons";
import { ProductCard } from "@/components/ProductCard";
import type { Product } from "@/lib/catalog";
import { messages, type Locale } from "@/lib/i18n";

type Copy = { [K in keyof (typeof messages)["sr"]]: string };

export function ProductCarousel({
  title,
  href,
  products,
  locale,
  copy,
}: {
  title: string;
  href?: string;
  products: Product[];
  locale: Locale;
  copy: Copy;
}) {
  const scroller = useRef<HTMLDivElement>(null);

  function step(direction: number) {
    const node = scroller.current;
    if (!node) return;
    const card = node.querySelector<HTMLElement>(".card");
    const width = (card?.offsetWidth || 230) + 16;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const max = node.scrollWidth - node.clientWidth - 8;
    if (direction > 0 && node.scrollLeft >= max) {
      node.scrollTo({ left: 0, behavior: reduce ? "auto" : "smooth" });
      return;
    }
    node.scrollBy({ left: direction * width, behavior: reduce ? "auto" : "smooth" });
  }

  if (!products.length) return null;

  return (
    <section className="wrap rail">
      <div className="section-head">
        <h2>
          <span>{title}</span>
        </h2>
        {href ? <Link href={href}>{copy.showAll}</Link> : null}
      </div>
      <div className="rail__frame">
        <button type="button" className="rail__arrow rail__arrow--prev" aria-label={copy.prevSlide} onClick={() => step(-1)}>
          <Icon name="chevron" size={18} />
        </button>
        <div className="rail__scroller" ref={scroller}>
          {products.map((product) => (
            <ProductCard key={product.id} product={product} locale={locale} copy={copy} />
          ))}
        </div>
        <button type="button" className="rail__arrow rail__arrow--next" aria-label={copy.nextSlide} onClick={() => step(1)}>
          <Icon name="chevron" size={18} />
        </button>
      </div>
    </section>
  );
}
