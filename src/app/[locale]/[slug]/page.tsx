import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactForm } from "@/components/ContactForm";
import { t, type Locale } from "@/lib/i18n";
import { localeOf, paths } from "@/lib/paths";
import { legalBlocks } from "@/content/legal";
import { company, deliveryTerms } from "@/lib/site";
import { infoParams } from "@/lib/static-params";

const pages = ["isporuka", "reklamacije", "kako-naruciti", "odustajanje", "zastita-privatnosti", "opsti-uslovi", "upravljanje-licnim-podacima", "katalozi", "galerije", "novosti"] as const;
type PageSlug = (typeof pages)[number];

export function generateStaticParams({ params }: { params: { locale?: string } }) {
  return infoParams(pages, params);
}

function isPage(slug: string): slug is PageSlug {
  return (pages as readonly string[]).includes(slug);
}

function titleOf(slug: PageSlug, locale: Locale) {
  const copy = t(locale);
  const map: Record<PageSlug, string> = {
    isporuka: copy.delivery,
    reklamacije: copy.complaints,
    "kako-naruciti": copy.howTo,
    odustajanje: copy.withdrawal,
    "zastita-privatnosti": copy.privacy,
    "opsti-uslovi": copy.terms,
    "upravljanje-licnim-podacima": copy.personalData,
    katalozi: copy.catalogs,
    galerije: copy.galleries,
    novosti: copy.news,
  };
  return map[slug];
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: raw, slug } = await params;
  if (!isPage(slug)) return { title: "Zimax" };
  return { title: titleOf(slug, localeOf(raw)) };
}

export default async function InfoPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: raw, slug } = await params;
  if (!isPage(slug)) notFound();
  const locale = localeOf(raw);
  const copy = t(locale);
  const title = titleOf(slug, locale);

  return (
    <div className="wrap page-block prose">
      <nav className="crumbs">
        <Link href={paths.home[locale]}>{copy.home}</Link>
        <span> / </span>
        {title}
      </nav>
      <h1>{title}</h1>
      {slug === "isporuka" ? <Delivery locale={locale} /> : null}
      {slug === "kako-naruciti" ? <HowTo locale={locale} /> : null}
      {slug === "reklamacije" ? (
        <>
          <p>{copy.complaintLead}</p>
          <ContactForm locale={locale} copy={copy} kind="complaint" success={copy.complaintOk} />
        </>
      ) : null}
      {legalBlocks(slug, locale)?.map((block) => (
        <section key={block.heading}>
          <h2>{block.heading}</h2>
          {block.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>
      ))}
      {slug === "katalozi" ? <p>{copy.catalogsLead}</p> : null}
      {slug === "galerije" ? <p>{copy.galleriesLead}</p> : null}
      {slug === "novosti" ? (
        <>
          <p>{copy.newsLead}</p>
          <p>
            <Link href={paths.stores[locale]}>{copy.stores}</Link>
          </p>
        </>
      ) : null}
      <p>
        {company.legalName}
        <br />
        {company.street}, {company.postalCity}
        <br />
        {copy.pib}: {company.pib} · {copy.mb}: {company.registration}
      </p>
    </div>
  );
}

function Delivery({ locale }: { locale: Locale }) {
  if (locale === "hu") {
    return (
      <>
        <p>
          A házhoz szállítást a GLS futár végzi, {deliveryTerms.fee} RSD. {deliveryTerms.freeFrom} RSD felett a szállítás díjtalan, a nagy és nehéz csomagok kivételével (például 10 kg kutyatáp vagy 8 kg mosószer).
        </p>
        <p>A kiszállítás {deliveryTerms.days} munkanap.</p>
        <p>A bankkártya a ProCredit / Quipu hosted oldalára készül. Most próba fut: a bankot nem hívjuk, és nem terhelünk. Kérelem kártya nélkül is küldhető.</p>
      </>
    );
  }
  return (
    <>
      <p>
        Dostava na kućnu adresu ide kurirskom službom GLS i košta {deliveryTerms.fee} RSD. Za porudžbine preko {deliveryTerms.freeFrom} RSD dostava je besplatna, osim za velike i teške pakete (na primer hrana za pse od 10 kg ili deterdžent od 8 kg).
      </p>
      <p>Rok isporuke je {deliveryTerms.days} radnih dana.</p>
      <p>Kartično plaćanje ide ka hosted stranici ProCredit / Quipu. Sada radi proba: banka se ne zove i ništa se ne naplaćuje. Zahtev se i dalje može poslati bez kartice.</p>
    </>
  );
}

function HowTo({ locale }: { locale: Locale }) {
  const steps =
    locale === "hu"
      ? [
          "Keresse meg a terméket kereséssel vagy kategóriából, és nyissa meg az oldalát.",
          "Válassza ki a mennyiséget, majd tegye a kosárba.",
          "A kosárban ellenőrizze a tételeket, és lépjen tovább a megrendelési kérelemhez.",
          "Adja meg a nevet, a telefonszámot, az emailt és a szállítási címet. Fiók nem szükséges.",
          `A szállítás: GLS, házhoz ${deliveryTerms.fee} RSD. ${deliveryTerms.freeFrom} RSD felett díjtalan, a nagy csomagok kivételével.`,
          "Fizetés: kérelem kártya nélkül, vagy kártyás próba. A próba nem hívja a ProCredit / Quipu bankot és nem terhel.",
          "A kérelmet a ZIMAX visszaigazolja. A kiszállítás 2–5 munkanap.",
        ]
      : [
          "Pronađite proizvod pretragom ili kroz kategorije i otvorite njegovu stranicu.",
          "Izaberite količinu i dodajte proizvod u korpu.",
          "U korpi proverite stavke i nastavite na zahtev za porudžbinu.",
          "Unesite ime, telefon, email i adresu. Nalog nije potreban.",
          `Dostava: kurirska služba GLS, na adresu ${deliveryTerms.fee} RSD. Preko ${deliveryTerms.freeFrom} RSD dostava je besplatna, osim za velike i teške pakete.`,
          "Plaćanje: zahtev bez kartice, ili kartica u probi. Proba ne zove ProCredit / Quipu i ne naplaćuje.",
          "ZIMAX potvrđuje zahtev. Rok isporuke je 2 do 5 radnih dana.",
        ];
  return (
    <ol>
      {steps.map((step) => (
        <li key={step}>{step}</li>
      ))}
    </ol>
  );
}
