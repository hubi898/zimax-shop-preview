import Link from "next/link";
import { CatMark } from "@/components/CatMark";
import type { CategoryNode } from "@/lib/catalog";
import type { Locale } from "@/lib/i18n";
import { categoryPath } from "@/lib/paths";

export function CategoryTiles({ categories, locale, title }: { categories: CategoryNode[]; locale: Locale; title: string }) {
  if (!categories.length) return null;
  return (
    <section className="wrap tiles-block">
      <div className="section-head">
        <h2>
          <span>{title}</span>
        </h2>
      </div>
      <div className="tiles">
        {categories.map((category) => (
          <Link key={category.id} className="tile" href={categoryPath(locale, category.slug, category.id)}>
            <CatMark id={category.id} />
            <strong>{category.name}</strong>
          </Link>
        ))}
      </div>
    </section>
  );
}
