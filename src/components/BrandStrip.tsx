import Link from "next/link";
import type { BrandLink } from "@/lib/catalog";
import type { Locale } from "@/lib/i18n";
import { brandPath } from "@/lib/paths";

export function BrandStrip({ brands, locale, title }: { brands: BrandLink[]; locale: Locale; title: string }) {
  if (brands.length < 2) return null;
  const loop = [...brands, ...brands];
  return (
    <section className="brand-strip" aria-label={title}>
      <h2 className="sr-only">{title}</h2>
      <div className="brand-strip__track">
        {loop.map((brand, index) => (
          <Link key={`${brand.id}-${index}`} href={brandPath(locale, brand.slug, brand.id)} aria-hidden={index >= brands.length ? true : undefined}>
            {brand.name}
          </Link>
        ))}
      </div>
    </section>
  );
}
