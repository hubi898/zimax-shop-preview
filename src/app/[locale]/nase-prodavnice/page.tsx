import Link from "next/link";
import { storeProfiles } from "@/content/stores";
import { assetSrc } from "@/lib/asset";
import { t } from "@/lib/i18n";
import { localeOf, storePath, type StoreKey } from "@/lib/paths";

const order: StoreKey[] = ["ada", "senta", "kanjiza"];

export default async function StoresPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = localeOf((await params).locale);
  const copy = t(locale);
  return (
    <div className="wrap page-block">
      <h1 className="page-title">{copy.stores}</h1>
      <p className="store-index__lead">{copy.storesSubtitle}</p>
      <div className="store-index">
        {order.map((key) => {
          const profile = storeProfiles[key];
          const text = profile[locale];
          return (
            <article key={key} className="store-index__card">
              <Link className="store-index__media" href={storePath(locale, key)}>
                <img src={assetSrc(profile.listImage)} alt={text.title} />
              </Link>
              <time dateTime="2025-09-04">{profile.published}</time>
              <h2>
                <Link href={storePath(locale, key)}>{text.title}</Link>
              </h2>
              <Link className="store-index__more" href={storePath(locale, key)}>
                {locale === "hu" ? "Bővebben" : copy.more}
              </Link>
            </article>
          );
        })}
      </div>
    </div>
  );
}
