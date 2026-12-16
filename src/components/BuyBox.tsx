"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/Icons";
import { useShop } from "@/components/ShopProvider";
import type { Product } from "@/lib/catalog";
import { messages, type Locale } from "@/lib/i18n";
import { paths } from "@/lib/paths";

type Copy = { [K in keyof (typeof messages)["sr"]]: string };

export function BuyBox({ product, locale, copy }: { product: Product; locale: Locale; copy: Copy }) {
  const shop = useShop();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [interest, setInterest] = useState(false);
  const [sent, setSent] = useState(false);

  async function add() {
    const ok = await shop.addToCart(product.id, qty);
    setAdded(ok);
  }

  async function interestSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "interest",
        locale,
        name: form.get("name"),
        email: form.get("email"),
        phone: form.get("phone"),
        message: `${product.name} (${product.sku})`,
        consent: form.get("consent") === "on",
      }),
    });
    if (response.ok) setSent(true);
  }

  return (
    <div>
      <div className="product__unit">
        {product.unitName} {product.unitCode ? `(${product.unitCode})` : ""}
      </div>
      <div className="buy-row">
        <div className="qty">
          <button type="button" aria-label="-" onClick={() => setQty((value) => Math.max(1, value - 1))}>
            <Icon name="minus" size={16} />
          </button>
          <input aria-label={copy.qty} value={qty} onChange={(event) => setQty(Math.max(1, Number(event.target.value) || 1))} />
          <button type="button" aria-label="+" onClick={() => setQty((value) => Math.min(99, value + 1))}>
            <Icon name="plus" size={16} />
          </button>
        </div>
        {product.orderable ? (
          <>
            <button type="button" className="btn btn--dark" onClick={add}>
              <Icon name="cart" size={18} /> {added ? copy.added : copy.addToCart}
            </button>
            <button
              type="button"
              className="btn btn--accent"
              onClick={() => router.push(`${paths.checkout[locale]}?buy=${product.id}&qty=${qty}`)}
            >
              {copy.quickBuy}
            </button>
          </>
        ) : (
          <button type="button" className="btn btn--accent" onClick={() => setInterest(true)}>
            {copy.interested}
          </button>
        )}
        <button type="button" className={`icon-btn icon-btn--line ${shop.wish.includes(product.id) ? "is-on" : ""}`} aria-label={copy.wishlist} onClick={() => shop.toggleWish(product.id)}>
          <Icon name="heart" size={18} />
        </button>
        <button type="button" className="icon-btn icon-btn--line" aria-label={copy.compare} onClick={() => shop.toggleCompare(product.id)}>
          <Icon name="compare" size={18} />
        </button>
      </div>
      {interest && process.env.NEXT_PUBLIC_STATIC_PREVIEW === "1" ? (
        <p className="note">{copy.previewNotice}</p>
      ) : interest ? (
        <form className="stack" onSubmit={interestSubmit}>
          <input name="name" required placeholder={copy.fullName} />
          <input name="email" type="email" required placeholder={copy.email} />
          <input name="phone" required placeholder={copy.phone} />
          <label className="check">
            <input name="consent" type="checkbox" required /> <span>{copy.consent}</span>
          </label>
          <button className="btn btn--accent" type="submit">{copy.send}</button>
          {sent ? <p>{copy.interestOk}</p> : null}
        </form>
      ) : null}
    </div>
  );
}
