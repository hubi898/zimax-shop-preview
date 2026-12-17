import Link from "next/link";
import { Icon } from "@/components/Icons";
import { storeCopy, type StoreProfile } from "@/content/stores";
import { assetSrc } from "@/lib/asset";
import type { Locale } from "@/lib/i18n";
import { paths } from "@/lib/paths";
import { company } from "@/lib/site";

type Copy = {
  home: string;
  stores: string;
  published: string;
  phone: string;
  email: string;
  openMap: string;
};

export function StoreArticle({
  locale,
  profile,
  copy,
}: {
  locale: Locale;
  profile: StoreProfile;
  copy: Copy;
}) {
  const text = storeCopy(locale, profile.key);
  const map = profile.mapQuery
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(profile.mapQuery)}`
    : "";
  return (
    <article className="wrap page-block store">
      <nav className="crumbs">
        <Link href={paths.home[locale]}>{copy.home}</Link>
        <span> / </span>
        <Link href={paths.stores[locale]}>{copy.stores}</Link>
      </nav>
      <figure className="store__cover">
        <img src={assetSrc(text.cover)} alt={text.coverAlt} />
      </figure>
      <header className="store__title">
        {text.kicker ? <p className="store__kicker">{text.kicker}</p> : null}
        <h1>{text.title}</h1>
        <p>
          {copy.published}: {profile.published}
        </p>
      </header>
      <div className="store__layout">
        <div>
          <p className="store__lead">{text.lead}</p>
          {text.extra?.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          {text.points.length ? (
            <ul>
              {text.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          ) : null}
          {text.note ? <p className="store__note">{text.note}</p> : null}
          {text.gallery.length ? (
            <>
              <h2>{text.galleryTitle}</h2>
              <div className="store__gallery">
                {text.gallery.map((photo) => (
                  <a key={photo.src} href={assetSrc(photo.src)} target="_blank" rel="noopener noreferrer">
                    <img src={assetSrc(photo.src)} alt={photo.alt} />
                  </a>
                ))}
              </div>
            </>
          ) : null}
        </div>
        <aside className="store__facts">
          {text.categories.length ? (
            <>
              <h2>{text.categoriesTitle}</h2>
              <ul>
                {text.categories.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </>
          ) : null}
          {text.address ? (
            <p>
              <Icon name="pin" size={16} /> <span>{text.addressLabel}: {text.address}</span>
            </p>
          ) : null}
          {text.hours.length ? (
            <div>
              <h2>{text.hoursLabel}</h2>
              <ul>
                {text.hours.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          ) : null}
          <p>
            <Icon name="phone" size={16} />{" "}
            <a href={company.phoneHref}>
              {copy.phone}: {company.phoneDisplay}
            </a>
          </p>
          <p>
            <Icon name="mail" size={16} />{" "}
            <a href={`mailto:${company.email}`}>
              {copy.email}: {company.email}
            </a>
          </p>
          {map ? (
            <a className="btn btn--accent" href={map} target="_blank" rel="noopener noreferrer">
              {copy.openMap}
            </a>
          ) : null}
        </aside>
      </div>
    </article>
  );
}
