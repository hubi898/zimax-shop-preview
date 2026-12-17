import Link from "next/link";
import { CategoryThumb } from "@/components/CatMark";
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
            <CategoryThumb category={category} />
            <strong>{category.name}</strong>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function SubcategoryTiles({ categories, locale }: { categories: CategoryNode[]; locale: Locale }) {
  if (!categories.length) return null;
  return (
    <div className="subcats">
      {categories.map((category) => (
        <Link key={category.id} className="subcat" href={categoryPath(locale, category.slug, category.id)}>
          <span className="subcat__media">
            <CategoryThumb category={category} size={48} />
          </span>
          <strong>{category.name}</strong>
        </Link>
      ))}
    </div>
  );
}
