"use client";

import Link from "next/link";
import { Icon } from "@/components/Icons";
import { useShop } from "@/components/ShopProvider";
import { formatPrice, messages, type Locale } from "@/lib/i18n";
import { resolveImage } from "@/lib/images";
import { paths, productPath } from "@/lib/paths";

type Copy = { [K in keyof (typeof messages)["sr"]]: string };

export function CartView({ locale, copy }: { locale: Locale; copy: Copy }) {
  const shop = useShop();
  if (shop.cart.items.length === 0) {
    return (
      <div className="notice">
        <Icon name="info" /> {copy.cartEmpty}
      </div>
    );
  }
  return (
    <>
      <table className="cart-table">
        <thead>
          <tr>
            <th />
            <th>{copy.products}</th>
            <th>{copy.price}</th>
            <th>{copy.qty}</th>
            <th>{copy.total}</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {shop.cart.items.map((item) => (
            <tr key={item.id}>
              <td>
                <img src={resolveImage(item)} alt="" />
              </td>
              <td>
                <Link href={productPath(locale, item.slug, item.id)}>{item.name}</Link>
                <div>{item.sku}</div>
              </td>
              <td>{formatPrice(item.price)}</td>
              <td>
                <input
                  className="qty-input"
                  type="number"
                  min={1}
                  value={item.qty}
                  onChange={(event) => shop.setQty(item.id, Math.max(1, Number(event.target.value) || 1))}
                />
              </td>
              <td>{formatPrice(item.line)}</td>
              <td>
                <button type="button" onClick={() => shop.removeFromCart(item.id)}>
                  {copy.remove}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="cart-summary">
        <div className="cart-summary__box">
          <p>
            <span>{copy.total}</span>
            <strong>{formatPrice(shop.cart.total)}</strong>
          </p>
          <p className="note">{process.env.NEXT_PUBLIC_STATIC_PREVIEW === "1" ? copy.previewNotice : copy.orderNote}</p>
          <Link className="btn btn--accent btn--block" href={paths.checkout[locale]}>
            {copy.checkout}
          </Link>
          <Link className="btn btn--ghost btn--block" href={paths.home[locale]}>
            {copy.continueShopping}
          </Link>
        </div>
      </div>
    </>
  );
}
