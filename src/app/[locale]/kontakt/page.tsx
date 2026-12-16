import { ContactForm } from "@/components/ContactForm";
import { t } from "@/lib/i18n";
import { localeOf } from "@/lib/paths";
import { company, countryName } from "@/lib/site";

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = localeOf((await params).locale);
  const copy = t(locale);
  return (
    <div className="wrap page-block">
      <h1 className="page-title">{copy.contact}</h1>
      <div className="split">
        <div className="prose">
          <p>{copy.contactLead}</p>
          <p>
            {company.legalName}
            <br />
            {company.street}
            <br />
            {company.postalCity}, {countryName(locale)}
            <br />
            <a href={company.phoneHref}>{company.phoneDisplay}</a>
            <br />
            <a href={`mailto:${company.email}`}>{company.email}</a>
          </p>
        </div>
        <ContactForm locale={locale} copy={copy} kind="contact" success={copy.contactOk} />
      </div>
    </div>
  );
}
