"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/Icons";
import { useShop } from "@/components/ShopProvider";
import { assetSrc } from "@/lib/asset";
import { formatPrice, messages, type Locale } from "@/lib/i18n";
import { resolveImage } from "@/lib/images";
import { categoryPath, paths, productPath } from "@/lib/paths";
import { previewAlternate, searchHits } from "@/lib/preview-client";
import type { CategoryNode } from "@/lib/catalog";
import { company } from "@/lib/site";

type Copy = { [K in keyof (typeof messages)["sr"]]: string };

type SearchHit = {
  id: number;
  name: string;
  slug: string;
  priceGross: number;
  imageUrl: string | null;
  imageKey: string | null;
};

export function Header({
  locale,
  copy,
  categories,
  alternate,
}: {
  locale: Locale;
  copy: Copy;
  categories: CategoryNode[];
  alternate: string;
}) {
  const shop = useShop();
  const pathname = usePathname();
  const languageHref = process.env.NEXT_PUBLIC_STATIC_PREVIEW === "1" ? previewAlternate(pathname || `/${locale}`, locale) : alternate;
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [expanded, setExpanded] = useState<number | null>(null);
  const home = paths.home[locale];

  useEffect(() => {
    if (!searchOpen) return;
    const handle = window.setTimeout(async () => {
      if (query.trim().length < 2) {
        setHits([]);
        return;
      }
      if (process.env.NEXT_PUBLIC_STATIC_PREVIEW === "1") {
        setHits(searchHits(locale, query.trim()));
        return;
      }
      const response = await fetch(`/api/search?locale=${locale}&q=${encodeURIComponent(query.trim())}`);
      if (response.ok) setHits(await response.json());
    }, 220);
    return () => window.clearTimeout(handle);
  }, [query, searchOpen, locale]);

  useEffect(() => {
    document.body.classList.toggle("nav-lock", menuOpen || searchOpen || loginOpen);
  }, [menuOpen, searchOpen, loginOpen]);

  const wishCount = shop.wish.length;
  const compareCount = shop.compare.length;

  const tree = useMemo(() => categories, [categories]);

  return (
    <header className="header">
      <div className="header__top">
        <div className="wrap header__top-inner">
          <ul className="header__contacts">
            <li>
              <Icon name="pin" size={14} /> {company.street}, Senta
            </li>
            <li>
              <a href={company.phoneHref}>
                <Icon name="phone" size={14} /> {company.phoneDisplay}
              </a>
            </li>
            <li>
              <a href={`mailto:${company.email}`}>
                <Icon name="mail" size={14} /> {company.email}
              </a>
            </li>
          </ul>
          <div className="header__top-right">
            <button type="button" className="header__text-btn" onClick={() => setLoginOpen(true)}>
              <Icon name="user" size={16} /> {copy.login}
            </button>
            <div className={`lang ${langOpen ? "is-open" : ""}`}>
              <button type="button" className="header__text-btn" onClick={() => setLangOpen((open) => !open)}>
                <Icon name="globe" size={16} /> {copy.localeName} <Icon name="chevron" size={14} />
              </button>
              <Link href={languageHref} className="lang__menu" hrefLang={locale === "sr" ? "hu" : "sr"}>
                {copy.otherLocaleName}
              </Link>
            </div>
          </div>
        </div>
      </div>
      <div className="header__main">
        <div className="wrap header__main-inner">
          <nav className="nav" aria-label="Main">
            <button type="button" className="nav__link nav__products" onClick={() => setMenuOpen(true)}>
              <Icon name="menu" size={18} /> {copy.products} <Icon name="chevron" size={16} />
            </button>
            <Link className="nav__link" href={home}>
              {copy.home}
            </Link>
            {locale === "hu" ? (
              <Link className="nav__link" href={paths.news.hu}>
                {copy.news}
              </Link>
            ) : null}
            <Link className="nav__link" href={paths.stores[locale]}>
              {copy.stores}
            </Link>
            <Link className="nav__link" href={paths.contact[locale]}>
              {copy.contact}
            </Link>
          </nav>
          <Link href={home} className="logo">
            <img src={assetSrc("/brand/logo.webp")} alt="Zimax" width={210} height={46} />
          </Link>
          <div className="tools">
            <button type="button" className="icon-btn" aria-label={copy.searchTitle} onClick={() => setSearchOpen(true)}>
              <Icon name="search" />
            </button>
            <Link className="icon-btn tool-desktop" href={paths.compare[locale]} aria-label={copy.compare}>
              <Icon name="compare" />
              {compareCount > 0 ? <span className="badge">{compareCount}</span> : null}
            </Link>
            <Link className="icon-btn tool-desktop" href={paths.wish[locale]} aria-label={copy.wishlist}>
              <Icon name="heart" />
              <span className="badge">{wishCount}</span>
            </Link>
            <div className={`cart-anchor ${cartOpen ? "is-open" : ""}`}>
              <button type="button" className="icon-btn tool-desktop" aria-label={copy.cart} onClick={() => setCartOpen((open) => !open)}>
                <Icon name="cart" />
                <span className="badge">{shop.cart.count}</span>
              </button>
              <Link className="icon-btn tool-mobile" href={paths.cart[locale]} aria-label={copy.cart}>
                <Icon name="cart" />
                <span className="badge">{shop.cart.count}</span>
              </Link>
              <div className="mini-cart">
                <div className="mini-cart__head">
                  <strong>{copy.yourCart}</strong>
                  <button type="button" aria-label={copy.close} onClick={() => setCartOpen(false)}>
                    <Icon name="close" size={18} />
                  </button>
                </div>
                {shop.cart.items.length === 0 ? (
                  <div className="notice notice--flat">
                    <Icon name="info" size={18} /> {copy.cartEmpty}
                  </div>
                ) : (
                  <ul className="mini-cart__list">
                    {shop.cart.items.slice(0, 4).map((item) => (
                      <li key={item.id}>
                        <img src={resolveImage(item)} alt="" />
                        <span>
                          {item.name}
                          <b>{formatPrice(item.line)}</b>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                <Link className="btn btn--accent btn--block" href={paths.cart[locale]} onClick={() => setCartOpen(false)}>
                  {copy.viewCart}
                </Link>
              </div>
            </div>
            <button type="button" className="icon-btn hamburger" aria-label={copy.products} onClick={() => setMenuOpen(true)}>
              <Icon name="menu" />
            </button>
          </div>
        </div>
      </div>

      <div className={`drawer ${menuOpen ? "is-open" : ""}`}>
        <button type="button" className="drawer__backdrop" aria-label={copy.close} onClick={() => setMenuOpen(false)} />
        <div className="drawer__panel">
          <div className="drawer__head">
            <strong>{copy.products}</strong>
            <button type="button" aria-label={copy.close} onClick={() => setMenuOpen(false)}>
              <Icon name="close" />
            </button>
          </div>
          <div className="drawer__links">
            <Link href={home} onClick={() => setMenuOpen(false)}>
              {copy.home}
            </Link>
            <Link href={paths.stores[locale]} onClick={() => setMenuOpen(false)}>
              {copy.stores}
            </Link>
            <Link href={paths.contact[locale]} onClick={() => setMenuOpen(false)}>
              {copy.contact}
            </Link>
          </div>
          <ul className="cat-tree">
            {tree.map((category) => (
              <li key={category.id}>
                <div className="cat-tree__row">
                  <Link href={categoryPath(locale, category.slug, category.id)} onClick={() => setMenuOpen(false)}>
                    {category.name}
                  </Link>
                  {category.children.length > 0 ? (
                    <button
                      type="button"
                      aria-label={category.name}
                      onClick={() => setExpanded((current) => (current === category.id ? null : category.id))}
                    >
                      <Icon name="chevron" size={16} />
                    </button>
                  ) : null}
                </div>
                {expanded === category.id ? (
                  <ul>
                    {category.children.map((child) => (
                      <li key={child.id}>
                        <Link href={categoryPath(locale, child.slug, child.id)} onClick={() => setMenuOpen(false)}>
                          {child.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {searchOpen ? (
        <div className="search-modal">
          <button type="button" className="search-modal__close" aria-label={copy.close} onClick={() => setSearchOpen(false)}>
            <Icon name="close" size={28} />
          </button>
          <form action={assetSrc(paths.search[locale])} className="search-modal__box">
            <input
              name="q"
              autoFocus
              value={query}
              placeholder={copy.searchPlaceholder}
              onChange={(event) => setQuery(event.target.value)}
            />
            <ul>
              {hits.map((hit) => (
                <li key={hit.id}>
                  <Link href={productPath(locale, hit.slug, hit.id)} onClick={() => setSearchOpen(false)}>
                    <img src={resolveImage(hit)} alt="" />
                    <span>{hit.name}</span>
                    <b>{formatPrice(hit.priceGross)}</b>
                  </Link>
                </li>
              ))}
            </ul>
          </form>
        </div>
      ) : null}

      {loginOpen ? (
        <div className="modal">
          <button type="button" className="modal__backdrop" aria-label={copy.close} onClick={() => setLoginOpen(false)} />
          <div className="modal__card">
            <button type="button" className="modal__x" aria-label={copy.close} onClick={() => setLoginOpen(false)}>
              <Icon name="close" />
            </button>
            <h2>{copy.loginTitle}</h2>
            <p>{copy.loginNote}</p>
            <label>
              {copy.email}
              <input type="email" disabled />
            </label>
            <label>
              {copy.password}
              <input type="password" disabled />
            </label>
            <Link className="btn btn--accent" href={paths.cart[locale]} onClick={() => setLoginOpen(false)}>
              {copy.cart}
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
