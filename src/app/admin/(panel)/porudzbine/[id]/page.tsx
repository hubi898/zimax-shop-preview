import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderStatusForm } from "@/components/AdminActions";
import { db, one } from "@/lib/db";
import { statusLabel } from "@/lib/admin-labels";
import { buildQuipuStartPayload, gatewaySummary } from "@/lib/payments/quipu";

export const dynamic = "force-dynamic";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const order = await one<{
    id: number;
    public_code: string;
    status: string;
    locale: string;
    customer_name: string;
    email: string;
    phone: string;
    city: string;
    address: string;
    note: string;
    total_gross: number;
    payment_method: string;
    created_at: string;
  }>(
    `SELECT id, public_code, status, locale, customer_name, email, phone, city, address, note,
            total_gross::float8 AS total_gross, payment_method, created_at
     FROM orders WHERE id = $1`,
    [id],
  );
  if (!order) notFound();
  const items = await db<{ name: string; sku: string; qty: number; unit_price: number }>(
    `SELECT name, sku, qty, unit_price::float8 AS unit_price FROM order_items WHERE order_id = $1 ORDER BY id`,
    [id],
  );
  const payments = await db<{ status: string; mode: string; amount: number; provider_ref: string; created_at: string }>(
    `SELECT status, mode, amount::float8 AS amount, provider_ref, created_at
     FROM payments WHERE order_id = $1 ORDER BY id DESC`,
    [id],
  );
  const gateway = gatewaySummary();
  const payload = buildQuipuStartPayload({
    orderCode: order.public_code,
    amountMinor: Math.round(Number(order.total_gross) * 100),
    language: order.locale === "hu" ? "hu" : "sr",
    returnUrl: "/api/payments/dry-run",
  });

  return (
    <>
      <p>
        <Link href="/admin/porudzbine">Sve porudžbine</Link>
      </p>
      <h1>{order.public_code}</h1>
      <p>
        {statusLabel(order.status)} · {order.payment_method === "card" ? "Kartica (proba)" : "Zahtev"} ·{" "}
        {Number(order.total_gross).toFixed(2)} RSD
      </p>
      <OrderStatusForm id={order.id} status={order.status} />
      <h2>Kupac</h2>
      <p>
        {order.customer_name}
        <br />
        {order.phone}
        <br />
        {order.email}
        <br />
        {order.address}, {order.city}
      </p>
      {order.note ? <p>Napomena: {order.note}</p> : null}
      <h2>Stavke</h2>
      <table className="admin-table">
        <tbody>
          {items.map((item) => (
            <tr key={`${item.sku}-${item.name}`}>
              <td>
                {item.name}
                <br />
                {item.sku}
              </td>
              <td>{item.qty}</td>
              <td>{Number(item.unit_price).toFixed(2)} RSD</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>Plaćanje</h2>
      <p>
        Živa veza ka {gateway.bank} / {gateway.provider} je ugašena. Poslednji pokušaji ispod su proba i ne znače da je novac
        legao.
      </p>
      {payments.length === 0 ? <p>Nema pokušaja kartice.</p> : null}
      <ul>
        {payments.map((payment) => (
          <li key={payment.provider_ref}>
            {payment.provider_ref}: {payment.status}, {payment.mode}, {Number(payment.amount).toFixed(2)} RSD
          </li>
        ))}
      </ul>
      <p className="note">
        Kad banka pošalje podatke, hosted stranica dobija nalog {payload.orderId}, iznos {payload.amount} para, valutu{" "}
        {payload.currency}
        {payload.merchantId ? `, trgovca ${payload.merchantId}` : ", trgovac još nije upisan"}. Sertifikat za mTLS{" "}
        {gateway.mtlsReady ? "je na disku" : "nije podešen"}. Potpis i poziv se ne šalju.
      </p>
    </>
  );
}
