"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { CategoryThumb } from "@/components/CatMark";
import { Icon } from "@/components/Icons";
import { useShop } from "@/components/ShopProvider";
import { assetSrc } from "@/lib/asset";
import type { CategoryNode } from "@/lib/catalog";
import { company } from "@/lib/site";
import { formatPrice, messages, type Locale } from "@/lib/i18n";
import { resolveImage } from "@/lib/images";
import { categoryPath, paths, productPath } from "@/lib/paths";
import { previewAlternate, searchHits } from "@/lib/preview-client";

type Copy = { [K in keyof (typeof messages)["sr"]]: string };

type SearchHit = {
  id: number;
  name: string;
  slug: string;
  priceGross: number;
  imageUrl: string | null;
  imageKey: string | null;
};

function CatBranch({
  node,
  locale,
  onNavigate,
  depth = 0,
}: {
  node: CategoryNode;
  locale: Locale;
  onNavigate: () => void;
  depth?: number;
}) {
  const [open, setOpen] = useState(false);
  if (depth >= 1) {
    return (
      <li className="cat-tree__card">
        <Link className="cat-tree__photo" href={categoryPath(locale, node.slug, node.id)} onClick={onNavigate}>
          <CategoryThumb category={node} />
          <span>{node.name}</span>
        </Link>
        {node.children.length > 0 ? (
          <ul className="cat-tree__subs">
            {node.children.map((grand) => (
              <li key={grand.id}>
                <Link href={categoryPath(locale, grand.slug, grand.id)} onClick={onNavigate}>
                  {grand.name}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </li>
    );
  }
  return (
    <li>
      <div className="cat-tree__row">
        <Link href={categoryPath(locale, node.slug, node.id)} onClick={onNavigate}>
          <CategoryThumb category={node} size={22} />
          <span>{node.name}</span>
        </Link>
        {node.children.length > 0 ? (
          <button type="button" className={open ? "is-open" : ""} aria-expanded={open} aria-label={node.name} onClick={() => setOpen((value) => !value)}>
            <Icon name="chevron" size={16} />
          </button>
        ) : null}
      </div>
      {open ? (
        <ul className="cat-tree__cards">
          {node.children.map((child) => (
            <CatBranch key={child.id} node={child} locale={locale} onNavigate={onNavigate} depth={1} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

function HitList({ hits, locale, onPick }: { hits: SearchHit[]; locale: Locale; onPick: () => void }) {
  if (!hits.length) return null;
  return (
    <ul className="suggest">
      {hits.map((hit) => (
        <li key={hit.id}>
          <Link href={productPath(locale, hit.slug, hit.id)} onClick={onPick}>
            <img src={resolveImage(hit)} alt="" />
            <span>{hit.name}</span>
            <b>{formatPrice(hit.priceGross)}</b>
          </Link>
        </li>
      ))}
    </ul>
  );
}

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
  const [searchFocus, setSearchFocus] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [megaRoot, setMegaRoot] = useState<number | null>(categories[0]?.id ?? null);
  const [compact, setCompact] = useState(false);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [bump, setBump] = useState(false);
  const searchRef = useRef<HTMLFormElement>(null);
  const closeTimer = useRef<number | null>(null);
  const countRef = useRef(shop.cart.count);
  const home = paths.home[locale];
  const tree = useMemo(() => categories, [categories]);
  const activeRoot = tree.find((category) => category.id === megaRoot) || tree[0];

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (shop.cart.count > countRef.current) {
      setBump(true);
      const timer = window.setTimeout(() => setBump(false), 480);
      countRef.current = shop.cart.count;
      return () => window.clearTimeout(timer);
    }
    countRef.current = shop.cart.count;
  }, [shop.cart.count]);

  useEffect(() => {
    const handle = window.setTimeout(async () => {
      const term = query.trim();
      if (term.length < 2) {
        setHits([]);
        return;
      }
      if (process.env.NEXT_PUBLIC_STATIC_PREVIEW === "1") {
        setHits(searchHits(locale, term));
        return;
      }
      const response = await fetch(`/api/search?locale=${locale}&q=${encodeURIComponent(term)}`);
      if (response.ok) setHits(await response.json());
    }, 180);
    return () => window.clearTimeout(handle);
  }, [query, locale]);

  useEffect(() => {
    document.body.classList.toggle("nav-lock", menuOpen || searchOpen || loginOpen);
  }, [menuOpen, searchOpen, loginOpen]);

  useEffect(() => {
    setMenuOpen(false);
    setMegaOpen(false);
    setSearchOpen(false);
    setSearchFocus(false);
    setCartOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setMegaOpen(false);
      setMenuOpen(false);
      setSearchOpen(false);
      setSearchFocus(false);
      setCartOpen(false);
      setLoginOpen(false);
    }
    function onPointer(event: MouseEvent) {
      if (!searchRef.current?.contains(event.target as Node)) setSearchFocus(false);
    }
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, []);

  function openMega(id?: number) {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    if (id) setMegaRoot(id);
    setMegaOpen(true);
  }

  function scheduleMegaClose() {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMegaOpen(false), 160);
  }

  const wishCount = shop.wish.length;
  const compareCount = shop.compare.length;
  const cartBadge = bump ? "badge is-bump" : "badge";

  return (
    <header className={`header ${compact ? "is-compact" : ""}`} onMouseEnter={() => closeTimer.current && window.clearTimeout(closeTimer.current)} onMouseLeave={scheduleMegaClose}>
      <div className="info-bar">
        <div className="info-bar__track">
          <p>
            {copy.infoBar} · {copy.infoBar}
          </p>
          <p aria-hidden="true">
            {copy.infoBar} · {copy.infoBar}
          </p>
        </div>
      </div>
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
            <button
              type="button"
              className={`nav__link nav__products ${megaOpen ? "is-active" : ""}`}
              aria-expanded={megaOpen}
              onClick={() => setMegaOpen((open) => !open)}
              onMouseEnter={() => openMega()}
            >
              <Icon name="menu" size={18} /> {copy.products} <Icon name="chevron" size={16} />
            </button>
            <Link className="nav__link" href={home} onMouseEnter={scheduleMegaClose}>
              {copy.home}
            </Link>
            {locale === "hu" ? (
              <Link className="nav__link" href={paths.news.hu} onMouseEnter={scheduleMegaClose}>
                {copy.news}
              </Link>
            ) : null}
            <Link className="nav__link" href={paths.stores[locale]} onMouseEnter={scheduleMegaClose}>
              {copy.stores}
            </Link>
            <Link className="nav__link" href={paths.contact[locale]} onMouseEnter={scheduleMegaClose}>
              {copy.contact}
            </Link>
          </nav>
          <Link href={home} className="logo" onMouseEnter={scheduleMegaClose}>
            <img src={assetSrc("/brand/logo.webp")} alt="Zimax" width={210} height={46} />
          </Link>
          <div className="tools">
            <form ref={searchRef} className="header-search" action={assetSrc(paths.search[locale])} role="search">
              <span className="header-search__icon">
                <Icon name="search" size={16} />
              </span>
              <input
                name="q"
                value={query}
                placeholder={copy.searchPlaceholder}
                aria-label={copy.searchTitle}
                autoComplete="off"
                onChange={(event) => setQuery(event.target.value)}
                onFocus={() => setSearchFocus(true)}
              />
              {searchFocus ? <HitList hits={hits} locale={locale} onPick={() => setSearchFocus(false)} /> : null}
            </form>
            <button type="button" className="icon-btn tool-mobile" aria-label={copy.searchTitle} onClick={() => setSearchOpen(true)}>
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
                <span className={cartBadge}>{shop.cart.count}</span>
              </button>
              <Link className="icon-btn tool-mobile" href={paths.cart[locale]} aria-label={copy.cart}>
                <Icon name="cart" />
                <span className={cartBadge}>{shop.cart.count}</span>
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

      <div className={`mega ${megaOpen ? "is-open" : ""}`} onMouseEnter={() => openMega()}>
        <div className="wrap mega__panel">
          <ul className="mega__roots">
            {tree.map((category) => (
              <li key={category.id}>
                <Link
                  href={categoryPath(locale, category.slug, category.id)}
                  className={activeRoot?.id === category.id ? "is-on" : ""}
                  onMouseEnter={() => setMegaRoot(category.id)}
                  onFocus={() => openMega(category.id)}
                  onClick={() => setMegaOpen(false)}
                >
                  <CategoryThumb category={category} size={22} />
                  <span>{category.name}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mega__subs">
            {activeRoot?.children.map((child) => (
              <div key={child.id} className="mega__card">
                <Link href={categoryPath(locale, child.slug, child.id)} onClick={() => setMegaOpen(false)}>
                  <CategoryThumb category={child} />
                  <span>{child.name}</span>
                </Link>
                {child.children.length > 0 ? (
                  <ul>
                    {child.children.map((grand) => (
                      <li key={grand.id}>
                        <Link href={categoryPath(locale, grand.slug, grand.id)} onClick={() => setMegaOpen(false)}>
                          {grand.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={`drawer ${menuOpen ? "is-open" : ""}`} {...(menuOpen ? {} : { inert: true })}>
        <button type="button" className="drawer__backdrop" aria-label={copy.close} onClick={() => setMenuOpen(false)} />
        <div className="drawer__panel">
          <div className="drawer__head">
            <strong>{copy.products}</strong>
            <button type="button" aria-label={copy.close} onClick={() => setMenuOpen(false)}>
              <Icon name="close" />
            </button>
          </div>
          <form className="drawer__search" action={assetSrc(paths.search[locale])}>
            <Icon name="search" size={18} />
            <input name="q" value={query} placeholder={copy.searchPlaceholder} aria-label={copy.searchTitle} onChange={(event) => setQuery(event.target.value)} />
          </form>
          <HitList hits={menuOpen ? hits.slice(0, 6) : []} locale={locale} onPick={() => setMenuOpen(false)} />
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
              <CatBranch key={category.id} node={category} locale={locale} onNavigate={() => setMenuOpen(false)} />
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
            <input name="q" autoFocus value={query} placeholder={copy.searchPlaceholder} onChange={(event) => setQuery(event.target.value)} />
            <HitList hits={hits} locale={locale} onPick={() => setSearchOpen(false)} />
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

      <nav className="dock" aria-label={copy.products}>
        <button type="button" onClick={() => setMenuOpen(true)}>
          <Icon name="menu" size={20} />
          {copy.products}
        </button>
        <button type="button" onClick={() => setSearchOpen(true)}>
          <Icon name="search" size={20} />
          {copy.searchTitle}
        </button>
        <Link href={paths.cart[locale]}>
          <span className="dock__cart">
            <Icon name="cart" size={20} />
            <span className={cartBadge}>{shop.cart.count}</span>
          </span>
          {copy.cart}
        </Link>
      </nav>
    </header>
  );
}
