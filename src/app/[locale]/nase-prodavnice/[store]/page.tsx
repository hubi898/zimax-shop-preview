import Link from "next/link";
import { notFound } from "next/navigation";
import { t } from "@/lib/i18n";
import { localeOf, paths, storeKeyFromSlug, stores } from "@/lib/paths";
import { storeParams } from "@/lib/static-params";

export function generateStaticParams({ params }: { params: { locale?: string } }) {
  return storeParams(params);
}

const bodies = {
  sr: {
    kanjiza:
      "ZIMAX Kanjiža je moderan i prostran market gde na jednom mestu možete pronaći slatkiše i grickalice, svakodnevne namirnice i sredstva za domaćinstvo. Pored domaćih brendova tu su i pažljivo odabrani uvozni proizvodi.",
    senta: "ZIMAX Senta je prodavnica na Glavnoj ulici 5. Tu su higijena, domaćinstvo, pića i namirnice za svakodnevnu kupovinu.",
    ada: "ZIMAX Ada je jedna od tri prodavnice. Asortiman prati ponudu higijene, čišćenja, pića i namirnica.",
  },
  hu: {
    kanjiza:
      "A magyarkanizsai ZIMAX modern, tágas üzlet: édesség, nassolnivaló, mindennapi élelmiszer és háztartási szer egy helyen, hazai és válogatott import márkákkal.",
    senta: "A zentai ZIMAX a Fő utca 5. alatt van. Higiénia, háztartás, italok és élelmiszerek a mindennapi bevásárláshoz.",
    ada: "Az adai ZIMAX a három üzlet egyike. A kínálatban higiénia, tisztítószerek, italok és élelmiszerek vannak.",
  },
} as const;

export default async function StorePage({ params }: { params: Promise<{ locale: string; store: string }> }) {
  const { locale: raw, store } = await params;
  const locale = localeOf(raw);
  const key = storeKeyFromSlug(store);
  if (!key) notFound();
  const copy = t(locale);
  const name = locale === "hu" ? stores[key].huName : stores[key].srName;
  return (
    <div className="wrap page-block prose">
      <nav className="crumbs">
        <Link href={paths.home[locale]}>{copy.home}</Link>
        <span> / </span>
        <Link href={paths.stores[locale]}>{copy.stores}</Link>
      </nav>
      <h1>{name}</h1>
      <p>
        {copy.published}: 04.09.2025.
      </p>
      <p>{bodies[locale][key]}</p>
    </div>
  );
}
