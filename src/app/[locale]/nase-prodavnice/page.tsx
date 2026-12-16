import Link from "next/link";
import { t } from "@/lib/i18n";
import { localeOf, storePath, stores, type StoreKey } from "@/lib/paths";

const order: StoreKey[] = ["kanjiza", "senta", "ada"];

export default async function StoresPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = localeOf((await params).locale);
  const copy = t(locale);
  return (
    <div className="wrap page-block">
      <h1 className="page-title">{copy.stores}</h1>
      <div className="article-list">
        {order.map((key) => (
          <Link key={key} href={storePath(locale, key)}>
            <small>04.09.2025.</small>
            <strong>{locale === "hu" ? stores[key].huName : stores[key].srName}</strong>
            <div>{copy.more}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
