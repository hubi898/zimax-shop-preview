"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { Icon } from "@/components/Icons";
import { storeProfiles } from "@/content/stores";
import { assetSrc } from "@/lib/asset";
import { messages, type Locale } from "@/lib/i18n";
import { paths, storePath, type StoreKey } from "@/lib/paths";
import { company, countryName } from "@/lib/site";

const storeKeys: StoreKey[] = ["kanjiza", "senta", "ada"];

type Copy = { [K in keyof (typeof messages)["sr"]]: string };

export function Footer({ locale, copy }: { locale: Locale; copy: Copy }) {
  return (
    <>
      <Newsletter locale={locale} copy={copy} />
      <footer className="footer">
        <div className="wrap footer__grid">
          <div>
            <p>
              {company.street}
              <br />
              {company.postalCity},
              <br />
              {countryName(locale)}
            </p>
            <a className="footer__phone" href={company.phoneHref}>
              {company.phoneDisplay}
            </a>
            <a href={`mailto:${company.email}`}>{company.email}</a>
            <p className="footer__stores">
              <Link href={paths.stores[locale]}>{copy.stores}</Link>
              {storeKeys.map((key) => (
                <Link key={key} href={storePath(locale, key)}>
                  {storeProfiles[key][locale].title}
                </Link>
              ))}
            </p>
            <p>
              {copy.pib}: {company.pib}
              <br />
              {copy.mb}: {company.registration}
            </p>
          </div>
          <div>
            <h2>{copy.footerService}</h2>
            <Link href={paths.delivery[locale]}>{copy.delivery}</Link>
            <Link href={paths.complaints[locale]}>{copy.complaints}</Link>
            <Link href={paths.howTo[locale]}>{copy.howTo}</Link>
            <Link href={paths.withdrawal[locale]}>{copy.withdrawal}</Link>
          </div>
          <div>
            <h2>{copy.footerInfo}</h2>
            <Link href={paths.privacy[locale]}>{copy.privacy}</Link>
            <Link href={paths.terms[locale]}>{copy.terms}</Link>
            <Link href={paths.personal[locale]}>{copy.personalData}</Link>
            <Link href={paths.catalogs[locale]}>{copy.catalogs}</Link>
            <Link href={paths.galleries[locale]}>{copy.galleries}</Link>
            <Link href={paths.contact[locale]}>{copy.contact}</Link>
          </div>
        </div>
        <div className="wrap footer__bottom">
          <div className="footer__copy">
            <span>Copyright © {new Date().getFullYear()} Zimax</span>
            <a className="credit" href="https://hubai-dvision.com" target="_blank" rel="noopener noreferrer">
              <img src={assetSrc("/hubai-logo-mark.svg")} alt="" width={22} height={22} />
              made by HubAI.D-vision
            </a>
          </div>
          <a href={company.facebook} aria-label="Facebook" target="_blank" rel="noreferrer">
            <Icon name="facebook" size={18} />
          </a>
          <Link href={paths.personal[locale]}>{copy.personalData}</Link>
        </div>
      </footer>
      <CookieNote copy={copy} />
    </>
  );
}

function Newsletter({ locale, copy }: { locale: Locale; copy: Copy }) {
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (process.env.NEXT_PUBLIC_STATIC_PREVIEW === "1") {
      setDone(true);
      return;
    }
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        locale,
        email: form.get("email"),
        consentData: form.get("consentData") === "on",
        consentMarketing: form.get("consentMarketing") === "on",
      }),
    });
    if (!response.ok) {
      setError(copy.required);
      return;
    }
    setDone(true);
    event.currentTarget.reset();
  }

  return (
    <section className="newsletter">
      <div className="wrap">
        <h2>{copy.newsletterTitle}</h2>
        <form onSubmit={onSubmit}>
          <div className="newsletter__row">
            <input name="email" type="email" required placeholder={copy.newsletterEmail} />
            <button type="submit">{copy.newsletterButton}</button>
          </div>
          <label className="check">
            <input name="consentData" type="checkbox" required />
            <span>{copy.newsletterData}</span>
          </label>
          <label className="check">
            <input name="consentMarketing" type="checkbox" />
            <span>{copy.newsletterMarketing}</span>
          </label>
        </form>
        {done ? <p className="form-ok">{process.env.NEXT_PUBLIC_STATIC_PREVIEW === "1" ? copy.previewNotice : copy.newsletterOk}</p> : null}
        {error ? <p className="form-error">{error}</p> : null}
      </div>
    </section>
  );
}

function CookieNote({ copy }: { copy: Copy }) {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);

  if (hidden) return null;
  return (
    <div className="cookie">
      {open ? (
        <div className="cookie__panel">
          <p>{copy.cookieText}</p>
          <button
            type="button"
            className="btn btn--accent"
            onClick={() => {
              setHidden(true);
              setOpen(false);
            }}
          >
            {copy.cookieAccept}
          </button>
        </div>
      ) : null}
      <button type="button" className="cookie__tab" onClick={() => setOpen((value) => !value)}>
        {copy.cookie}
      </button>
    </div>
  );
}
