"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import type { Product } from "@/lib/catalog";
import { formatPrice, messages, type Locale } from "@/lib/i18n";
import { paths } from "@/lib/paths";
import { useShop } from "@/components/ShopProvider";

type Copy = { [K in keyof (typeof messages)["sr"]]: string };

export function CheckoutForm({
  locale,
  copy,
  buy,
}: {
  locale: Locale;
  copy: Copy;
  buy: { product: Product; qty: number } | null;
}) {
  const shop = useShop();
  const router = useRouter();
  const [error, setError] = useState("");
  const [method, setMethod] = useState<"order_request" | "card">("order_request");
  const lines = buy
    ? [{ name: buy.product.name, qty: buy.qty, line: buy.product.priceGross * buy.qty }]
    : shop.cart.items.map((item) => ({ name: item.name, qty: item.qty, line: item.line }));
  const total = lines.reduce((sum, line) => sum + line.line, 0);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        locale,
        name: form.get("name"),
        email: form.get("email"),
        phone: form.get("phone"),
        city: form.get("city"),
        address: form.get("address"),
        note: form.get("note"),
        consent: form.get("consent") === "on",
        terms: form.get("terms") === "on",
        paymentMethod: method,
        buy: buy ? { productId: buy.product.id, qty: buy.qty } : null,
      }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      setError(copy.required);
      return;
    }
    await shop.refreshCart();
    if (payload.redirectUrl) {
      window.location.assign(payload.redirectUrl);
      return;
    }
    router.push(`${paths.thanks[locale]}?code=${encodeURIComponent(payload.code)}`);
  }

  if (!lines.length) {
    return <p>{copy.cartEmpty}</p>;
  }

  return (
    <form className="stack" onSubmit={onSubmit}>
      <ul>
        {lines.map((line) => (
          <li key={line.name}>
            {line.name} × {line.qty} — {formatPrice(line.line)}
          </li>
        ))}
      </ul>
      <p>
        <strong>{copy.total}: {formatPrice(total)}</strong>
      </p>
      <label>
        {copy.fullName}
        <input name="name" required />
      </label>
      <label>
        {copy.email}
        <input name="email" type="email" required />
      </label>
      <label>
        {copy.phone}
        <input name="phone" required />
      </label>
      <label>
        {copy.city}
        <input name="city" required />
      </label>
      <label>
        {copy.address}
        <input name="address" required />
      </label>
      <label>
        {copy.note}
        <textarea name="note" />
      </label>
      <fieldset className="pay-choice">
        <legend>{copy.paymentTitle}</legend>
        <label className="check">
          <input type="radio" name="paymentMethod" checked={method === "order_request"} onChange={() => setMethod("order_request")} />
          <span>{copy.payByRequest}</span>
        </label>
        <label className="check">
          <input type="radio" name="paymentMethod" checked={method === "card"} onChange={() => setMethod("card")} />
          <span>{copy.payByCard}</span>
        </label>
      </fieldset>
      <label className="check">
        <input name="consent" type="checkbox" required />
        <span>{copy.consent}</span>
      </label>
      <label className="check">
        <input name="terms" type="checkbox" required />
        <span>
          {copy.termsConsent} <a href={paths.terms[locale]}>{copy.terms}</a>
        </span>
      </label>
      <p className="note">{copy.orderNote}</p>
      {error ? <p className="form-error">{error}</p> : null}
      <button className="btn btn--accent" type="submit">
        {method === "card" ? copy.payByCard : copy.sendRequest}
      </button>
    </form>
  );
}
